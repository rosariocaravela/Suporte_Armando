import "dotenv/config";
import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import mysql from "mysql2/promise";
import type { RowDataPacket } from "mysql2";
import { fileURLToPath } from "node:url";
import path from "node:path";

const PAGE_SIZE = 500;
const IMPORT_MARKER = "suporte-trabalhos-mysql";
const MYSQL_USER_ID_MAX = 4_294_967_295;
const BCRYPT_HASH_PATTERN = /^\$2[ab]\$(?:0[4-9]|[12]\d|3[01])\$[./A-Za-z0-9]{53}$/;

type LegacyUserRecord = {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  password_hash: string | null;
  email_verified: number;
};

interface LegacyUserRow extends RowDataPacket, LegacyUserRecord {}

type MysqlUserLink = {
  auth_user_id: string;
  mysql_user_id: number | string;
};

type ImportDatabase = {
  public: {
    Tables: {
      mysql_user_links: {
        Row: MysqlUserLink;
        Insert: MysqlUserLink;
        Update: Partial<MysqlUserLink>;
        Relationships: [];
      };
    };
    Views: {};
    Functions: {};
    Enums: {};
    CompositeTypes: {};
  };
};

type ImportClient = SupabaseClient<ImportDatabase>;
type AuthUserRecord = Pick<User, "id" | "email" | "app_metadata">;

type ImportAction =
  | {
      type: "create-and-link";
      row: LegacyUserRecord;
      passwordHash: string;
      emailVerified: boolean;
    }
  | { type: "link-existing"; row: LegacyUserRecord; authUser: AuthUserRecord }
  | { type: "already-linked"; row: LegacyUserRecord };

interface ImportPlan {
  actions: ImportAction[];
  unverifiedAccounts: number;
  skippedWithoutHash: number;
  conflicts: number;
  invalidHashes: number;
}

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function mysqlUserId(value: number | string): number | null {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0 && id <= MYSQL_USER_ID_MAX ? id : null;
}

export function readArguments(args: string[]): boolean {
  const allowed = new Set(["--apply", "--confirm-staging-import"]);
  const unknown = args.filter((arg) => !allowed.has(arg));
  if (unknown.length)
    throw new Error("Argumento desconhecido. Use apenas --apply e --confirm-staging-import.");

  const apply = args.includes("--apply");
  const confirmed = args.includes("--confirm-staging-import");
  if (confirmed && !apply) {
    throw new Error("--confirm-staging-import só pode ser usado em conjunto com --apply.");
  }
  if (apply && !confirmed) {
    throw new Error("A importação exige --apply --confirm-staging-import.");
  }
  return apply;
}

function requireStagingProject(): {
  url: string;
  secretKey: string;
} {
  const target = process.env.SUPABASE_IMPORT_TARGET;
  const expectedProjectRef = process.env.SUPABASE_EXPECTED_PROJECT_REF?.trim();
  const productionProjectRef = process.env.SUPABASE_PRODUCTION_PROJECT_REF?.trim();
  const url = process.env.SUPABASE_URL;
  const secretKey = process.env.SUPABASE_SECRET_KEY;

  if (target !== "staging") {
    throw new Error(
      "A importação de hashes só pode ser executada com SUPABASE_IMPORT_TARGET=staging.",
    );
  }
  if (!expectedProjectRef || !productionProjectRef || !url || !secretKey) {
    throw new Error(
      "Configure as referências de staging e produção, SUPABASE_URL e SUPABASE_SECRET_KEY.",
    );
  }
  if (expectedProjectRef === productionProjectRef) {
    throw new Error("O projeto esperado para importação não pode ser o projeto de produção.");
  }

  let projectRef: string;
  try {
    const hostname = new URL(url).hostname;
    if (!hostname.endsWith(".supabase.co")) throw new Error();
    projectRef = hostname.slice(0, -".supabase.co".length);
  } catch {
    throw new Error("SUPABASE_URL deve ser o URL padrão do projeto Supabase de staging.");
  }
  if (projectRef !== expectedProjectRef) {
    throw new Error("O URL Supabase não corresponde a SUPABASE_EXPECTED_PROJECT_REF.");
  }

  return { url, secretKey };
}

async function listSupabaseUsers(client: ImportClient): Promise<User[]> {
  const users: User[] = [];
  for (let page = 1; ; page += 1) {
    const { data, error } = await client.auth.admin.listUsers({ page, perPage: PAGE_SIZE });
    if (error) throw error;
    users.push(...data.users);
    if (data.users.length < PAGE_SIZE) return users;
  }
}

async function listMysqlLinks(client: ImportClient): Promise<MysqlUserLink[]> {
  const links: MysqlUserLink[] = [];
  for (let start = 0; ; start += PAGE_SIZE) {
    const { data, error } = await client
      .from("mysql_user_links")
      .select("auth_user_id,mysql_user_id")
      .range(start, start + PAGE_SIZE - 1);
    if (error) throw error;
    links.push(...data);
    if (data.length < PAGE_SIZE) return links;
  }
}

export function planImport(
  rows: LegacyUserRecord[],
  authUsers: AuthUserRecord[],
  links: MysqlUserLink[],
): ImportPlan {
  const actions: ImportAction[] = [];
  const authByEmail = new Map<string, AuthUserRecord>();
  for (const user of authUsers) {
    if (user.email) authByEmail.set(normalizeEmail(user.email), user);
  }
  const authById = new Map(authUsers.map((user) => [user.id, user]));
  const mysqlIdByAuthId = new Map<string, number>();
  const authIdByMysqlId = new Map<number, string>();
  let conflicts = 0;
  let invalidHashes = 0;
  let unverifiedAccounts = 0;
  let skippedWithoutHash = 0;
  const localEmails = new Set<string>();
  const localIds = new Set<number>();

  for (const link of links) {
    const id = mysqlUserId(link.mysql_user_id);
    if (id === null || mysqlIdByAuthId.has(link.auth_user_id) || authIdByMysqlId.has(id)) {
      conflicts += 1;
      continue;
    }
    mysqlIdByAuthId.set(link.auth_user_id, id);
    authIdByMysqlId.set(id, link.auth_user_id);
  }

  for (const row of rows) {
    const id = mysqlUserId(row.id);
    const email = normalizeEmail(row.email);
    if (id === null || !email || localIds.has(id) || localEmails.has(email)) {
      conflicts += 1;
      continue;
    }
    localIds.add(id);
    localEmails.add(email);

    const mappedAuthId = authIdByMysqlId.get(id);
    if (mappedAuthId) {
      if (!authById.has(mappedAuthId)) {
        conflicts += 1;
      } else {
        actions.push({ type: "already-linked", row });
      }
      continue;
    }

    if (!row.password_hash) {
      skippedWithoutHash += 1;
      conflicts += 1;
      continue;
    }
    if (!BCRYPT_HASH_PATTERN.test(row.password_hash)) {
      invalidHashes += 1;
      continue;
    }

    const emailVerified = Number(row.email_verified) === 1;
    const existingLinkForEmail = authByEmail.get(email);
    if (existingLinkForEmail) {
      const linkedMysqlId = mysqlIdByAuthId.get(existingLinkForEmail.id);
      if (linkedMysqlId !== undefined) {
        conflicts += 1;
        continue;
      }

      const metadata = existingLinkForEmail.app_metadata;
      if (
        metadata?.migration_source === IMPORT_MARKER &&
        mysqlUserId(metadata.legacy_mysql_user_id) === id
      ) {
        if (!emailVerified) unverifiedAccounts += 1;
        actions.push({ type: "link-existing", row, authUser: existingLinkForEmail });
      } else {
        conflicts += 1;
      }
      continue;
    }
    if (!emailVerified) unverifiedAccounts += 1;
    actions.push({ type: "create-and-link", row, passwordHash: row.password_hash, emailVerified });
  }

  return { actions, unverifiedAccounts, skippedWithoutHash, conflicts, invalidHashes };
}

async function preflightMysql(connection: mysql.Connection): Promise<LegacyUserRow[]> {
  const [columns] = await connection.query<RowDataPacket[]>(
    `SELECT column_name, is_nullable
     FROM information_schema.columns
     WHERE table_schema = DATABASE()
       AND table_name = 'users'
       AND column_name IN ('email_verified', 'password_hash')`,
  );
  const verifiedColumn = columns.find((column) => column.column_name === "email_verified");
  const passwordColumn = columns.find((column) => column.column_name === "password_hash");
  if (!verifiedColumn || !passwordColumn) {
    throw new Error(
      "Aplique as migrações MySQL de verificação e gestão de palavras-passe antes da importação.",
    );
  }
  if (passwordColumn.is_nullable !== "YES") {
    throw new Error(
      "A coluna users.password_hash ainda não permite NULL; aplique a migração 0002 antes do cutover.",
    );
  }

  const [rows] = await connection.query<LegacyUserRow[]>(
    `SELECT id, name, email, phone, password_hash, email_verified
     FROM users
     ORDER BY id`,
  );
  return rows;
}

async function applyPlan(client: ImportClient, plan: ImportPlan): Promise<void> {
  for (const action of plan.actions) {
    if (action.type === "already-linked") continue;

    let authUserId: string;
    if (action.type === "link-existing") {
      authUserId = action.authUser.id;
    } else {
      const phone =
        action.row.phone && /^\+[1-9]\d{7,14}$/.test(action.row.phone) ? action.row.phone : null;
      const { data, error } = await client.auth.admin.createUser({
        email: normalizeEmail(action.row.email),
        password_hash: action.passwordHash,
        email_confirm: action.emailVerified,
        user_metadata: {
          full_name: action.row.name,
          phone,
        },
        app_metadata: {
          migration_source: IMPORT_MARKER,
          legacy_mysql_user_id: Number(action.row.id),
        },
      });
      if (error) throw error;
      authUserId = data.user.id;
    }

    const { error } = await client.from("mysql_user_links").insert({
      auth_user_id: authUserId,
      mysql_user_id: Number(action.row.id),
    });
    if (error) throw error;
  }
}

async function run(): Promise<void> {
  const apply = readArguments(process.argv.slice(2));
  const { url, secretKey } = requireStagingProject();
  const supabase = createClient<ImportDatabase>(url, secretKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const db = await mysql.createConnection({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "suporte_trabalhos",
  });
  try {
    const rows = await preflightMysql(db);
    const [authUsers, links] = await Promise.all([
      listSupabaseUsers(supabase),
      listMysqlLinks(supabase),
    ]);
    const plan = planImport(rows, authUsers, links);
    const createCount = plan.actions.filter((action) => action.type === "create-and-link").length;
    const linkCount = plan.actions.filter((action) => action.type === "link-existing").length;
    const linkedCount = plan.actions.filter((action) => action.type === "already-linked").length;

    console.log(`Modo: ${apply ? "APLICAR — staging confirmado" : "SIMULAÇÃO (sem escritas)"}`);
    console.log(`Perfis MySQL analisados: ${rows.length}`);
    console.log(`Novas identidades a criar: ${createCount}`);
    console.log(`Identidades importadas pendentes de associação: ${linkCount}`);
    console.log(`Já associadas: ${linkedCount}`);
    console.log(`Contas importadas que ainda exigem confirmação OTP: ${plan.unverifiedAccounts}`);
    console.log(`Perfis sem hash local ignorados: ${plan.skippedWithoutHash}`);
    console.log(`Hashes bcrypt incompatíveis: ${plan.invalidHashes}`);
    console.log(`Conflitos que impedem importação: ${plan.conflicts}`);

    if (plan.conflicts || plan.invalidHashes) {
      if (apply)
        throw new Error("Importação cancelada devido a conflitos ou hashes incompatíveis.");
      return;
    }
    if (apply) {
      await applyPlan(supabase, plan);
      console.log(
        "Importação concluída. Os hashes originais e os registos MySQL não foram alterados.",
      );
    } else {
      console.log("Nenhuma conta foi criada e nenhum vínculo foi escrito.");
    }
  } finally {
    await db.end();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  void run().catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Falha na importação Supabase.");
    process.exitCode = 1;
  });
}

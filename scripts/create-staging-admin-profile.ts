import { createInterface } from "node:readline/promises";
import { stdin, stdout } from "node:process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { z } from "zod";
import type { RowDataPacket } from "mysql2";
import { config } from "../server/config/env.js";
import { pool } from "../server/database/connection.js";

const confirmationFlag = "--confirm-staging";

const adminProfileSchema = z.object({
  name: z.string().trim().min(2, "O nome deve ter pelo menos 2 caracteres.").max(120),
  email: z.string().trim().email("Introduza um email válido.").max(200),
});

export function validateStagingTarget(
  args: string[],
  target: { authProvider: string; databaseName: string },
): void {
  const unknownArguments = args.filter((argument) => argument !== confirmationFlag);
  if (unknownArguments.length > 0) {
    throw new Error(`Argumento desconhecido. Use apenas ${confirmationFlag}.`);
  }
  if (!args.includes(confirmationFlag)) {
    throw new Error(`A criação exige confirmação explícita: ${confirmationFlag}.`);
  }
  if (target.authProvider !== "supabase") {
    throw new Error("Este comando só pode ser usado com AUTH_PROVIDER=supabase.");
  }
  if (!target.databaseName.toLowerCase().endsWith("_staging")) {
    throw new Error("Este comando só pode ser usado numa base de dados terminada em _staging.");
  }
}

export function normalizeAdminProfileInput(name: string, email: string) {
  const parsed = adminProfileSchema.safeParse({ name, email });
  if (!parsed.success) {
    throw new Error(parsed.error.issues[0]?.message || "Dados do administrador inválidos.");
  }
  return { name: parsed.data.name, email: parsed.data.email.toLowerCase() };
}

async function createAdminProfile(name: string, email: string): Promise<void> {
  const connection = await pool.getConnection();
  let transactionStarted = false;
  try {
    await connection.beginTransaction();
    transactionStarted = true;

    const [adminRows] = await connection.query<RowDataPacket[]>(
      "SELECT id FROM users WHERE role = 'admin' LIMIT 1 FOR UPDATE",
    );
    if (adminRows.length > 0) {
      throw new Error("Já existe um perfil administrador no MySQL; nenhum registo foi criado.");
    }

    const [existingRows] = await connection.execute<RowDataPacket[]>(
      "SELECT id, role FROM users WHERE email = ? LIMIT 1 FOR UPDATE",
      [email],
    );
    if (existingRows.length > 0) {
      throw new Error(
        "Já existe um perfil MySQL com esse email; este comando não altera nem promove contas existentes.",
      );
    }

    await connection.execute(
      "INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, NULL, NULL, 'admin')",
      [name, email],
    );
    await connection.commit();
    transactionStarted = false;
  } catch (error) {
    if (transactionStarted) await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function run(): Promise<void> {
  validateStagingTarget(process.argv.slice(2), {
    authProvider: config.authProvider,
    databaseName: config.db.database,
  });

  const prompt = createInterface({ input: stdin, output: stdout });
  try {
    const name = await prompt.question("Nome do administrador: ");
    const email = await prompt.question("Email do administrador: ");
    const profile = normalizeAdminProfileInput(name, email);

    console.log(`\nBase MySQL de destino: ${config.db.database}`);
    console.log(`Perfil a criar: ${profile.name} <${profile.email}>`);
    console.log("Será criado apenas o perfil MySQL; nenhuma palavra-passe será guardada.");
    if ((await prompt.question("Digite CRIAR para confirmar: ")).trim() !== "CRIAR") {
      console.log("Operação cancelada; nenhum perfil foi criado.");
      return;
    }

    await createAdminProfile(profile.name, profile.email);
    console.log(
      "Perfil administrador criado no MySQL. Agora crie ou convide no Supabase Auth uma conta com este mesmo email.",
    );
  } finally {
    prompt.close();
    await pool.end();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  run().catch((error: unknown) => {
    console.error("[Admin profile setup] Falha:", error);
    process.exitCode = 1;
  });
}

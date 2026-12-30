import fs from "node:fs";
import path from "node:path";
import mysql from "mysql2/promise";
import type { RowDataPacket } from "mysql2";
import { config } from "../config/env.js";

const LEGACY_SCHEMA_VERSION = "0000-existing-schema";
const REQUIRED_MIGRATION = "0003_public_requests_admin_workflow.sql";

function hasMysqlCode(error: unknown, code: string): boolean {
  return error !== null && typeof error === "object" && "code" in error && error.code === code;
}

export async function assertMigrationsApplied(): Promise<void> {
  const connection = await mysql.createConnection(config.db);
  try {
    const [rows] = await connection.query<RowDataPacket[]>(
      "SELECT version FROM schema_migrations WHERE version = ?",
      [REQUIRED_MIGRATION],
    );
    if (rows.length === 0) {
      throw new Error(
        `Execute npm run db:migrate para aplicar ${REQUIRED_MIGRATION} antes de iniciar a API.`,
      );
    }
  } catch (err) {
    if (hasMysqlCode(err, "ER_NO_SUCH_TABLE")) {
      throw new Error(
        `Execute npm run db:migrate para aplicar ${REQUIRED_MIGRATION} antes de iniciar a API.`,
      );
    }
    throw err;
  } finally {
    await connection.end();
  }
}

export async function runMigrations(): Promise<void> {
  const connection = await mysql.createConnection({
    ...config.db,
    multipleStatements: true,
  });

  try {
    await connection.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version VARCHAR(191) NOT NULL PRIMARY KEY,
        applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      )
    `);

    const [baseline] = await connection.query<RowDataPacket[]>(
      "SELECT version FROM schema_migrations WHERE version = ?",
      [LEGACY_SCHEMA_VERSION],
    );
    if (baseline.length === 0) {
      await connection.query("INSERT INTO schema_migrations (version) VALUES (?)", [
        LEGACY_SCHEMA_VERSION,
      ]);
    }

    const migrationsDir = path.resolve(process.cwd(), "database", "migrations");
    const files = fs
      .readdirSync(migrationsDir)
      .filter((file) => /^\d{4}_[a-z0-9_-]+\.sql$/i.test(file))
      .sort();

    for (const file of files) {
      const [applied] = await connection.query<RowDataPacket[]>(
        "SELECT version FROM schema_migrations WHERE version = ?",
        [file],
      );
      if (applied.length > 0) continue;

      const sql = fs.readFileSync(path.join(migrationsDir, file), "utf8").trim();
      if (!sql) throw new Error(`A migration está vazia: ${file}`);
      await connection.query(sql);
      await connection.query("INSERT INTO schema_migrations (version) VALUES (?)", [file]);
      console.log(`[DB] Migration aplicada: ${file}`);
    }
  } finally {
    await connection.end();
  }
}

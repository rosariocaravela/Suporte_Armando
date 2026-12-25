import { ensureDatabaseSchema } from "./database/connection.js";
import { runMigrations } from "./database/migrations.js";

async function main() {
  await ensureDatabaseSchema();
  await runMigrations();
  console.log("[DB] Migrations verificadas.");
}

main().catch((err) => {
  console.error("[DB] Migration failed:", err);
  process.exitCode = 1;
});

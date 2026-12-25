import { ensureDatabaseSchema } from "./database/connection.js";
import { runMigrations } from "./database/migrations.js";
import { seedDatabase } from "../database/seeds/seed.js";

async function main() {
  await ensureDatabaseSchema();
  await runMigrations();
  await seedDatabase();
  console.log("[DB] Schema, migrations and seed data ready in MySQL.");
  process.exit(0);
}

main().catch((err) => {
  console.error("[DB] Initialization failed:", err);
  process.exit(1);
});

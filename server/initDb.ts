import { ensureDatabaseSchema } from "./db.js";
import { seedDatabase } from "./seed.js";

async function main() {
  await ensureDatabaseSchema();
  await seedDatabase();
  console.log("[DB] Schema verified and seed data ready in MySQL.");
  process.exit(0);
}

main().catch((err) => {
  console.error("[DB] Initialization failed:", err);
  process.exit(1);
});

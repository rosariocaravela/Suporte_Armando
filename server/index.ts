import { config } from "./config/env.js";
import { ensureDatabaseSchema } from "./database/connection.js";
import { assertMigrationsApplied } from "./database/migrations.js";
import { seedDatabase } from "../database/seeds/seed.js";
import { createApp } from "./app.js";

async function start() {
  await ensureDatabaseSchema();
  await assertMigrationsApplied();
  const isSupabaseStaging =
    config.authProvider === "supabase" && process.env.SUPABASE_IMPORT_TARGET === "staging";
  if (isSupabaseStaging) {
    console.info("[Suporte-Trabalhos API] Skipping demo data seed for Supabase staging.");
  } else {
    await seedDatabase();
  }
  createApp().listen(config.port, () => {
    console.log(
      `[Suporte-Trabalhos API] TypeScript + MySQL server running on http://localhost:${config.port}`,
    );
  });
}

start().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});

import dotenv from "dotenv";
import path from "node:path";

dotenv.config();

const authProvider = process.env.AUTH_PROVIDER || "legacy";
if (authProvider !== "legacy" && authProvider !== "supabase") {
  throw new Error("AUTH_PROVIDER deve ser 'legacy' ou 'supabase'.");
}

export const env = Object.freeze({
  nodeEnv: process.env.NODE_ENV || "development",
  jwtSecret: process.env.JWT_SECRET,
  authProvider,
  supabaseUrl: process.env.SUPABASE_URL,
  supabasePublishableKey: process.env.SUPABASE_PUBLISHABLE_KEY,
  supabaseSecretKey: process.env.SUPABASE_SECRET_KEY,
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
  appBaseUrl: process.env.APP_BASE_URL || "http://localhost:5173",
  port: Number(process.env.PORT || 3001),
  smtp: {
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    user: process.env.SMTP_USER,
    password: process.env.SMTP_PASSWORD,
    from: process.env.SMTP_FROM,
  },
  db: {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "suporte_trabalhos",
  },
  uploadsDir: path.resolve(process.cwd(), "uploads"),
});

if (
  env.authProvider === "supabase" &&
  (!env.supabaseUrl || !env.supabasePublishableKey || !env.supabaseSecretKey)
) {
  throw new Error(
    "SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY e SUPABASE_SECRET_KEY são obrigatórios com AUTH_PROVIDER=supabase.",
  );
}

export const config = {
  ...env,
  db: { ...env.db },
};

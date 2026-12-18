import dotenv from "dotenv";
import path from "node:path";

dotenv.config();

export const config = {
  port: Number(process.env.PORT || 3001),
  db: {
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "suporte_trabalhos",
  },
  jwtSecret: process.env.JWT_SECRET || "suporte-trabalhos-dev-secret-change-in-production",
  corsOrigin: process.env.CORS_ORIGIN || "http://localhost:5173",
  uploadsDir: path.resolve(process.cwd(), "uploads"),
};

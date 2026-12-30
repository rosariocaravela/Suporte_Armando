import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { config } from "./config/env.js";
import { securityConfig } from "./config/security.js";
import authRoutes from "./modules/auth/auth.routes.js";
import supabaseAuthRoutes from "./modules/auth/supabase-auth.routes.js";
import catalogRoutes from "./modules/catalog/catalog.routes.js";
import requestRoutes from "./modules/requests/requests.routes.js";
import notificationRoutes from "./modules/notifications/notifications.routes.js";
import demoRoutes from "./modules/demos/demos.routes.js";
import usersRoutes from "./modules/users/users.routes.js";
import clientsRoutes from "./modules/clients/clients.routes.js";
import { errorHandler } from "./middlewares/errorHandler.js";
import { pool } from "./database/connection.js";
import { HttpError } from "./utils/httpError.js";

export function createApp() {
  const app = express();

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || securityConfig.corsOrigins.includes(origin)) {
          callback(null, true);
          return;
        }
        callback(new HttpError(403, "Origem não permitida por CORS."));
      },
      credentials: true,
    }),
  );
  app.use(express.json({ limit: "2mb" }));
  app.use(express.urlencoded({ extended: true }));

  app.get("/api/health", async (_req, res) => {
    try {
      await pool.query("SELECT 1");
      res.json({ ok: true, database: config.db.database, engine: "mysql" });
    } catch (err) {
      console.error("[Health] MySQL unavailable:", err);
      res.status(500).json({ ok: false, error: "Base de dados indisponível." });
    }
  });

  app.use("/api/auth", config.authProvider === "supabase" ? supabaseAuthRoutes : authRoutes);
  app.use("/api/auth", usersRoutes);
  app.use("/api/clients", clientsRoutes);
  app.use("/api/catalog", catalogRoutes);
  app.use("/api/requests", requestRoutes);
  app.use("/api/notifications", notificationRoutes);
  app.use("/api/demo", demoRoutes);

  const distDir = path.resolve(process.cwd(), "dist");
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get("/{*path}", (req, res, next) => {
      if (req.path.startsWith("/api/") || req.path.startsWith("/uploads/")) {
        return next();
      }
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.use(errorHandler);
  return app;
}

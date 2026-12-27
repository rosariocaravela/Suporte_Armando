import { env } from "./env.js";

if (env.nodeEnv === "production" && env.authProvider === "legacy" && !env.jwtSecret) {
  throw new Error("JWT_SECRET é obrigatório em produção.");
}

export const securityConfig = {
  jwtSecret: env.jwtSecret || "suporte-trabalhos-dev-secret-change-in-production",
  corsOrigins: env.corsOrigin
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};

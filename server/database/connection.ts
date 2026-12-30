import mysql from "mysql2/promise";
import fs from "node:fs";
import path from "node:path";
import { config } from "../config/env.js";

export const pool = mysql.createPool({
  host: config.db.host,
  port: config.db.port,
  user: config.db.user,
  password: config.db.password,
  database: config.db.database,
  waitForConnections: true,
  connectionLimit: 10,
  namedPlaceholders: true,
  decimalNumbers: true,
});

export function buildCreateDatabaseStatement(databaseName: string): string {
  return `CREATE DATABASE IF NOT EXISTS ${mysql.escapeId(databaseName)} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`;
}

/**
 * Ensures the MySQL database and tables exist by executing database/schema.sql.
 */
export async function ensureDatabaseSchema(): Promise<void> {
  const bootstrapConnection = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
  });

  try {
    await bootstrapConnection.query(buildCreateDatabaseStatement(config.db.database));
  } finally {
    await bootstrapConnection.end();
  }

  const schemaConnection = await mysql.createConnection({
    ...config.db,
    multipleStatements: true,
  });

  try {
    const schemaPath = path.resolve(process.cwd(), "database", "schema.sql");
    const schemaSql = fs.readFileSync(schemaPath, "utf8");
    await schemaConnection.query(schemaSql);
  } finally {
    await schemaConnection.end();
  }
}

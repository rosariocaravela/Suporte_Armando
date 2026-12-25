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

/**
 * Ensures the MySQL database and tables exist by executing database/schema.sql.
 */
export async function ensureDatabaseSchema(): Promise<void> {
  const bootstrapConnection = await mysql.createConnection({
    host: config.db.host,
    port: config.db.port,
    user: config.db.user,
    password: config.db.password,
    multipleStatements: true,
  });

  try {
    const schemaPath = path.resolve(process.cwd(), "database", "schema.sql");
    const schemaSql = fs.readFileSync(schemaPath, "utf8");
    await bootstrapConnection.query(schemaSql);
  } finally {
    await bootstrapConnection.end();
  }
}

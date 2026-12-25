import type { RowDataPacket } from "mysql2";
import { pool } from "../../database/connection.js";
import type { UpdateProfileInput } from "./users.schema.js";

export async function findProfileById(id: number): Promise<RowDataPacket | undefined> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?",
    [id],
  );
  return rows[0];
}

export async function saveProfile(id: number, input: UpdateProfileInput): Promise<void> {
  await pool.query("UPDATE users SET name = ?, phone = ? WHERE id = ?", [
    input.name,
    input.phone || null,
    id,
  ]);
}

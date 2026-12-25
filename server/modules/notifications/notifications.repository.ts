import type { RowDataPacket } from "mysql2";
import { pool } from "../../database/connection.js";
import type { UserRole } from "../../../shared/types.js";

export async function findForUser(userId: number, role: UserRole): Promise<RowDataPacket[]> {
  const [rows] =
    role === "admin"
      ? await pool.query<RowDataPacket[]>(
          "SELECT * FROM notifications WHERE audience_role = 'admin' ORDER BY created_at DESC, id DESC LIMIT 40",
        )
      : await pool.query<RowDataPacket[]>(
          "SELECT * FROM notifications WHERE audience_role = 'client' AND user_id = ? ORDER BY created_at DESC, id DESC LIMIT 40",
          [userId],
        );
  return rows;
}

export async function markRead(userId: number, role: UserRole, id: number | null): Promise<void> {
  if (role === "admin") {
    if (id) {
      await pool.query(
        "UPDATE notifications SET is_read = 1 WHERE id = ? AND audience_role = 'admin'",
        [id],
      );
    } else {
      await pool.query("UPDATE notifications SET is_read = 1 WHERE audience_role = 'admin'");
    }
    return;
  }

  if (id) {
    await pool.query(
      "UPDATE notifications SET is_read = 1 WHERE id = ? AND audience_role = 'client' AND user_id = ?",
      [id, userId],
    );
  } else {
    await pool.query(
      "UPDATE notifications SET is_read = 1 WHERE audience_role = 'client' AND user_id = ?",
      [userId],
    );
  }
}

import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../../database/connection.js";

export async function findUserByEmail(email: string): Promise<RowDataPacket | undefined> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id, name, email, phone, password_hash, role, email_verified, created_at FROM users WHERE email = ?",
    [email],
  );
  return rows[0];
}

export async function addUser(
  name: string,
  email: string,
  phone: string | null,
  passwordHash: string,
): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
    "INSERT INTO users (name, email, phone, password_hash, role, email_verified) VALUES (?, ?, ?, ?, 'client', 0)",
    [name, email, phone, passwordHash],
  );
  return result.insertId;
}

export async function addSupabaseUser(
  name: string,
  email: string,
  phone: string | null,
): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
    "INSERT INTO users (name, email, phone, password_hash, role, email_verified) VALUES (?, ?, ?, NULL, 'client', 1)",
    [name, email, phone],
  );
  return result.insertId;
}

export async function markEmailVerified(userId: number): Promise<void> {
  await pool.query("UPDATE users SET email_verified = 1 WHERE id = ?", [userId]);
}

export async function saveVerificationToken(
  userId: number,
  tokenHash: string,
  expiresAt: Date,
): Promise<void> {
  await pool.query("DELETE FROM email_verification_tokens WHERE user_id = ?", [userId]);
  await pool.query(
    "INSERT INTO email_verification_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)",
    [userId, tokenHash, expiresAt],
  );
}

export async function linkRequestsForVerifiedUser(userId: number, email: string): Promise<void> {
  await pool.query(
    "UPDATE service_requests SET client_user_id = ? WHERE client_email = ? AND client_user_id IS NULL",
    [userId, email],
  );
}

export async function verifyEmail(tokenHash: string): Promise<boolean> {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [tokens] = await connection.query<RowDataPacket[]>(
      `SELECT token.user_id, user.email
       FROM email_verification_tokens AS token
       JOIN users AS user ON user.id = token.user_id
       WHERE token.token_hash = ? AND token.expires_at > CURRENT_TIMESTAMP
       FOR UPDATE`,
      [tokenHash],
    );

    if (tokens.length === 0) {
      await connection.rollback();
      return false;
    }

    const userId = Number(tokens[0].user_id);
    const email = String(tokens[0].email);
    await connection.query("UPDATE users SET email_verified = 1 WHERE id = ?", [userId]);
    await connection.query(
      "UPDATE service_requests SET client_user_id = ? WHERE client_email = ? AND client_user_id IS NULL",
      [userId, email],
    );
    await connection.query("DELETE FROM email_verification_tokens WHERE user_id = ?", [userId]);
    await connection.commit();
    return true;
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

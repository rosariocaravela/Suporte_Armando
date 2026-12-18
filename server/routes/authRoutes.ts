import { Router } from "express";
import bcrypt from "bcryptjs";
import type { RowDataPacket } from "mysql2";
import { z } from "zod";
import { pool } from "../db.js";
import { requireAuth, signToken, type AuthenticatedRequest } from "../auth.js";
import type { UserProfile } from "../../shared/types.js";

const router = Router();

const registerSchema = z.object({
  name: z.string().trim().min(2, "Introduza o seu nome (mín. 2 caracteres).").max(120),
  email: z.string().trim().email("Introduza um email válido.").max(200),
  phone: z.string().trim().max(32).optional().nullable(),
  password: z.string().min(6, "A palavra-passe deve ter pelo menos 6 caracteres.").max(100),
});

const loginSchema = z.object({
  email: z.string().trim().email("Introduza um email válido."),
  password: z.string().min(1, "Introduza a palavra-passe."),
});

const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().max(32).optional().nullable(),
});

function toUserProfile(row: RowDataPacket): UserProfile {
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: row.phone ? String(row.phone) : null,
    role: row.role === "admin" ? "admin" : "client",
    createdAt: new Date(row.created_at).toISOString(),
  };
}

router.post("/register", async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Dados inválidos." });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const [existing] = await pool.query<RowDataPacket[]>("SELECT id FROM users WHERE email = ?", [email]);
    if (existing.length > 0) {
      res.status(409).json({ error: "Já existe uma conta registada com este email." });
      return;
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 10);
    const [result] = await pool.query<any>(
      "INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, 'client')",
      [parsed.data.name, email, parsed.data.phone || null, passwordHash],
    );

    const userId = Number(result.insertId);

    // Link any previous guest requests created with this email
    await pool.query(
      "UPDATE service_requests SET client_user_id = ? WHERE client_email = ? AND client_user_id IS NULL",
      [userId, email],
    );

    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?",
      [userId],
    );
    const user = toUserProfile(rows[0]);
    const token = signToken({ userId: user.id, email: user.email, role: user.role, name: user.name });

    res.status(201).json({ token, user });
  } catch (err) {
    next(err);
  }
});

router.post("/login", async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Credenciais inválidas." });
      return;
    }

    const email = parsed.data.email.toLowerCase();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id, name, email, phone, password_hash, role, created_at FROM users WHERE email = ?",
      [email],
    );

    if (rows.length === 0) {
      res.status(401).json({ error: "Email ou palavra-passe incorretos." });
      return;
    }

    const row = rows[0];
    const valid = await bcrypt.compare(parsed.data.password, String(row.password_hash));
    if (!valid) {
      res.status(401).json({ error: "Email ou palavra-passe incorretos." });
      return;
    }

    const user = toUserProfile(row);
    const token = signToken({ userId: user.id, email: user.email, role: user.role, name: user.name });
    res.json({ token, user });
  } catch (err) {
    next(err);
  }
});

router.get("/me", requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?",
      [req.user!.userId],
    );
    if (rows.length === 0) {
      res.status(404).json({ error: "Utilizador não encontrado." });
      return;
    }
    res.json({ user: toUserProfile(rows[0]) });
  } catch (err) {
    next(err);
  }
});

router.patch("/me", requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Dados inválidos." });
      return;
    }

    await pool.query("UPDATE users SET name = ?, phone = ? WHERE id = ?", [
      parsed.data.name,
      parsed.data.phone || null,
      req.user!.userId,
    ]);

    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?",
      [req.user!.userId],
    );
    res.json({ user: toUserProfile(rows[0]) });
  } catch (err) {
    next(err);
  }
});

export default router;

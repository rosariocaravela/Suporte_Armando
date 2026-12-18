import { Router } from "express";
import type { RowDataPacket } from "mysql2";
import { z } from "zod";
import { pool } from "../db.js";
import { requireAdmin, requireAuth } from "../auth.js";
import type { PortfolioProject, PriceItem, ServiceItem } from "../../shared/types.js";

const router = Router();

function parseJsonArray(val: unknown): string[] {
  if (Array.isArray(val)) return val.map(String);
  if (typeof val === "string") {
    try {
      const parsed = JSON.parse(val);
      return Array.isArray(parsed) ? parsed.map(String) : [];
    } catch {
      return [];
    }
  }
  return [];
}

router.get("/services", async (_req, res, next) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM services WHERE is_active = 1 ORDER BY sort_order ASC",
    );
    const services: ServiceItem[] = rows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      category: r.category,
      description: String(r.description),
      problem: String(r.problem),
      benefits: parseJsonArray(r.benefits_json),
      audience: String(r.audience),
      imageUrl: String(r.image_url),
      sortOrder: Number(r.sort_order),
    }));
    res.json({ services });
  } catch (err) {
    next(err);
  }
});

router.get("/projects", async (_req, res, next) => {
  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM portfolio_projects ORDER BY sort_order ASC",
    );
    const projects: PortfolioProject[] = rows.map((r) => ({
      id: String(r.id),
      name: String(r.name),
      category: String(r.category),
      description: String(r.description),
      status: r.status,
      tech: parseJsonArray(r.tech_json),
      demoType: r.demo_type,
      sortOrder: Number(r.sort_order),
    }));
    res.json({ projects });
  } catch (err) {
    next(err);
  }
});

router.get("/prices", async (req, res, next) => {
  try {
    const includeInternal = req.query.all === "1";
    const sql = includeInternal
      ? "SELECT * FROM price_items ORDER BY sort_order ASC, id ASC"
      : "SELECT * FROM price_items WHERE show_public = 1 ORDER BY sort_order ASC, id ASC";
    const [rows] = await pool.query<RowDataPacket[]>(sql);
    const prices: PriceItem[] = rows.map((r) => ({
      id: Number(r.id),
      name: String(r.name),
      area: r.area,
      publicGroup: String(r.public_group),
      valueEur: r.value_eur !== null ? Number(r.value_eur) : null,
      qualifier: r.qualifier,
      unit: String(r.unit),
      showPublic: Boolean(r.show_public),
      sortOrder: Number(r.sort_order),
    }));
    res.json({ prices });
  } catch (err) {
    next(err);
  }
});

const updatePriceSchema = z.object({
  valueEur: z.number().min(0).max(100000).nullable(),
  qualifier: z.enum(["desde", "sob orçamento", "fixo"]).optional(),
  showPublic: z.boolean().optional(),
  unit: z.string().trim().min(1).max(60).optional(),
});

const createPriceSchema = z.object({
  name: z.string().trim().min(2).max(160),
  area: z.enum(["Assistência", "Desenvolvimento", "Dados"]),
  publicGroup: z.string().trim().min(2).max(100),
  valueEur: z.number().min(0).max(100000).nullable(),
  qualifier: z.enum(["desde", "sob orçamento", "fixo"]),
  unit: z.string().trim().min(1).max(60),
  showPublic: z.boolean(),
});

router.post("/prices", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const parsed = createPriceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Dados inválidos." });
      return;
    }

    const d = parsed.data;
    const [result] = await pool.query<any>(
      `INSERT INTO price_items (name, area, public_group, value_eur, qualifier, unit, show_public, sort_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, 99)`,
      [d.name, d.area, d.publicGroup, d.valueEur, d.qualifier, d.unit, d.showPublic ? 1 : 0],
    );

    const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM price_items WHERE id = ?", [
      result.insertId,
    ]);
    const r = rows[0];
    res.status(201).json({
      price: {
        id: Number(r.id),
        name: String(r.name),
        area: r.area,
        publicGroup: String(r.public_group),
        valueEur: r.value_eur !== null ? Number(r.value_eur) : null,
        qualifier: r.qualifier,
        unit: String(r.unit),
        showPublic: Boolean(r.show_public),
        sortOrder: Number(r.sort_order),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.patch("/prices/:id", requireAuth, requireAdmin, async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: "ID de preço inválido." });
      return;
    }

    const parsed = updatePriceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Dados inválidos." });
      return;
    }

    const [existing] = await pool.query<RowDataPacket[]>("SELECT * FROM price_items WHERE id = ?", [id]);
    if (existing.length === 0) {
      res.status(404).json({ error: "Item de preço não encontrado." });
      return;
    }

    const cur = existing[0];
    const d = parsed.data;
    await pool.query(
      "UPDATE price_items SET value_eur = ?, qualifier = ?, show_public = ?, unit = ? WHERE id = ?",
      [
        d.valueEur,
        d.qualifier ?? cur.qualifier,
        d.showPublic !== undefined ? (d.showPublic ? 1 : 0) : cur.show_public,
        d.unit ?? cur.unit,
        id,
      ],
    );

    const [updated] = await pool.query<RowDataPacket[]>("SELECT * FROM price_items WHERE id = ?", [id]);
    const r = updated[0];
    res.json({
      price: {
        id: Number(r.id),
        name: String(r.name),
        area: r.area,
        publicGroup: String(r.public_group),
        valueEur: r.value_eur !== null ? Number(r.value_eur) : null,
        qualifier: r.qualifier,
        unit: String(r.unit),
        showPublic: Boolean(r.show_public),
        sortOrder: Number(r.sort_order),
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;

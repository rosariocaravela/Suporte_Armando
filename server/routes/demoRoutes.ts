import { Router } from "express";
import type { RowDataPacket } from "mysql2";
import { z } from "zod";
import { pool } from "../db.js";
import { seedDemoDataIfEmpty } from "../seed.js";
import type { DemoAppointment, DemoFlowerOrder, DemoStockProduct } from "../../shared/types.js";

const router = Router();

router.get("/state", async (_req, res, next) => {
  try {
    const [stockRows] = await pool.query<RowDataPacket[]>(
      "SELECT id, code, name, category, stock, price FROM demo_stock_products ORDER BY code ASC",
    );
    const [apptRows] = await pool.query<RowDataPacket[]>(
      "SELECT id, day_num, time_slot, title, client_name FROM demo_appointments ORDER BY day_num ASC, time_slot ASC",
    );
    const [orderRows] = await pool.query<RowDataPacket[]>(
      "SELECT id, client_name, item, date_label, status, price FROM demo_flower_orders ORDER BY id DESC",
    );

    const stock: DemoStockProduct[] = stockRows.map((r) => ({
      id: Number(r.id),
      code: String(r.code),
      name: String(r.name),
      category: String(r.category),
      stock: Number(r.stock),
      price: Number(r.price),
    }));

    const appointments: DemoAppointment[] = apptRows.map((r) => ({
      id: Number(r.id),
      dayNum: Number(r.day_num),
      timeSlot: String(r.time_slot),
      title: String(r.title),
      clientName: String(r.client_name),
    }));

    const orders: DemoFlowerOrder[] = orderRows.map((r) => ({
      id: String(r.id),
      clientName: String(r.client_name),
      item: String(r.item),
      dateLabel: String(r.date_label),
      status: r.status,
      price: Number(r.price),
    }));

    res.json({ stock, appointments, orders });
  } catch (err) {
    next(err);
  }
});

const saleSchema = z.object({
  items: z.array(
    z.object({
      code: z.string(),
      quantity: z.number().int().positive(),
    }),
  ),
});

router.post("/stock/checkout", async (req, res, next) => {
  try {
    const parsed = saleSchema.safeParse(req.body);
    if (!parsed.success || parsed.data.items.length === 0) {
      res.status(400).json({ error: "Selecione pelo menos um artigo." });
      return;
    }

    for (const item of parsed.data.items) {
      await pool.query(
        "UPDATE demo_stock_products SET stock = GREATEST(0, stock - ?) WHERE code = ?",
        [item.quantity, item.code],
      );
    }

    const [stockRows] = await pool.query<RowDataPacket[]>(
      "SELECT id, code, name, category, stock, price FROM demo_stock_products ORDER BY code ASC",
    );
    res.json({
      stock: stockRows.map((r) => ({
        id: Number(r.id),
        code: String(r.code),
        name: String(r.name),
        category: String(r.category),
        stock: Number(r.stock),
        price: Number(r.price),
      })),
    });
  } catch (err) {
    next(err);
  }
});

const apptSchema = z.object({
  dayNum: z.number().int().min(12).max(16),
  timeSlot: z.string().regex(/^\d{2}:\d{2}$/),
  title: z.string().trim().min(2).max(120),
  clientName: z.string().trim().max(120).optional(),
});

router.post("/appointments", async (req, res, next) => {
  try {
    const parsed = apptSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Dados do compromisso inválidos." });
      return;
    }

    const d = parsed.data;
    const [existing] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM demo_appointments WHERE day_num = ? AND time_slot = ?",
      [d.dayNum, d.timeSlot],
    );
    if (existing.length > 0) {
      res.status(409).json({ error: "Este horário já está ocupado. Escolha outro horário." });
      return;
    }

    await pool.query(
      "INSERT INTO demo_appointments (day_num, time_slot, title, client_name) VALUES (?, ?, ?, ?)",
      [d.dayNum, d.timeSlot, d.title, d.clientName || "Nova tarefa"],
    );

    const [apptRows] = await pool.query<RowDataPacket[]>(
      "SELECT id, day_num, time_slot, title, client_name FROM demo_appointments ORDER BY day_num ASC, time_slot ASC",
    );
    res.status(201).json({
      appointments: apptRows.map((r) => ({
        id: Number(r.id),
        dayNum: Number(r.day_num),
        timeSlot: String(r.time_slot),
        title: String(r.title),
        clientName: String(r.client_name),
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.patch("/orders/:id", async (req, res, next) => {
  try {
    const id = req.params.id;
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT status FROM demo_flower_orders WHERE id = ?",
      [id],
    );
    if (rows.length === 0) {
      res.status(404).json({ error: "Encomenda não encontrada." });
      return;
    }

    const current = String(rows[0].status);
    const nextStatus = current === "Em preparação" ? "A entregar" : "Entregue";
    await pool.query("UPDATE demo_flower_orders SET status = ? WHERE id = ?", [nextStatus, id]);

    const [orderRows] = await pool.query<RowDataPacket[]>(
      "SELECT id, client_name, item, date_label, status, price FROM demo_flower_orders ORDER BY id DESC",
    );
    res.json({
      orders: orderRows.map((r) => ({
        id: String(r.id),
        clientName: String(r.client_name),
        item: String(r.item),
        dateLabel: String(r.date_label),
        status: r.status,
        price: Number(r.price),
      })),
    });
  } catch (err) {
    next(err);
  }
});

router.post("/reset", async (_req, res, next) => {
  try {
    await seedDemoDataIfEmpty(true);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;

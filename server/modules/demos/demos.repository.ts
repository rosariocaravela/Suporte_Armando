import type { RowDataPacket } from "mysql2";
import { pool } from "../../database/connection.js";
import type { AppointmentInput, SaleInput } from "./demos.schema.js";

export async function findState() {
  const [stock] = await pool.query<RowDataPacket[]>(
    "SELECT id, code, name, category, stock, price FROM demo_stock_products ORDER BY code ASC",
  );
  const [appointments] = await pool.query<RowDataPacket[]>(
    "SELECT id, day_num, time_slot, title, client_name FROM demo_appointments ORDER BY day_num ASC, time_slot ASC",
  );
  const [orders] = await pool.query<RowDataPacket[]>(
    "SELECT id, client_name, item, date_label, status, price FROM demo_flower_orders ORDER BY id DESC",
  );
  return { stock, appointments, orders };
}

export async function checkout(input: SaleInput) {
  for (const item of input.items) {
    await pool.query(
      "UPDATE demo_stock_products SET stock = GREATEST(0, stock - ?) WHERE code = ?",
      [item.quantity, item.code],
    );
  }
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id, code, name, category, stock, price FROM demo_stock_products ORDER BY code ASC",
  );
  return rows;
}

export async function addAppointment(input: AppointmentInput) {
  const [existing] = await pool.query<RowDataPacket[]>(
    "SELECT id FROM demo_appointments WHERE day_num = ? AND time_slot = ?",
    [input.dayNum, input.timeSlot],
  );
  if (existing.length > 0) return false;

  await pool.query(
    "INSERT INTO demo_appointments (day_num, time_slot, title, client_name) VALUES (?, ?, ?, ?)",
    [input.dayNum, input.timeSlot, input.title, input.clientName || "Nova tarefa"],
  );
  return true;
}

export async function findAppointments(): Promise<RowDataPacket[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id, day_num, time_slot, title, client_name FROM demo_appointments ORDER BY day_num ASC, time_slot ASC",
  );
  return rows;
}

export async function advanceOrder(id: string): Promise<"not-found" | RowDataPacket[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT status FROM demo_flower_orders WHERE id = ?",
    [id],
  );
  if (rows.length === 0) return "not-found";

  const nextStatus = String(rows[0].status) === "Em preparação" ? "A entregar" : "Entregue";
  await pool.query("UPDATE demo_flower_orders SET status = ? WHERE id = ?", [nextStatus, id]);
  const [updated] = await pool.query<RowDataPacket[]>(
    "SELECT id, client_name, item, date_label, status, price FROM demo_flower_orders ORDER BY id DESC",
  );
  return updated;
}

export async function resetDemoData(): Promise<void> {
  const { seedDemoDataIfEmpty } = await import("../../../database/seeds/seed.js");
  await seedDemoDataIfEmpty(true);
}

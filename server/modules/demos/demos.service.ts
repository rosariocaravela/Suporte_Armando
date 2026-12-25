import type { DemoAppointment, DemoFlowerOrder, DemoStockProduct } from "../../../shared/types.js";
import * as repository from "./demos.repository.js";
import type { AppointmentInput, SaleInput } from "./demos.schema.js";

function mapStock(row: Record<string, unknown>): DemoStockProduct {
  return {
    id: Number(row.id),
    code: String(row.code),
    name: String(row.name),
    category: String(row.category),
    stock: Number(row.stock),
    price: Number(row.price),
  };
}

function mapAppointment(row: Record<string, unknown>): DemoAppointment {
  return {
    id: Number(row.id),
    dayNum: Number(row.day_num),
    timeSlot: String(row.time_slot),
    title: String(row.title),
    clientName: String(row.client_name),
  };
}

function mapOrder(row: Record<string, unknown>): DemoFlowerOrder {
  return {
    id: String(row.id),
    clientName: String(row.client_name),
    item: String(row.item),
    dateLabel: String(row.date_label),
    status: row.status as DemoFlowerOrder["status"],
    price: Number(row.price),
  };
}

export async function getState() {
  const state = await repository.findState();
  return {
    stock: state.stock.map(mapStock),
    appointments: state.appointments.map(mapAppointment),
    orders: state.orders.map(mapOrder),
  };
}

export async function checkout(input: SaleInput): Promise<DemoStockProduct[]> {
  return (await repository.checkout(input)).map(mapStock);
}

export async function createAppointment(
  input: AppointmentInput,
): Promise<{ kind: "conflict" } | { kind: "created"; appointments: DemoAppointment[] }> {
  if (!(await repository.addAppointment(input))) return { kind: "conflict" };
  return {
    kind: "created",
    appointments: (await repository.findAppointments()).map(mapAppointment),
  };
}

export async function advanceOrder(
  id: string,
): Promise<{ kind: "not-found" } | { kind: "updated"; orders: DemoFlowerOrder[] }> {
  const result = await repository.advanceOrder(id);
  if (result === "not-found") return { kind: "not-found" };
  return { kind: "updated", orders: result.map(mapOrder) };
}

export async function reset(): Promise<void> {
  await repository.resetDemoData();
}

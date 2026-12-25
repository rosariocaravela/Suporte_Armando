import type { RowDataPacket } from "mysql2";
import type { PortfolioProject, PriceItem, ServiceItem } from "../../../shared/types.js";
import * as repository from "./catalog.repository.js";
import type { CreatePriceInput, UpdatePriceInput } from "./catalog.schema.js";

function parseJsonArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value !== "string") return [];

  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

function mapPrice(row: RowDataPacket): PriceItem {
  return {
    id: Number(row.id),
    name: String(row.name),
    area: row.area,
    publicGroup: String(row.public_group),
    valueEur: row.value_eur !== null ? Number(row.value_eur) : null,
    qualifier: row.qualifier,
    unit: String(row.unit),
    showPublic: Boolean(row.show_public),
    sortOrder: Number(row.sort_order),
  };
}

export async function getServices(): Promise<ServiceItem[]> {
  const rows = await repository.findActiveServices();
  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    category: row.category,
    description: String(row.description),
    problem: String(row.problem),
    benefits: parseJsonArray(row.benefits_json),
    audience: String(row.audience),
    imageUrl: String(row.image_url),
    sortOrder: Number(row.sort_order),
  }));
}

export async function getProjects(): Promise<PortfolioProject[]> {
  const rows = await repository.findProjects();
  return rows.map((row) => ({
    id: String(row.id),
    name: String(row.name),
    category: String(row.category),
    description: String(row.description),
    status: row.status,
    tech: parseJsonArray(row.tech_json),
    demoType: row.demo_type,
    sortOrder: Number(row.sort_order),
  }));
}

export async function getPrices(includeInternal: boolean): Promise<PriceItem[]> {
  const rows = await repository.findPrices(includeInternal);
  return rows.map(mapPrice);
}

export async function createPrice(input: CreatePriceInput): Promise<PriceItem> {
  const id = await repository.insertPrice(input);
  const row = await repository.findPriceById(id);
  if (!row) throw new Error("O preço criado não foi encontrado.");
  return mapPrice(row);
}

export async function editPrice(id: number, input: UpdatePriceInput): Promise<PriceItem | null> {
  const current = await repository.findPriceById(id);
  if (!current) return null;
  await repository.updatePrice(id, input, current);
  const updated = await repository.findPriceById(id);
  if (!updated) throw new Error("O preço actualizado não foi encontrado.");
  return mapPrice(updated);
}

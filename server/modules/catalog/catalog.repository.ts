import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../../database/connection.js";
import type { CreatePriceInput, UpdatePriceInput } from "./catalog.schema.js";

export async function findActiveServices(): Promise<RowDataPacket[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT * FROM services WHERE is_active = 1 ORDER BY sort_order ASC",
  );
  return rows;
}

export async function findProjects(): Promise<RowDataPacket[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT * FROM portfolio_projects ORDER BY sort_order ASC",
  );
  return rows;
}

export async function findPrices(includeInternal: boolean): Promise<RowDataPacket[]> {
  const sql = includeInternal
    ? "SELECT * FROM price_items ORDER BY sort_order ASC, id ASC"
    : "SELECT * FROM price_items WHERE show_public = 1 ORDER BY sort_order ASC, id ASC";
  const [rows] = await pool.query<RowDataPacket[]>(sql);
  return rows;
}

export async function findPriceById(id: number): Promise<RowDataPacket | undefined> {
  const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM price_items WHERE id = ?", [id]);
  return rows[0];
}

export async function insertPrice(input: CreatePriceInput): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO price_items (name, area, public_group, value_eur, qualifier, unit, show_public, sort_order)
     VALUES (?, ?, ?, ?, ?, ?, ?, 99)`,
    [
      input.name,
      input.area,
      input.publicGroup,
      input.valueEur,
      input.qualifier,
      input.unit,
      input.showPublic ? 1 : 0,
    ],
  );
  return result.insertId;
}

export async function updatePrice(id: number, input: UpdatePriceInput, current: RowDataPacket) {
  await pool.query(
    "UPDATE price_items SET value_eur = ?, qualifier = ?, show_public = ?, unit = ? WHERE id = ?",
    [
      input.valueEur,
      input.qualifier ?? current.qualifier,
      input.showPublic !== undefined ? (input.showPublic ? 1 : 0) : current.show_public,
      input.unit ?? current.unit,
      id,
    ],
  );
}

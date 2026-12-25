import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { pool } from "../../database/connection.js";
import type { RequestStatus, ServiceCategory, UserRole } from "../../../shared/types.js";
import type { CreateRequestInput } from "./requests.schema.js";

type RequestSearch =
  | { kind: "all" }
  | { kind: "client"; userId: number }
  | { kind: "id"; id: number };

export async function findRequestRows(search: RequestSearch): Promise<RowDataPacket[]> {
  if (search.kind === "client") {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM service_requests WHERE client_user_id = ? ORDER BY updated_at DESC, id DESC",
      [search.userId],
    );
    return rows;
  }

  if (search.kind === "id") {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT * FROM service_requests WHERE id = ? ORDER BY updated_at DESC, id DESC",
      [search.id],
    );
    return rows;
  }

  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT * FROM service_requests ORDER BY updated_at DESC, id DESC",
  );
  return rows;
}

export async function findMessages(requestIds: number[]): Promise<RowDataPacket[]> {
  if (requestIds.length === 0) return [];
  const placeholders = requestIds.map(() => "?").join(",");
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM request_messages WHERE request_id IN (${placeholders}) ORDER BY created_at ASC, id ASC`,
    requestIds,
  );
  return rows;
}

export async function findRequestById(id: number): Promise<RowDataPacket | undefined> {
  const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM service_requests WHERE id = ?", [
    id,
  ]);
  return rows[0];
}

export async function findMaxRequestId(): Promise<number> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT COALESCE(MAX(id), 1000) AS maxId FROM service_requests",
  );
  return Number(rows[0].maxId);
}

export interface NewRequest {
  code: string;
  clientUserId: number | null;
  clientName: string;
  clientEmail: string;
  clientPhone: string | null;
  serviceId: string | null;
  serviceName: string;
  category: ServiceCategory;
  isContactOnly: boolean;
  attachmentName: string | null;
  attachmentPath: string | null;
}

export async function insertRequest(input: NewRequest): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO service_requests
     (code, client_user_id, client_name, client_email, client_phone, service_id, service_name, category, is_contact_only, status, attachment_name, attachment_path)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'novo', ?, ?)`,
    [
      input.code,
      input.clientUserId,
      input.clientName,
      input.clientEmail,
      input.clientPhone,
      input.serviceId,
      input.serviceName,
      input.category,
      input.isContactOnly ? 1 : 0,
      input.attachmentName,
      input.attachmentPath,
    ],
  );
  return result.insertId;
}

export async function setRequestCode(id: number, code: string): Promise<void> {
  await pool.query("UPDATE service_requests SET code = ? WHERE id = ?", [code, id]);
}

export async function insertMessage(input: {
  requestId: number;
  userId: number | null;
  role: UserRole;
  name: string;
  body: string;
  quoteSnapshot?: number | null;
}): Promise<void> {
  await pool.query(
    `INSERT INTO request_messages (request_id, sender_user_id, sender_role, sender_name, body, quoted_amount_snapshot)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [
      input.requestId,
      input.userId,
      input.role,
      input.name,
      input.body,
      input.quoteSnapshot ?? null,
    ],
  );
}

export async function insertNotification(input: {
  userId?: number | null;
  role: UserRole;
  requestId: number;
  title: string;
  body: string;
}): Promise<void> {
  if (input.userId) {
    await pool.query(
      `INSERT INTO notifications (user_id, audience_role, request_id, title, body)
       VALUES (?, ?, ?, ?, ?)`,
      [input.userId, input.role, input.requestId, input.title, input.body],
    );
    return;
  }
  await pool.query(
    `INSERT INTO notifications (audience_role, request_id, title, body)
     VALUES (?, ?, ?, ?)`,
    [input.role, input.requestId, input.title, input.body],
  );
}

export async function updateAdminReply(
  requestId: number,
  status: RequestStatus,
  quotedAmount: number | null,
  quoteNotes: string | null,
): Promise<void> {
  await pool.query(
    "UPDATE service_requests SET status = ?, quoted_amount = ?, quote_notes = ? WHERE id = ?",
    [status, quotedAmount, quoteNotes, requestId],
  );
}

export async function touchRequest(requestId: number): Promise<void> {
  await pool.query("UPDATE service_requests SET updated_at = CURRENT_TIMESTAMP WHERE id = ?", [
    requestId,
  ]);
}

export async function updateStatus(requestId: number, status: RequestStatus): Promise<void> {
  await pool.query("UPDATE service_requests SET status = ? WHERE id = ?", [status, requestId]);
}

export function normalizeRequestInput(input: CreateRequestInput) {
  return {
    ...input,
    email: input.email.toLowerCase(),
    phone: input.phone || null,
    serviceId: input.serviceId || null,
    isContactOnly:
      input.isContactOnly === true || input.isContactOnly === "true" || input.isContactOnly === "1",
  };
}

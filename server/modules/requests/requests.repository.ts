import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { randomUUID } from "node:crypto";
import { pool } from "../../database/connection.js";
import type { RequestStatus, ServiceCategory } from "../../../shared/types.js";
import type { CreateRequestInput } from "./requests.schema.js";

type RequestSearch = { kind: "all" } | { kind: "id"; id: number };

export async function findRequestRows(search: RequestSearch): Promise<RowDataPacket[]> {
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

export async function findStatusHistory(requestIds: number[]): Promise<RowDataPacket[]> {
  if (requestIds.length === 0) return [];
  const placeholders = requestIds.map(() => "?").join(",");
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT history.*, admin.name AS admin_name
     FROM request_status_history AS history
     LEFT JOIN users AS admin ON admin.id = history.admin_user_id
     WHERE history.request_id IN (${placeholders})
     ORDER BY history.created_at ASC, history.id ASC`,
    requestIds,
  );
  return rows;
}

export async function findInternalNotes(requestIds: number[]): Promise<RowDataPacket[]> {
  if (requestIds.length === 0) return [];
  const placeholders = requestIds.map(() => "?").join(",");
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT note.*, admin.name AS admin_name
     FROM request_internal_notes AS note
     LEFT JOIN users AS admin ON admin.id = note.admin_user_id
     WHERE note.request_id IN (${placeholders})
     ORDER BY note.created_at ASC, note.id ASC`,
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

export interface NewRequest {
  clientName: string;
  clientEmail: string;
  clientPhone: string | null;
  serviceId: string | null;
  serviceName: string;
  category: ServiceCategory;
  isContactOnly: boolean;
  attachmentName: string | null;
  attachmentPath: string | null;
  estimatedBudget: number | null;
  budgetCurrency: string;
}

export async function createPublicRequest(
  input: NewRequest & { message: string },
): Promise<number> {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [clientResult] = await connection.query<ResultSetHeader>(
      `INSERT INTO clients (name, email, phone)
       VALUES (?, ?, ?)
       ON DUPLICATE KEY UPDATE
         id = LAST_INSERT_ID(id),
         phone = COALESCE(VALUES(phone), phone)`,
      [input.clientName, input.clientEmail, input.clientPhone],
    );
    const clientId = clientResult.insertId;
    const temporaryCode = `TMP-${randomUUID().replace(/-/g, "").slice(0, 16)}`;
    const [requestResult] = await connection.query<ResultSetHeader>(
      `INSERT INTO service_requests
       (code, client_user_id, client_id, client_name, client_email, client_phone,
        service_id, service_name, category, is_contact_only, estimated_budget,
        budget_currency, status, attachment_name, attachment_path)
       VALUES (?, NULL, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pendente', ?, ?)`,
      [
        temporaryCode,
        clientId,
        input.clientName,
        input.clientEmail,
        input.clientPhone,
        input.serviceId,
        input.serviceName,
        input.category,
        input.isContactOnly ? 1 : 0,
        input.estimatedBudget,
        input.budgetCurrency,
        input.attachmentName,
        input.attachmentPath,
      ],
    );

    const requestId = requestResult.insertId;
    const code = `ST-${1000 + requestId}`;
    await connection.query("UPDATE service_requests SET code = ? WHERE id = ?", [code, requestId]);
    await connection.query(
      `INSERT INTO request_messages (request_id, sender_user_id, sender_role, sender_name, body)
       VALUES (?, NULL, 'client', ?, ?)`,
      [requestId, input.clientName, input.message],
    );
    await connection.query(
      `INSERT INTO request_status_history (request_id, previous_status, new_status)
       VALUES (?, NULL, 'pendente')`,
      [requestId],
    );
    await connection.query(
      `INSERT INTO notifications (audience_role, request_id, title, body)
       VALUES ('admin', ?, ?, ?)`,
      [requestId, `Novo pedido ${code}`, `${input.clientName} solicitou: ${input.serviceName}`],
    );
    await connection.commit();
    return requestId;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function updateStatus(
  requestId: number,
  status: RequestStatus,
  adminUserId: number,
): Promise<void> {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [rows] = await connection.query<RowDataPacket[]>(
      "SELECT status FROM service_requests WHERE id = ? FOR UPDATE",
      [requestId],
    );
    if (rows.length === 0) throw new Error("O pedido não foi encontrado.");
    const previousStatus = rows[0].status as RequestStatus;
    if (previousStatus === status) {
      await connection.commit();
      return;
    }
    await connection.query("UPDATE service_requests SET status = ? WHERE id = ?", [
      status,
      requestId,
    ]);
    await connection.query(
      `INSERT INTO request_status_history
       (request_id, previous_status, new_status, admin_user_id)
       VALUES (?, ?, ?, ?)`,
      [requestId, previousStatus, status, adminUserId],
    );
    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function insertInternalNote(
  requestId: number,
  adminUserId: number,
  body: string,
): Promise<void> {
  await pool.query(
    "INSERT INTO request_internal_notes (request_id, admin_user_id, body) VALUES (?, ?, ?)",
    [requestId, adminUserId, body],
  );
}

export function normalizeRequestInput(input: CreateRequestInput) {
  return {
    ...input,
    email: input.email.toLowerCase(),
    phone: input.phone || null,
    serviceId: input.serviceId || null,
    estimatedBudget: input.estimatedBudget ?? null,
    budgetCurrency: input.budgetCurrency || "MZN",
    isContactOnly:
      input.isContactOnly === true || input.isContactOnly === "true" || input.isContactOnly === "1",
  };
}

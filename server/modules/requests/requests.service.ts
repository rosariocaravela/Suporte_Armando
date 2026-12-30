import path from "node:path";
import fs from "node:fs/promises";
import type { RowDataPacket } from "mysql2";
import type {
  RequestMessage,
  RequestInternalNote,
  RequestStatusHistoryItem,
  RequestStatus,
  ServiceCategory,
  ServiceRequestItem,
  UserRole,
} from "../../../shared/types.js";
import type { AuthPayload } from "../../auth/token.js";
import * as repository from "./requests.repository.js";
import type { CreateRequestInput, StatusInput } from "./requests.schema.js";

type RequestSearch = { kind: "all" } | { kind: "id"; id: number };

function mapMessages(rows: RowDataPacket[]): Map<number, RequestMessage[]> {
  const messagesByRequest = new Map<number, RequestMessage[]>();
  for (const row of rows) {
    const requestId = Number(row.request_id);
    const messages = messagesByRequest.get(requestId) ?? [];
    messages.push({
      id: Number(row.id),
      requestId,
      senderRole: row.sender_role === "admin" ? "admin" : "client",
      senderName: String(row.sender_name),
      body: String(row.body),
      quotedAmountSnapshot:
        row.quoted_amount_snapshot !== null ? Number(row.quoted_amount_snapshot) : null,
      createdAt: new Date(row.created_at).toISOString(),
    });
    messagesByRequest.set(requestId, messages);
  }
  return messagesByRequest;
}

function mapRequests(
  rows: RowDataPacket[],
  messages: Map<number, RequestMessage[]>,
  statusHistory: Map<number, RequestStatusHistoryItem[]>,
  internalNotes: Map<number, RequestInternalNote[]>,
): ServiceRequestItem[] {
  return rows.map((row) => ({
    id: Number(row.id),
    code: String(row.code),
    clientUserId: row.client_user_id !== null ? Number(row.client_user_id) : null,
    clientId: row.client_id !== null ? Number(row.client_id) : null,
    clientName: String(row.client_name),
    clientEmail: String(row.client_email),
    clientPhone: row.client_phone ? String(row.client_phone) : null,
    serviceId: row.service_id ? String(row.service_id) : null,
    serviceName: String(row.service_name),
    category: row.category as ServiceCategory,
    isContactOnly: Boolean(row.is_contact_only),
    status: row.status as RequestStatus,
    estimatedBudget: row.estimated_budget !== null ? Number(row.estimated_budget) : null,
    budgetCurrency: String(row.budget_currency || "MZN"),
    quotedAmount: row.quoted_amount !== null ? Number(row.quoted_amount) : null,
    quoteNotes: row.quote_notes ? String(row.quote_notes) : null,
    attachmentName: row.attachment_name ? String(row.attachment_name) : null,
    attachmentUrl: row.attachment_path ? `/api/requests/${Number(row.id)}/attachment` : null,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
    messages: messages.get(Number(row.id)) ?? [],
    statusHistory: statusHistory.get(Number(row.id)) ?? [],
    internalNotes: internalNotes.get(Number(row.id)) ?? [],
  }));
}

async function loadRequests(search: RequestSearch): Promise<ServiceRequestItem[]> {
  const rows = await repository.findRequestRows(search);
  if (rows.length === 0) return [];
  const requestIds = rows.map((row) => Number(row.id));
  const [messages, historyRows, noteRows] = await Promise.all([
    repository.findMessages(requestIds),
    repository.findStatusHistory(requestIds),
    repository.findInternalNotes(requestIds),
  ]);
  const historyByRequest = new Map<number, RequestStatusHistoryItem[]>();
  for (const row of historyRows) {
    const requestId = Number(row.request_id);
    const history = historyByRequest.get(requestId) ?? [];
    history.push({
      id: Number(row.id),
      previousStatus: row.previous_status ? (row.previous_status as RequestStatus) : null,
      newStatus: row.new_status as RequestStatus,
      adminName: row.admin_name ? String(row.admin_name) : null,
      createdAt: new Date(row.created_at).toISOString(),
    });
    historyByRequest.set(requestId, history);
  }
  const notesByRequest = new Map<number, RequestInternalNote[]>();
  for (const row of noteRows) {
    const requestId = Number(row.request_id);
    const notes = notesByRequest.get(requestId) ?? [];
    notes.push({
      id: Number(row.id),
      adminName: row.admin_name ? String(row.admin_name) : null,
      body: String(row.body),
      createdAt: new Date(row.created_at).toISOString(),
    });
    notesByRequest.set(requestId, notes);
  }
  return mapRequests(rows, mapMessages(messages), historyByRequest, notesByRequest);
}

export async function listRequests(user: AuthPayload): Promise<ServiceRequestItem[]> {
  if (user.role !== "admin") throw new Error("Acesso administrativo obrigatório.");
  return loadRequests({ kind: "all" });
}

export async function getRequest(id: number): Promise<ServiceRequestItem | null> {
  const rows = await loadRequests({ kind: "id", id });
  return rows[0] ?? null;
}

export async function createRequest(
  input: CreateRequestInput,
  attachment: { name: string; path: string } | undefined,
  uploadedPath?: string,
): Promise<ServiceRequestItem> {
  const normalized = repository.normalizeRequestInput(input);
  let requestId: number;
  try {
    requestId = await repository.createPublicRequest({
      clientName: normalized.name,
      clientEmail: normalized.email,
      clientPhone: normalized.phone,
      serviceId: normalized.serviceId,
      serviceName: normalized.serviceName,
      category: normalized.category as ServiceCategory,
      isContactOnly: normalized.isContactOnly,
      attachmentName: attachment?.name ?? null,
      attachmentPath: attachment?.path ?? null,
      estimatedBudget: normalized.estimatedBudget,
      budgetCurrency: normalized.budgetCurrency,
      message: normalized.message,
    });
  } catch (error) {
    if (uploadedPath) {
      try {
        await fs.unlink(uploadedPath);
      } catch (cleanupError) {
        if (
          !(cleanupError instanceof Error) ||
          !("code" in cleanupError) ||
          cleanupError.code !== "ENOENT"
        ) {
          console.error("Failed to remove an uncommitted request attachment:", cleanupError);
        }
      }
    }
    throw error;
  }

  const created = await getRequest(requestId);
  if (!created) throw new Error("O pedido criado não foi encontrado.");
  return created;
}

type MutationResult =
  | { kind: "not-found" }
  | { kind: "forbidden" }
  | { kind: "updated"; request: ServiceRequestItem };

export async function updateRequestStatus(
  requestId: number,
  input: StatusInput,
  user: AuthPayload,
): Promise<MutationResult> {
  const existing = await repository.findRequestById(requestId);
  if (!existing) return { kind: "not-found" };
  if (user.role !== "admin") return { kind: "forbidden" };

  await repository.updateStatus(requestId, input.status, user.userId);
  const request = await getRequest(requestId);
  if (!request) throw new Error("O pedido atualizado não foi encontrado.");
  return { kind: "updated", request };
}

export async function addInternalNote(
  requestId: number,
  body: string,
  user: AuthPayload,
): Promise<MutationResult> {
  const existing = await repository.findRequestById(requestId);
  if (!existing) return { kind: "not-found" };
  if (user.role !== "admin") return { kind: "forbidden" };
  await repository.insertInternalNote(requestId, user.userId, body);
  const request = await getRequest(requestId);
  if (!request) throw new Error("O pedido atualizado não foi encontrado.");
  return { kind: "updated", request };
}

export async function getAttachmentAccess(
  requestId: number,
  user: AuthPayload,
): Promise<
  | { kind: "not-found" }
  | { kind: "forbidden" }
  | { kind: "allowed"; filePath: string; name: string }
> {
  const row = await repository.findRequestById(requestId);
  if (!row || !row.attachment_path) return { kind: "not-found" };
  if (user.role !== "admin") return { kind: "forbidden" };

  return {
    kind: "allowed",
    filePath: path.basename(String(row.attachment_path)),
    name: String(row.attachment_name || "Ficheiro"),
  };
}

export type { UserRole };

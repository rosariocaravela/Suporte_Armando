import path from "node:path";
import type { RowDataPacket } from "mysql2";
import type {
  RequestMessage,
  RequestStatus,
  ServiceCategory,
  ServiceRequestItem,
  UserRole,
} from "../../../shared/types.js";
import type { AuthPayload } from "../../auth/token.js";
import * as repository from "./requests.repository.js";
import type { CreateRequestInput, ReplyInput, StatusInput } from "./requests.schema.js";

type RequestSearch =
  | { kind: "all" }
  | { kind: "client"; userId: number }
  | { kind: "id"; id: number };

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
): ServiceRequestItem[] {
  return rows.map((row) => ({
    id: Number(row.id),
    code: String(row.code),
    clientUserId: row.client_user_id !== null ? Number(row.client_user_id) : null,
    clientName: String(row.client_name),
    clientEmail: String(row.client_email),
    clientPhone: row.client_phone ? String(row.client_phone) : null,
    serviceId: row.service_id ? String(row.service_id) : null,
    serviceName: String(row.service_name),
    category: row.category as ServiceCategory,
    isContactOnly: Boolean(row.is_contact_only),
    status: row.status as RequestStatus,
    quotedAmount: row.quoted_amount !== null ? Number(row.quoted_amount) : null,
    quoteNotes: row.quote_notes ? String(row.quote_notes) : null,
    attachmentName: row.attachment_name ? String(row.attachment_name) : null,
    attachmentUrl: row.attachment_path ? `/api/requests/${Number(row.id)}/attachment` : null,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
    messages: messages.get(Number(row.id)) ?? [],
  }));
}

async function loadRequests(search: RequestSearch): Promise<ServiceRequestItem[]> {
  const rows = await repository.findRequestRows(search);
  if (rows.length === 0) return [];
  const requestIds = rows.map((row) => Number(row.id));
  const messages = mapMessages(await repository.findMessages(requestIds));
  return mapRequests(rows, messages);
}

export async function listRequests(user: AuthPayload): Promise<ServiceRequestItem[]> {
  return loadRequests(
    user.role === "admin" ? { kind: "all" } : { kind: "client", userId: user.userId },
  );
}

export async function getRequest(id: number): Promise<ServiceRequestItem | null> {
  const rows = await loadRequests({ kind: "id", id });
  return rows[0] ?? null;
}

export async function createRequest(
  input: CreateRequestInput,
  user: AuthPayload | undefined,
  attachment: { name: string; path: string } | undefined,
): Promise<ServiceRequestItem> {
  const normalized = repository.normalizeRequestInput(input);
  const clientUserId: number | null = user?.role === "client" ? user.userId : null;

  const initialCode = `ST-${(await repository.findMaxRequestId()) + 1001}`;
  const requestId = await repository.insertRequest({
    code: initialCode,
    clientUserId,
    clientName: normalized.name,
    clientEmail: normalized.email,
    clientPhone: normalized.phone,
    serviceId: normalized.serviceId,
    serviceName: normalized.serviceName,
    category: normalized.category as ServiceCategory,
    isContactOnly: normalized.isContactOnly,
    attachmentName: attachment?.name ?? null,
    attachmentPath: attachment?.path ?? null,
  });

  const code = `ST-${1000 + requestId}`;
  await repository.setRequestCode(requestId, code);
  await repository.insertMessage({
    requestId,
    userId: clientUserId,
    role: "client",
    name: normalized.name,
    body: normalized.message,
  });
  await repository.insertNotification({
    role: "admin",
    requestId,
    title: `Novo pedido ${code}`,
    body: `${normalized.name} solicitou: ${normalized.serviceName}`,
  });

  if (clientUserId) {
    await repository.insertNotification({
      userId: clientUserId,
      role: "client",
      requestId,
      title: `Pedido ${code} registado`,
      body: "Recebemos o seu pedido. A equipa irá analisar e enviar uma resposta em breve.",
    });
  }

  const created = await getRequest(requestId);
  if (!created) throw new Error("O pedido criado não foi encontrado.");
  return created;
}

type MutationResult =
  | { kind: "not-found" }
  | { kind: "forbidden" }
  | { kind: "updated"; request: ServiceRequestItem };

function canAccessRequest(row: RowDataPacket, user: AuthPayload): boolean {
  return Number(row.client_user_id) === user.userId;
}

export async function replyToRequest(
  requestId: number,
  input: ReplyInput,
  user: AuthPayload,
): Promise<MutationResult> {
  const existing = await repository.findRequestById(requestId);
  if (!existing) return { kind: "not-found" };
  if (user.role !== "admin" && !canAccessRequest(existing, user)) return { kind: "forbidden" };

  const isAdmin = user.role === "admin";
  const quoteToSave = isAdmin && input.quotedAmount !== undefined ? input.quotedAmount : null;
  await repository.insertMessage({
    requestId,
    userId: user.userId,
    role: user.role,
    name: isAdmin ? "Equipa Suporte-Trabalhos" : user.name,
    body: input.body,
    quoteSnapshot: quoteToSave,
  });

  if (isAdmin) {
    const nextStatus =
      input.status ??
      (quoteToSave !== null
        ? "proposta_enviada"
        : existing.status === "novo"
          ? "em_analise"
          : (existing.status as RequestStatus));
    const nextAmount = quoteToSave !== null ? quoteToSave : existing.quoted_amount;
    const nextNotes = input.quoteNotes !== undefined ? input.quoteNotes : existing.quote_notes;
    await repository.updateAdminReply(
      requestId,
      nextStatus,
      nextAmount === null ? null : Number(nextAmount),
      nextNotes === null ? null : String(nextNotes),
    );

    if (existing.client_user_id) {
      await repository.insertNotification({
        userId: Number(existing.client_user_id),
        role: "client",
        requestId,
        title:
          quoteToSave !== null
            ? `Proposta disponível · ${existing.code}`
            : `Nova resposta · ${existing.code}`,
        body:
          quoteToSave !== null
            ? "A sua proposta foi disponibilizada. Consulte o valor e responda na sua área."
            : "A equipa Suporte-Trabalhos respondeu ao seu pedido.",
      });
    }
  } else {
    await repository.touchRequest(requestId);
    await repository.insertNotification({
      role: "admin",
      requestId,
      title: `Nova mensagem do cliente · ${existing.code}`,
      body: `${user.name}: ${input.body.slice(0, 120)}`,
    });
  }

  const request = await getRequest(requestId);
  if (!request) throw new Error("O pedido actualizado não foi encontrado.");
  return { kind: "updated", request };
}

export async function updateRequestStatus(
  requestId: number,
  input: StatusInput,
  user: AuthPayload,
): Promise<MutationResult> {
  const existing = await repository.findRequestById(requestId);
  if (!existing) return { kind: "not-found" };
  const isOwner = canAccessRequest(existing, user);

  if (user.role === "client") {
    if (!isOwner || !["aprovado", "em_analise"].includes(input.status))
      return { kind: "forbidden" };
  } else if (user.role !== "admin") {
    return { kind: "forbidden" };
  }

  await repository.updateStatus(requestId, input.status);
  if (input.note) {
    await repository.insertMessage({
      requestId,
      userId: user.userId,
      role: user.role,
      name: user.role === "admin" ? "Equipa Suporte-Trabalhos" : user.name,
      body: input.note,
    });
  }

  if (user.role === "client") {
    await repository.insertNotification({
      role: "admin",
      requestId,
      title:
        input.status === "aprovado"
          ? `Proposta aprovada · ${existing.code}`
          : `Pedido de revisão · ${existing.code}`,
      body: `${user.name} ${input.status === "aprovado" ? "aprovou a proposta." : "solicitou ajuste na proposta."}`,
    });
  } else if (existing.client_user_id) {
    await repository.insertNotification({
      userId: Number(existing.client_user_id),
      role: "client",
      requestId,
      title: `Estado atualizado · ${existing.code}`,
      body: `O estado do seu pedido foi atualizado para "${input.status.replace("_", " ")}".`,
    });
  }

  const request = await getRequest(requestId);
  if (!request) throw new Error("O pedido actualizado não foi encontrado.");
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
  if (user.role !== "admin" && !canAccessRequest(row, user)) return { kind: "forbidden" };

  return {
    kind: "allowed",
    filePath: path.basename(String(row.attachment_path)),
    name: String(row.attachment_name || "Ficheiro"),
  };
}

export type { UserRole };

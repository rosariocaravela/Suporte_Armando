import type { ClientSummary } from "../../../shared/types.js";
import * as repository from "./clients.repository.js";

export async function listClients(): Promise<ClientSummary[]> {
  const rows = await repository.findClients();
  return rows.map((row) => ({
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: row.phone ? String(row.phone) : null,
    requestCount: Number(row.request_count),
    latestRequestAt: row.latest_request_at ? new Date(row.latest_request_at).toISOString() : null,
    createdAt: new Date(row.created_at).toISOString(),
  }));
}

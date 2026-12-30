import type { ClientSummary } from "@shared/types";
import { apiFetch } from "../../../api/client";
import { API_ENDPOINTS } from "../../../api/endpoints";

export const clientsService = {
  list: () => apiFetch<{ clients: ClientSummary[] }>(API_ENDPOINTS.clients.collection),
};

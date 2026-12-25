import type { RequestStatus, ServiceRequestItem } from "@shared/types";
import { apiFetch, getRequestAttachment } from "../../../api/client";
import { API_ENDPOINTS } from "../../../api/endpoints";

export const requestsService = {
  list: () => apiFetch<{ requests: ServiceRequestItem[] }>(API_ENDPOINTS.requests.collection),
  create: (formData: FormData) =>
    apiFetch<{ request: ServiceRequestItem }>(API_ENDPOINTS.requests.collection, {
      method: "POST",
      body: formData,
    }),
  reply: (
    id: number,
    payload: {
      body: string;
      quotedAmount?: number | null;
      quoteNotes?: string | null;
      status?: RequestStatus;
    },
  ) =>
    apiFetch<{ request: ServiceRequestItem }>(API_ENDPOINTS.requests.messages(id), {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateStatus: (id: number, status: RequestStatus, note?: string) =>
    apiFetch<{ request: ServiceRequestItem }>(API_ENDPOINTS.requests.status(id), {
      method: "PATCH",
      body: JSON.stringify({ status, note }),
    }),
  getAttachment: getRequestAttachment,
};

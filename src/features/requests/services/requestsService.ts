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
  updateStatus: (id: number, status: RequestStatus) =>
    apiFetch<{ request: ServiceRequestItem }>(API_ENDPOINTS.requests.status(id), {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  addInternalNote: (id: number, body: string) =>
    apiFetch<{ request: ServiceRequestItem }>(API_ENDPOINTS.requests.notes(id), {
      method: "POST",
      body: JSON.stringify({ body }),
    }),
  getAttachment: getRequestAttachment,
};

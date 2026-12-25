import type { NotificationItem } from "@shared/types";
import { apiFetch } from "../../../api/client";
import { API_ENDPOINTS } from "../../../api/endpoints";

export const notificationsService = {
  list: () =>
    apiFetch<{ notifications: NotificationItem[] }>(API_ENDPOINTS.notifications.collection),
  markRead: (id?: number) =>
    apiFetch<{ ok: boolean }>(API_ENDPOINTS.notifications.read, {
      method: "POST",
      body: JSON.stringify(id ? { id } : {}),
    }),
};

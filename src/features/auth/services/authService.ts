import type { AuthResponse, UserProfile } from "@shared/types";
import { apiFetch } from "../../../api/client";
import { API_ENDPOINTS } from "../../../api/endpoints";

export const authService = {
  login: (email: string, password: string) =>
    apiFetch<AuthResponse>(API_ENDPOINTS.auth.login, {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  syncProfile: () =>
    apiFetch<{ user: UserProfile }>(API_ENDPOINTS.auth.syncProfile, {
      method: "POST",
      body: JSON.stringify({}),
    }),
  me: () => apiFetch<{ user: UserProfile }>(API_ENDPOINTS.auth.me),
  updateProfile: (payload: { name: string; phone?: string | null }) =>
    apiFetch<{ user: UserProfile }>(API_ENDPOINTS.auth.me, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
};

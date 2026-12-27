import type { AuthResponse, UserProfile } from "@shared/types";
import { apiFetch } from "../../../api/client";
import { API_ENDPOINTS } from "../../../api/endpoints";

export const authService = {
  login: (email: string, password: string) =>
    apiFetch<AuthResponse>(API_ENDPOINTS.auth.login, {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (payload: { name: string; email: string; phone?: string; password: string }) =>
    apiFetch<{ verificationRequired: true; message: string }>(API_ENDPOINTS.auth.register, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  resendVerification: (email: string) =>
    apiFetch<{ message: string }>(API_ENDPOINTS.auth.resendVerification, {
      method: "POST",
      body: JSON.stringify({ email }),
    }),
  verifyEmail: (token: string) =>
    apiFetch<{ ok: true; message: string }>(API_ENDPOINTS.auth.verifyEmail, {
      method: "POST",
      body: JSON.stringify({ token }),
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

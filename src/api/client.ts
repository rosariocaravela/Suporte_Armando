import { API_ENDPOINTS } from "./endpoints";
import { authProvider } from "../config/auth";
import { getSupabaseClient } from "../lib/supabase";

const TOKEN_KEY = "st_auth_token";

function responseError(data: unknown, fallback: string): Error {
  if (data && typeof data === "object" && "error" in data && typeof data.error === "string") {
    return new Error(data.error);
  }
  return new Error(fallback);
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setStoredToken(token: string | null): void {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

export async function getAuthAccessToken(): Promise<string | null> {
  if (authProvider === "legacy") return getStoredToken();

  const { data, error } = await getSupabaseClient().auth.getSession();
  if (error) throw error;
  return data.session?.access_token || null;
}

export async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = await getAuthAccessToken();
  const headers = new Headers(options.headers);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(url, { ...options, headers });
  let data: unknown;
  try {
    data = await res.json();
  } catch {
    throw responseError(undefined, "O servidor devolveu uma resposta inválida.");
  }
  if (!res.ok) {
    throw responseError(data, "Ocorreu um erro ao comunicar com o servidor.");
  }
  return data as T;
}

export async function getRequestAttachment(requestId: number): Promise<Blob> {
  const token = await getAuthAccessToken();
  const headers = new Headers();
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const res = await fetch(API_ENDPOINTS.requests.attachment(requestId), { headers });
  if (!res.ok) {
    const data: unknown = await res.json().catch(() => undefined);
    throw responseError(data, "Não foi possível abrir o anexo.");
  }
  return res.blob();
}

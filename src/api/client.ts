import type {
  AuthResponse,
  DemoAppointment,
  DemoFlowerOrder,
  DemoStockProduct,
  NotificationItem,
  PortfolioProject,
  PriceItem,
  RequestStatus,
  ServiceItem,
  ServiceRequestItem,
  UserProfile,
} from "@shared/types";

const TOKEN_KEY = "st_auth_token";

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

async function apiFetch<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);
  if (token) {
    headers.set("Authorization", `Bearer ${token}`);
  }
  if (!(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || "Ocorreu um erro ao comunicar com o servidor.");
  }
  return data as T;
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    apiFetch<AuthResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (payload: { name: string; email: string; phone?: string; password: string }) =>
    apiFetch<AuthResponse>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  me: () => apiFetch<{ user: UserProfile }>("/api/auth/me"),
  updateMe: (payload: { name: string; phone?: string | null }) =>
    apiFetch<{ user: UserProfile }>("/api/auth/me", {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),

  // Catalog
  getServices: () => apiFetch<{ services: ServiceItem[] }>("/api/catalog/services"),
  getProjects: () => apiFetch<{ projects: PortfolioProject[] }>("/api/catalog/projects"),
  getPrices: (all = false) =>
    apiFetch<{ prices: PriceItem[] }>(`/api/catalog/prices${all ? "?all=1" : ""}`),
  updatePrice: (
    id: number,
    payload: { valueEur: number | null; qualifier?: PriceItem["qualifier"]; showPublic?: boolean; unit?: string },
  ) =>
    apiFetch<{ price: PriceItem }>(`/api/catalog/prices/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  createPrice: (payload: {
    name: string;
    area: PriceItem["area"];
    publicGroup: string;
    valueEur: number | null;
    qualifier: PriceItem["qualifier"];
    unit: string;
    showPublic: boolean;
  }) =>
    apiFetch<{ price: PriceItem }>("/api/catalog/prices", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Service Requests
  getRequests: () => apiFetch<{ requests: ServiceRequestItem[] }>("/api/requests"),
  createRequest: (formData: FormData) =>
    apiFetch<{ request: ServiceRequestItem }>("/api/requests", {
      method: "POST",
      body: formData,
    }),
  replyRequest: (
    id: number,
    payload: { body: string; quotedAmount?: number | null; quoteNotes?: string | null; status?: RequestStatus },
  ) =>
    apiFetch<{ request: ServiceRequestItem }>(`/api/requests/${id}/messages`, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateRequestStatus: (id: number, status: RequestStatus, note?: string) =>
    apiFetch<{ request: ServiceRequestItem }>(`/api/requests/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status, note }),
    }),

  // Notifications
  getNotifications: () => apiFetch<{ notifications: NotificationItem[] }>("/api/notifications"),
  markNotificationsRead: (id?: number) =>
    apiFetch<{ ok: boolean }>("/api/notifications/read", {
      method: "POST",
      body: JSON.stringify(id ? { id } : {}),
    }),

  // MySQL-backed Interactive Portfolio Demos
  getDemoState: () =>
    apiFetch<{
      stock: DemoStockProduct[];
      appointments: DemoAppointment[];
      orders: DemoFlowerOrder[];
    }>("/api/demo/state"),
  checkoutDemoStock: (items: { code: string; quantity: number }[]) =>
    apiFetch<{ stock: DemoStockProduct[] }>("/api/demo/stock/checkout", {
      method: "POST",
      body: JSON.stringify({ items }),
    }),
  createDemoAppointment: (payload: { dayNum: number; timeSlot: string; title: string; clientName?: string }) =>
    apiFetch<{ appointments: DemoAppointment[] }>("/api/demo/appointments", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  advanceDemoOrder: (id: string) =>
    apiFetch<{ orders: DemoFlowerOrder[] }>(`/api/demo/orders/${id}`, {
      method: "PATCH",
    }),
  resetDemoState: () =>
    apiFetch<{ ok: boolean }>("/api/demo/reset", {
      method: "POST",
    }),
};

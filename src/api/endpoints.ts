export const API_ENDPOINTS = {
  auth: {
    login: "/api/auth/login",
    syncProfile: "/api/auth/profile/sync",
    me: "/api/auth/me",
  },
  catalog: {
    services: "/api/catalog/services",
    projects: "/api/catalog/projects",
    prices: "/api/catalog/prices",
    internalPrices: "/api/catalog/prices/internal",
    price: (id: number) => `/api/catalog/prices/${id}`,
  },
  requests: {
    collection: "/api/requests",
    notes: (id: number) => `/api/requests/${id}/notes`,
    status: (id: number) => `/api/requests/${id}/status`,
    attachment: (id: number) => `/api/requests/${id}/attachment`,
  },
  notifications: {
    collection: "/api/notifications",
    read: "/api/notifications/read",
  },
  clients: {
    collection: "/api/clients",
  },
  demos: {
    state: "/api/demo/state",
    checkout: "/api/demo/stock/checkout",
    appointments: "/api/demo/appointments",
    order: (id: string) => `/api/demo/orders/${encodeURIComponent(id)}`,
    reset: "/api/demo/reset",
  },
} as const;

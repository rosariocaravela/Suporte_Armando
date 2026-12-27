export const API_ENDPOINTS = {
  auth: {
    login: "/api/auth/login",
    register: "/api/auth/register",
    resendVerification: "/api/auth/resend-verification",
    verifyEmail: "/api/auth/verify-email",
    syncProfile: "/api/auth/profile/sync",
    me: "/api/auth/me",
  },
  catalog: {
    services: "/api/catalog/services",
    projects: "/api/catalog/projects",
    prices: "/api/catalog/prices",
    price: (id: number) => `/api/catalog/prices/${id}`,
  },
  requests: {
    collection: "/api/requests",
    messages: (id: number) => `/api/requests/${id}/messages`,
    status: (id: number) => `/api/requests/${id}/status`,
    attachment: (id: number) => `/api/requests/${id}/attachment`,
  },
  notifications: {
    collection: "/api/notifications",
    read: "/api/notifications/read",
  },
  demos: {
    state: "/api/demo/state",
    checkout: "/api/demo/stock/checkout",
    appointments: "/api/demo/appointments",
    order: (id: string) => `/api/demo/orders/${encodeURIComponent(id)}`,
    reset: "/api/demo/reset",
  },
} as const;

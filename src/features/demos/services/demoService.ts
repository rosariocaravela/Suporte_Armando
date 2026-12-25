import type { DemoAppointment, DemoFlowerOrder, DemoStockProduct } from "@shared/types";
import { apiFetch } from "../../../api/client";
import { API_ENDPOINTS } from "../../../api/endpoints";

export const demoService = {
  getState: () =>
    apiFetch<{
      stock: DemoStockProduct[];
      appointments: DemoAppointment[];
      orders: DemoFlowerOrder[];
    }>(API_ENDPOINTS.demos.state),
  checkoutStock: (items: { code: string; quantity: number }[]) =>
    apiFetch<{ stock: DemoStockProduct[] }>(API_ENDPOINTS.demos.checkout, {
      method: "POST",
      body: JSON.stringify({ items }),
    }),
  createAppointment: (payload: {
    dayNum: number;
    timeSlot: string;
    title: string;
    clientName?: string;
  }) =>
    apiFetch<{ appointments: DemoAppointment[] }>(API_ENDPOINTS.demos.appointments, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  advanceOrder: (id: string) =>
    apiFetch<{ orders: DemoFlowerOrder[] }>(API_ENDPOINTS.demos.order(id), {
      method: "PATCH",
    }),
  reset: () =>
    apiFetch<{ ok: boolean }>(API_ENDPOINTS.demos.reset, {
      method: "POST",
    }),
};

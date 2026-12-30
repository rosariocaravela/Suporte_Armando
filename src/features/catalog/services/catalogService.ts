import type { PortfolioProject, PriceItem, ServiceItem } from "@shared/types";
import { apiFetch } from "../../../api/client";
import { API_ENDPOINTS } from "../../../api/endpoints";

export const catalogService = {
  getServices: () => apiFetch<{ services: ServiceItem[] }>(API_ENDPOINTS.catalog.services),
  getProjects: () => apiFetch<{ projects: PortfolioProject[] }>(API_ENDPOINTS.catalog.projects),
  getPrices: (includeInternal = false) =>
    apiFetch<{ prices: PriceItem[] }>(
      includeInternal ? API_ENDPOINTS.catalog.internalPrices : API_ENDPOINTS.catalog.prices,
    ),
  updatePrice: (
    id: number,
    payload: {
      valueEur: number | null;
      qualifier?: PriceItem["qualifier"];
      showPublic?: boolean;
      unit?: string;
    },
  ) =>
    apiFetch<{ price: PriceItem }>(API_ENDPOINTS.catalog.price(id), {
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
    apiFetch<{ price: PriceItem }>(API_ENDPOINTS.catalog.prices, {
      method: "POST",
      body: JSON.stringify(payload),
    }),
};

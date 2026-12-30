import type { RequestStatus, ServiceCategory } from "@shared/types";

export const formatMoney = (n: number) =>
  new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(n);

export const formatBudget = (amount: number) =>
  `${new Intl.NumberFormat("pt-MZ", { maximumFractionDigits: 2 }).format(amount)} MT`;

export const formatDate = (iso: string) => {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat("pt-PT", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
};

export const categoryLabel = (category: ServiceCategory | string) =>
  category === "digital"
    ? "Desenvolvimento de software"
    : category === "dados"
      ? "Dados e inteligência"
      : "Manutenção e suporte";

export const categoryShortLabel = (category: ServiceCategory | string) =>
  category === "digital" ? "DESENVOLVIMENTO" : category === "dados" ? "DADOS" : "ASSISTÊNCIA";

export const STATUS_META: Record<
  RequestStatus,
  { label: string; tone: "neutral" | "info" | "amber" | "green" | "danger"; step: number }
> = {
  pendente: { label: "Pendente", tone: "info", step: 1 },
  em_analise: { label: "Em análise", tone: "amber", step: 2 },
  em_atendimento: { label: "Em atendimento", tone: "info", step: 3 },
  aguardando_cliente: { label: "Aguardando cliente", tone: "amber", step: 4 },
  concluido: { label: "Concluído", tone: "green", step: 5 },
  cancelado: { label: "Cancelado", tone: "danger", step: 0 },
};

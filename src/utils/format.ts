import type { RequestStatus, ServiceCategory } from "@shared/types";

export const formatMoney = (n: number) =>
  new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" }).format(n);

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
  category === "digital"
    ? "DESENVOLVIMENTO"
    : category === "dados"
      ? "DADOS"
      : "ASSISTÊNCIA";

export const STATUS_META: Record<
  RequestStatus,
  { label: string; tone: "neutral" | "info" | "amber" | "green" | "danger"; step: number }
> = {
  novo: { label: "Novo pedido", tone: "info", step: 1 },
  em_analise: { label: "Em análise", tone: "amber", step: 2 },
  proposta_enviada: { label: "Proposta disponível", tone: "green", step: 3 },
  aprovado: { label: "Proposta aprovada", tone: "green", step: 4 },
  em_execucao: { label: "Em execução", tone: "info", step: 5 },
  concluido: { label: "Concluído", tone: "green", step: 6 },
  recusado: { label: "Arquivado", tone: "danger", step: 0 },
};

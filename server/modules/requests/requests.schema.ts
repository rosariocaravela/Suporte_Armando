import { z } from "zod";
import { REQUEST_STATUSES, SERVICE_CATEGORIES } from "../../../shared/constants/domain.js";

export const createRequestSchema = z.object({
  name: z.string().trim().min(2, "Introduza o seu nome.").max(120),
  email: z.string().trim().email("Introduza um email válido.").max(200),
  phone: z.string().trim().max(32).optional().nullable(),
  serviceId: z.string().trim().max(64).optional().nullable(),
  serviceName: z.string().trim().min(2).max(160),
  category: z.enum(SERVICE_CATEGORIES).default("digital"),
  isContactOnly: z.union([z.boolean(), z.string()]).optional(),
  message: z.string().trim().min(10, "Descreva o pedido com pelo menos 10 caracteres.").max(5000),
  estimatedBudget: z.coerce.number().nonnegative().max(10_000_000).optional().nullable(),
  budgetCurrency: z.literal("MZN").default("MZN"),
});

export const statusSchema = z.object({
  status: z.enum(REQUEST_STATUSES),
});

export const internalNoteSchema = z.object({
  body: z.string().trim().min(1, "Escreva uma nota interna.").max(3000),
});

export type CreateRequestInput = z.infer<typeof createRequestSchema>;
export type StatusInput = z.infer<typeof statusSchema>;
export type InternalNoteInput = z.infer<typeof internalNoteSchema>;

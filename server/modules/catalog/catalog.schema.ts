import { z } from "zod";

export const updatePriceSchema = z.object({
  valueEur: z.number().min(0).max(100000).nullable(),
  qualifier: z.enum(["desde", "sob orçamento", "fixo"]).optional(),
  showPublic: z.boolean().optional(),
  unit: z.string().trim().min(1).max(60).optional(),
});

export const createPriceSchema = z.object({
  name: z.string().trim().min(2).max(160),
  area: z.enum(["Assistência", "Desenvolvimento", "Dados"]),
  publicGroup: z.string().trim().min(2).max(100),
  valueEur: z.number().min(0).max(100000).nullable(),
  qualifier: z.enum(["desde", "sob orçamento", "fixo"]),
  unit: z.string().trim().min(1).max(60),
  showPublic: z.boolean(),
});

export type CreatePriceInput = z.infer<typeof createPriceSchema>;
export type UpdatePriceInput = z.infer<typeof updatePriceSchema>;

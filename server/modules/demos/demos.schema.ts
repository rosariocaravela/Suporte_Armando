import { z } from "zod";

export const saleSchema = z.object({
  items: z.array(
    z.object({
      code: z.string(),
      quantity: z.number().int().positive(),
    }),
  ),
});

export const appointmentSchema = z.object({
  dayNum: z.number().int().min(12).max(16),
  timeSlot: z.string().regex(/^\d{2}:\d{2}$/),
  title: z.string().trim().min(2).max(120),
  clientName: z.string().trim().max(120).optional(),
});

export type SaleInput = z.infer<typeof saleSchema>;
export type AppointmentInput = z.infer<typeof appointmentSchema>;

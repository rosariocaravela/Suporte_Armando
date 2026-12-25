import { z } from "zod";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Introduza o seu nome (mín. 2 caracteres).").max(120),
  email: z.string().trim().email("Introduza um email válido.").max(200),
  phone: z.string().trim().max(32).optional().nullable(),
  password: z.string().min(6, "A palavra-passe deve ter pelo menos 6 caracteres.").max(100),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Introduza um email válido."),
  password: z.string().min(1, "Introduza a palavra-passe."),
});

export const resendVerificationSchema = z.object({
  email: z.string().trim().email("Introduza um email válido.").max(200),
});

export const verifyEmailSchema = z.object({
  token: z.string().length(64),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;

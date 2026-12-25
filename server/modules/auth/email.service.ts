import nodemailer from "nodemailer";
import { env } from "../../config/env.js";
import { HttpError } from "../../utils/httpError.js";

export async function sendVerificationEmail(email: string, name: string, token: string): Promise<void> {
  const verificationUrl = `${env.appBaseUrl.replace(/\/+$/, "")}/#/verificar-email?token=${encodeURIComponent(token)}`;
  if (!env.smtp.host || !env.smtp.from) {
    if (env.nodeEnv === "production") {
      throw new HttpError(503, "O serviço de confirmação por email não está configurado.");
    }
    console.info(`[Auth] Link de confirmação para ${email}: ${verificationUrl}`);
    return;
  }

  const transport = nodemailer.createTransport({
    host: env.smtp.host,
    port: env.smtp.port,
    secure: env.smtp.port === 465,
    auth:
      env.smtp.user && env.smtp.password
        ? { user: env.smtp.user, pass: env.smtp.password }
        : undefined,
  });
  await transport.sendMail({
    from: env.smtp.from,
    to: email,
    subject: "Confirme o seu email — Suporte-Trabalhos",
    text: `Olá ${name},\n\nConfirme o seu endereço de email neste link (válido por 24 horas):\n${verificationUrl}\n`,
  });
}

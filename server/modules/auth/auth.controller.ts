import type { RequestHandler } from "express";
import {
  loginSchema,
  registerSchema,
  resendVerificationSchema,
  verifyEmailSchema,
} from "./auth.schema.js";
import * as service from "./auth.service.js";

export const register: RequestHandler = async (req, res, next) => {
  try {
    const parsed = registerSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Dados inválidos." });
      return;
    }

    const result = await service.register(parsed.data);
    if (result.kind === "conflict") {
      res.status(409).json({ error: "Já existe uma conta registada com este email." });
      return;
    }
    res.status(202).json({
      verificationRequired: true,
      message: "Conta criada. Confirme o email para activar o acesso.",
    });
  } catch (err) {
    next(err);
  }
};

export const login: RequestHandler = async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Credenciais inválidas." });
      return;
    }

    const result = await service.login(parsed.data);
    if (result.kind === "invalid") {
      res.status(401).json({ error: "Email ou palavra-passe incorretos." });
      return;
    }
    if (result.kind === "unverified") {
      res.status(403).json({ error: "Confirme o seu email antes de iniciar sessão." });
      return;
    }
    res.json(result.result);
  } catch (err) {
    next(err);
  }
};

export const resendVerification: RequestHandler = async (req, res, next) => {
  try {
    const parsed = resendVerificationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Email inválido." });
      return;
    }
    await service.resendVerification(parsed.data.email);
    res.json({
      message: "Se a conta existir e ainda não estiver confirmada, enviaremos um novo link.",
    });
  } catch (err) {
    next(err);
  }
};

export const verifyEmail: RequestHandler = async (req, res, next) => {
  try {
    const parsed = verifyEmailSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Link de confirmação inválido ou expirado." });
      return;
    }
    const verified = await service.verifyEmail(parsed.data.token);
    if (!verified) {
      res.status(400).json({ error: "Link de confirmação inválido ou expirado." });
      return;
    }
    res.json({ ok: true, message: "Email confirmado. Já pode iniciar sessão." });
  } catch (err) {
    next(err);
  }
};

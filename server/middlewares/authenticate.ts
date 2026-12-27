import type { NextFunction, Request, Response } from "express";
import type { User } from "@supabase/supabase-js";
import { verifyToken, type AuthPayload } from "../auth/token.js";
import { getMysqlUserIdForSupabaseUser, getVerifiedSupabaseUser } from "../auth/supabase.js";
import { env } from "../config/env.js";
import { findProfileById } from "../modules/users/users.repository.js";

export interface AuthenticatedRequest extends Request {
  user?: AuthPayload;
  supabaseUser?: User;
  supabaseUserId?: string;
}

function extractToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (header && header.startsWith("Bearer ")) {
    return header.slice(7).trim();
  }
  return null;
}

export function optionalAuth(req: AuthenticatedRequest, _res: Response, next: NextFunction): void {
  const token = extractToken(req);
  if (!token) return next();
  resolveAuthenticatedUser(token)
    .then((result) => {
      req.user = result?.payload;
      req.supabaseUserId = result?.supabaseUserId;
      next();
    })
    .catch(next);
}

export async function requireAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: "Autenticação necessária. Inicie sessão para continuar." });
    return;
  }
  try {
    const result = await resolveAuthenticatedUser(token);
    if (!result) {
      res.status(401).json({ error: "Sessão expirada ou inválida. Entre novamente." });
      return;
    }
    req.user = result.payload;
    req.supabaseUserId = result.supabaseUserId;
    next();
  } catch (error) {
    next(error);
  }
}

export async function requireSupabaseIdentity(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  if (env.authProvider !== "supabase") {
    res.status(404).json({ error: "A integração Supabase não está ativa." });
    return;
  }

  const token = extractToken(req);
  if (!token) {
    res.status(401).json({ error: "Autenticação necessária." });
    return;
  }

  try {
    const user = await getVerifiedSupabaseUser(token);
    if (!user) {
      res.status(401).json({ error: "Sessão expirada ou inválida. Entre novamente." });
      return;
    }
    if (!user.email_confirmed_at || !user.email) {
      res.status(403).json({ error: "Confirme o seu endereço de email antes de continuar." });
      return;
    }
    req.supabaseUser = user;
    req.supabaseUserId = user.id;
    next();
  } catch (error) {
    next(error);
  }
}

async function resolveAuthenticatedUser(
  token: string,
): Promise<{ payload: AuthPayload; supabaseUserId?: string } | null> {
  if (env.authProvider === "legacy") {
    try {
      return { payload: verifyToken(token) };
    } catch {
      return null;
    }
  }

  const user = await getVerifiedSupabaseUser(token);
  if (!user || !user.email_confirmed_at) return null;

  const mysqlUserId = await getMysqlUserIdForSupabaseUser(user.id);
  if (!mysqlUserId) return null;

  const profile = await findProfileById(mysqlUserId);
  if (!profile) return null;

  return {
    payload: {
      userId: Number(profile.id),
      email: String(profile.email),
      name: String(profile.name),
      role: profile.role === "admin" ? "admin" : "client",
    },
    supabaseUserId: user.id,
  };
}

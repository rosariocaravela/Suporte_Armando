import type { NextFunction, Response } from "express";
import type { AuthenticatedRequest } from "./authenticate.js";
import { findProfileById } from "../modules/users/users.repository.js";

export async function requireAdmin(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction,
): Promise<void> {
  if (!req.user || req.user.role !== "admin") {
    res.status(403).json({ error: "Acesso reservado ao administrador." });
    return;
  }
  try {
    const profile = await findProfileById(req.user.userId);
    if (!profile || profile.role !== "admin") {
      res.status(403).json({ error: "Acesso reservado ao administrador." });
      return;
    }
    next();
  } catch (error) {
    next(error);
  }
}

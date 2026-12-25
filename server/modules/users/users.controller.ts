import type { RequestHandler } from "express";
import type { AuthenticatedRequest } from "../../middlewares/authenticate.js";
import { updateProfileSchema } from "./users.schema.js";
import * as service from "./users.service.js";

export const getProfile: RequestHandler = async (req, res, next) => {
  try {
    const userId = (req as AuthenticatedRequest).user!.userId;
    const profile = await service.getProfile(userId);
    if (!profile) {
      res.status(404).json({ error: "Utilizador não encontrado." });
      return;
    }
    res.json({ user: profile });
  } catch (err) {
    next(err);
  }
};

export const updateProfile: RequestHandler = async (req, res, next) => {
  try {
    const parsed = updateProfileSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Dados inválidos." });
      return;
    }

    const userId = (req as AuthenticatedRequest).user!.userId;
    const profile = await service.updateProfile(userId, parsed.data);
    if (!profile) {
      res.status(404).json({ error: "Utilizador não encontrado." });
      return;
    }
    res.json({ user: profile });
  } catch (err) {
    next(err);
  }
};

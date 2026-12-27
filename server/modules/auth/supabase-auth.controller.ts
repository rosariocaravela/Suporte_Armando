import type { RequestHandler } from "express";
import type { AuthenticatedRequest } from "../../middlewares/authenticate.js";
import { HttpError } from "../../utils/httpError.js";
import { syncVerifiedSupabaseProfile } from "./supabase-profile.service.js";

export const syncProfile: RequestHandler = async (req, res, next) => {
  try {
    const user = (req as AuthenticatedRequest).supabaseUser;
    if (!user) throw new HttpError(401, "Autenticação necessária.");

    const profile = await syncVerifiedSupabaseProfile(user);
    res.json({ user: profile });
  } catch (error) {
    next(error);
  }
};

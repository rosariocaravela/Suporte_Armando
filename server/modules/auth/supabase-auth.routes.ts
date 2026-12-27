import { Router } from "express";
import { createRateLimiter } from "../../middlewares/rateLimiter.js";
import { requireSupabaseIdentity } from "../../middlewares/authenticate.js";
import * as controller from "./supabase-auth.controller.js";

const router = Router();
const profileSyncRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 30,
});

router.post("/profile/sync", profileSyncRateLimit, requireSupabaseIdentity, controller.syncProfile);

export default router;

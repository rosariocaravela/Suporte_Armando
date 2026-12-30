import { Router } from "express";
import { createRateLimiter } from "../../middlewares/rateLimiter.js";
import * as controller from "./auth.controller.js";

const router = Router();
const authenticationRateLimit = createRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 10 });

router.post("/login", authenticationRateLimit, controller.login);

export default router;

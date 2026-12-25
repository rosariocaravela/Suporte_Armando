import { Router } from "express";
import { createRateLimiter } from "../../middlewares/rateLimiter.js";
import * as controller from "./auth.controller.js";

const router = Router();
const authenticationRateLimit = createRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 10 });
const verificationRateLimit = createRateLimiter({ windowMs: 15 * 60 * 1000, maxRequests: 20 });

router.post("/register", authenticationRateLimit, controller.register);
router.post("/login", authenticationRateLimit, controller.login);
router.post("/resend-verification", authenticationRateLimit, controller.resendVerification);
router.post("/verify-email", verificationRateLimit, controller.verifyEmail);

export default router;

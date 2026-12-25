import { Router } from "express";
import { createRateLimiter } from "../../middlewares/rateLimiter.js";
import * as controller from "./demos.controller.js";

const router = Router();
const demoMutationLimit = createRateLimiter({ windowMs: 60_000, maxRequests: 30 });
const demoResetLimit = createRateLimiter({ windowMs: 15 * 60_000, maxRequests: 3 });

router.get("/state", controller.getState);
router.post("/stock/checkout", demoMutationLimit, controller.checkout);
router.post("/appointments", demoMutationLimit, controller.createAppointment);
router.patch("/orders/:id", demoMutationLimit, controller.advanceOrder);
router.post("/reset", demoResetLimit, controller.reset);

export default router;

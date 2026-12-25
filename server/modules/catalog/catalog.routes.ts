import { Router } from "express";
import { requireAdmin } from "../../middlewares/authorize.js";
import { optionalAuth, requireAuth } from "../../middlewares/authenticate.js";
import * as controller from "./catalog.controller.js";

const router = Router();

router.get("/services", controller.getServices);
router.get("/projects", controller.getProjects);
router.get("/prices", optionalAuth, controller.getPrices);
router.post("/prices", requireAuth, requireAdmin, controller.createPrice);
router.patch("/prices/:id", requireAuth, requireAdmin, controller.updatePrice);

export default router;

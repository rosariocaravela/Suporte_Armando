import { Router } from "express";
import { requireAdmin } from "../../middlewares/authorize.js";
import { requireAuth } from "../../middlewares/authenticate.js";
import * as controller from "./catalog.controller.js";

const router = Router();

router.get("/services", controller.getServices);
router.get("/projects", controller.getProjects);
router.get("/prices", controller.getPrices);
router.get("/prices/internal", requireAuth, requireAdmin, controller.getInternalPrices);
router.post("/prices", requireAuth, requireAdmin, controller.createPrice);
router.patch("/prices/:id", requireAuth, requireAdmin, controller.updatePrice);

export default router;

import { Router } from "express";
import { requireAuth } from "../../middlewares/authenticate.js";
import { requireAdmin } from "../../middlewares/authorize.js";
import * as controller from "./users.controller.js";

const router = Router();

router.get("/me", requireAuth, requireAdmin, controller.getProfile);
router.patch("/me", requireAuth, requireAdmin, controller.updateProfile);

export default router;

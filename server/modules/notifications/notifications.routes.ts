import { Router } from "express";
import { requireAuth } from "../../middlewares/authenticate.js";
import { requireAdmin } from "../../middlewares/authorize.js";
import * as controller from "./notifications.controller.js";

const router = Router();

router.get("/", requireAuth, requireAdmin, controller.getNotifications);
router.post("/read", requireAuth, requireAdmin, controller.markNotificationsRead);

export default router;

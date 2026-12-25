import { Router } from "express";
import { requireAuth } from "../../middlewares/authenticate.js";
import * as controller from "./notifications.controller.js";

const router = Router();

router.get("/", requireAuth, controller.getNotifications);
router.post("/read", requireAuth, controller.markNotificationsRead);

export default router;

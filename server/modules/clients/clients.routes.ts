import { Router } from "express";
import { requireAuth } from "../../middlewares/authenticate.js";
import { requireAdmin } from "../../middlewares/authorize.js";
import * as controller from "./clients.controller.js";

const router = Router();

router.get("/", requireAuth, requireAdmin, controller.getClients);

export default router;

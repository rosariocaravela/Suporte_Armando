import { Router } from "express";
import { requireAuth } from "../../middlewares/authenticate.js";
import * as controller from "./users.controller.js";

const router = Router();

router.get("/me", requireAuth, controller.getProfile);
router.patch("/me", requireAuth, controller.updateProfile);

export default router;

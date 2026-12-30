import { Router, type RequestHandler } from "express";
import fs from "node:fs";
import { randomUUID } from "node:crypto";
import multer from "multer";
import { config } from "../../config/env.js";
import { createRateLimiter } from "../../middlewares/rateLimiter.js";
import { requireAuth } from "../../middlewares/authenticate.js";
import { requireAdmin } from "../../middlewares/authorize.js";
import { HttpError } from "../../utils/httpError.js";
import * as controller from "./requests.controller.js";

const router = Router();
const publicRequestRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 5,
});
const fileExtensions: Record<string, string> = {
  "application/pdf": ".pdf",
  "image/jpeg": ".jpg",
  "image/png": ".png",
};

fs.mkdirSync(config.uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, callback) => callback(null, config.uploadsDir),
  filename: (_req, file, callback) => {
    callback(null, `${randomUUID()}${fileExtensions[file.mimetype] || ".bin"}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, callback) => {
    if (fileExtensions[file.mimetype]) {
      callback(null, true);
    } else {
      callback(new HttpError(400, "Apenas são permitidos ficheiros PDF, JPG ou PNG até 5 MB."));
    }
  },
});

const validateUploadedFile: RequestHandler = async (req, _res, next) => {
  const file = req.file;
  if (!file) {
    next();
    return;
  }

  try {
    const bytes = await fs.promises.readFile(file.path);
    const valid =
      (file.mimetype === "application/pdf" && bytes.subarray(0, 5).equals(Buffer.from("%PDF-"))) ||
      (file.mimetype === "image/jpeg" &&
        bytes.length >= 3 &&
        bytes[0] === 0xff &&
        bytes[1] === 0xd8 &&
        bytes[2] === 0xff) ||
      (file.mimetype === "image/png" &&
        bytes.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])));

    if (!valid) {
      await fs.promises.unlink(file.path);
      next(
        new HttpError(400, "O conteúdo do anexo não corresponde ao tipo de ficheiro permitido."),
      );
      return;
    }
    next();
  } catch (err) {
    next(err);
  }
};

router.get("/", requireAuth, requireAdmin, controller.getRequests);
router.post(
  "/",
  publicRequestRateLimit,
  upload.single("attachment"),
  validateUploadedFile,
  controller.createRequest,
);
router.get("/:id/attachment", requireAuth, requireAdmin, controller.getAttachment);
router.post("/:id/notes", requireAuth, requireAdmin, controller.createInternalNote);
router.patch("/:id/status", requireAuth, requireAdmin, controller.updateRequestStatus);

export default router;

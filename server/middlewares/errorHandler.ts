import type { ErrorRequestHandler } from "express";
import multer from "multer";
import { HttpError } from "../utils/httpError.js";

export const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  const statusCode =
    err instanceof HttpError
      ? err.statusCode
      : err instanceof multer.MulterError || (err instanceof SyntaxError && "status" in err)
        ? 400
        : 500;

  if (statusCode >= 500) {
    console.error("[API Error]", err);
  }

  res.status(statusCode).json({
    error: statusCode < 500 && err instanceof Error ? err.message : "Erro interno no servidor.",
  });
};

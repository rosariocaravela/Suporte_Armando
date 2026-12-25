import type { RequestHandler } from "express";
import { config } from "../../config/env.js";
import type { AuthenticatedRequest } from "../../middlewares/authenticate.js";
import * as service from "./requests.service.js";
import { createRequestSchema, replySchema, statusSchema } from "./requests.schema.js";

export const getRequests: RequestHandler = async (req, res, next) => {
  try {
    const user = (req as AuthenticatedRequest).user!;
    res.json({ requests: await service.listRequests(user) });
  } catch (err) {
    next(err);
  }
};

export const createRequest: RequestHandler = async (req, res, next) => {
  try {
    const parsed = createRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res
        .status(400)
        .json({ error: parsed.error.issues[0]?.message || "Dados do pedido inválidos." });
      return;
    }

    const user = (req as AuthenticatedRequest).user;
    const attachment = req.file
      ? { name: req.file.originalname, path: req.file.filename }
      : undefined;
    const request = await service.createRequest(parsed.data, user, attachment);
    res.status(201).json({ request });
  } catch (err) {
    next(err);
  }
};

export const replyToRequest: RequestHandler = async (req, res, next) => {
  try {
    const requestId = Number(req.params.id);
    if (!Number.isInteger(requestId) || requestId <= 0) {
      res.status(400).json({ error: "Pedido inválido." });
      return;
    }

    const parsed = replySchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Mensagem inválida." });
      return;
    }

    const result = await service.replyToRequest(
      requestId,
      parsed.data,
      (req as AuthenticatedRequest).user!,
    );
    if (result.kind === "not-found") {
      res.status(404).json({ error: "Pedido não encontrado." });
      return;
    }
    if (result.kind === "forbidden") {
      res.status(403).json({ error: "Sem permissão para aceder a este pedido." });
      return;
    }
    res.json({ request: result.request });
  } catch (err) {
    next(err);
  }
};

export const updateRequestStatus: RequestHandler = async (req, res, next) => {
  try {
    const requestId = Number(req.params.id);
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Estado inválido." });
      return;
    }

    const result = await service.updateRequestStatus(
      requestId,
      parsed.data,
      (req as AuthenticatedRequest).user!,
    );
    if (result.kind === "not-found") {
      res.status(404).json({ error: "Pedido não encontrado." });
      return;
    }
    if (result.kind === "forbidden") {
      res.status(403).json({ error: "O cliente só pode aprovar ou pedir revisão da proposta." });
      return;
    }
    res.json({ request: result.request });
  } catch (err) {
    next(err);
  }
};

export const getAttachment: RequestHandler = async (req, res, next) => {
  try {
    const requestId = Number(req.params.id);
    if (!Number.isInteger(requestId) || requestId <= 0) {
      res.status(400).json({ error: "Pedido inválido." });
      return;
    }
    const result = await service.getAttachmentAccess(
      requestId,
      (req as AuthenticatedRequest).user!,
    );
    if (result.kind === "not-found") {
      res.status(404).json({ error: "Anexo não encontrado." });
      return;
    }
    if (result.kind === "forbidden") {
      res.status(403).json({ error: "Sem permissão para aceder a este anexo." });
      return;
    }
    res.sendFile(result.filePath, { root: config.uploadsDir }, (err) => {
      if (err) next(err);
    });
  } catch (err) {
    next(err);
  }
};

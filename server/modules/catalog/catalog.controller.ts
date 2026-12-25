import type { RequestHandler } from "express";
import type { AuthenticatedRequest } from "../../middlewares/authenticate.js";
import { createPriceSchema, updatePriceSchema } from "./catalog.schema.js";
import * as service from "./catalog.service.js";

export const getServices: RequestHandler = async (_req, res, next) => {
  try {
    res.json({ services: await service.getServices() });
  } catch (err) {
    next(err);
  }
};

export const getProjects: RequestHandler = async (_req, res, next) => {
  try {
    res.json({ projects: await service.getProjects() });
  } catch (err) {
    next(err);
  }
};

export const getPrices: RequestHandler = async (req, res, next) => {
  try {
    const includeInternal = req.query.all === "1";
    const user = (req as AuthenticatedRequest).user;
    if (includeInternal && user?.role !== "admin") {
      res.status(403).json({ error: "Acesso reservado ao administrador." });
      return;
    }
    res.json({ prices: await service.getPrices(includeInternal) });
  } catch (err) {
    next(err);
  }
};

export const createPrice: RequestHandler = async (req, res, next) => {
  try {
    const parsed = createPriceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Dados inválidos." });
      return;
    }
    res.status(201).json({ price: await service.createPrice(parsed.data) });
  } catch (err) {
    next(err);
  }
};

export const updatePrice: RequestHandler = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
      res.status(400).json({ error: "ID de preço inválido." });
      return;
    }

    const parsed = updatePriceSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Dados inválidos." });
      return;
    }

    const price = await service.editPrice(id, parsed.data);
    if (!price) {
      res.status(404).json({ error: "Item de preço não encontrado." });
      return;
    }
    res.json({ price });
  } catch (err) {
    next(err);
  }
};

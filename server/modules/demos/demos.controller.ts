import type { RequestHandler } from "express";
import { appointmentSchema, saleSchema } from "./demos.schema.js";
import * as service from "./demos.service.js";

export const getState: RequestHandler = async (_req, res, next) => {
  try {
    res.json(await service.getState());
  } catch (err) {
    next(err);
  }
};

export const checkout: RequestHandler = async (req, res, next) => {
  try {
    const parsed = saleSchema.safeParse(req.body);
    if (!parsed.success || parsed.data.items.length === 0) {
      res.status(400).json({ error: "Selecione pelo menos um artigo." });
      return;
    }
    res.json({ stock: await service.checkout(parsed.data) });
  } catch (err) {
    next(err);
  }
};

export const createAppointment: RequestHandler = async (req, res, next) => {
  try {
    const parsed = appointmentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Dados do compromisso inválidos." });
      return;
    }

    const result = await service.createAppointment(parsed.data);
    if (result.kind === "conflict") {
      res.status(409).json({ error: "Este horário já está ocupado. Escolha outro horário." });
      return;
    }
    res.status(201).json({ appointments: result.appointments });
  } catch (err) {
    next(err);
  }
};

export const advanceOrder: RequestHandler = async (req, res, next) => {
  try {
    const id = req.params.id;
    if (typeof id !== "string") {
      res.status(400).json({ error: "ID de encomenda inválido." });
      return;
    }
    const result = await service.advanceOrder(id);
    if (result.kind === "not-found") {
      res.status(404).json({ error: "Encomenda não encontrada." });
      return;
    }
    res.json({ orders: result.orders });
  } catch (err) {
    next(err);
  }
};

export const reset: RequestHandler = async (_req, res, next) => {
  try {
    await service.reset();
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

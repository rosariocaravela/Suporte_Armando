import type { RequestHandler } from "express";
import * as service from "./clients.service.js";

export const getClients: RequestHandler = async (_req, res, next) => {
  try {
    res.json({ clients: await service.listClients() });
  } catch (error) {
    next(error);
  }
};

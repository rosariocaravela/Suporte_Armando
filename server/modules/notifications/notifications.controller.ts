import type { RequestHandler } from "express";
import type { AuthenticatedRequest } from "../../middlewares/authenticate.js";
import * as service from "./notifications.service.js";

export const getNotifications: RequestHandler = async (req, res, next) => {
  try {
    const { userId, role } = (req as AuthenticatedRequest).user!;
    res.json({ notifications: await service.list(userId, role) });
  } catch (err) {
    next(err);
  }
};

export const markNotificationsRead: RequestHandler = async (req, res, next) => {
  try {
    const { userId, role } = (req as AuthenticatedRequest).user!;
    const id = req.body?.id ? Number(req.body.id) : null;
    await service.markAsRead(userId, role, id);
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};

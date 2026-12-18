import { Router } from "express";
import type { RowDataPacket } from "mysql2";
import { pool } from "../db.js";
import { requireAuth, type AuthenticatedRequest } from "../auth.js";
import type { NotificationItem } from "../../shared/types.js";

const router = Router();

router.get("/", requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const user = req.user!;
    const [rows] =
      user.role === "admin"
        ? await pool.query<RowDataPacket[]>(
            "SELECT * FROM notifications WHERE audience_role = 'admin' ORDER BY created_at DESC, id DESC LIMIT 40",
          )
        : await pool.query<RowDataPacket[]>(
            "SELECT * FROM notifications WHERE audience_role = 'client' AND user_id = ? ORDER BY created_at DESC, id DESC LIMIT 40",
            [user.userId],
          );

    const notifications: NotificationItem[] = rows.map((r) => ({
      id: Number(r.id),
      audienceRole: r.audience_role,
      requestId: r.request_id !== null ? Number(r.request_id) : null,
      title: String(r.title),
      body: String(r.body),
      isRead: Boolean(r.is_read),
      createdAt: new Date(r.created_at).toISOString(),
    }));

    res.json({ notifications });
  } catch (err) {
    next(err);
  }
});

router.post("/read", requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const user = req.user!;
    const id = req.body?.id ? Number(req.body.id) : null;

    if (user.role === "admin") {
      if (id) {
        await pool.query("UPDATE notifications SET is_read = 1 WHERE id = ? AND audience_role = 'admin'", [id]);
      } else {
        await pool.query("UPDATE notifications SET is_read = 1 WHERE audience_role = 'admin'");
      }
    } else {
      if (id) {
        await pool.query(
          "UPDATE notifications SET is_read = 1 WHERE id = ? AND audience_role = 'client' AND user_id = ?",
          [id, user.userId],
        );
      } else {
        await pool.query(
          "UPDATE notifications SET is_read = 1 WHERE audience_role = 'client' AND user_id = ?",
          [user.userId],
        );
      }
    }

    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;

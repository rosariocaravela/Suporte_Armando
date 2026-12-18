import { Router } from "express";
import fs from "node:fs";
import path from "node:path";
import multer from "multer";
import type { RowDataPacket } from "mysql2";
import { z } from "zod";
import { config } from "../config.js";
import { pool } from "../db.js";
import { optionalAuth, requireAuth, type AuthenticatedRequest } from "../auth.js";
import type { RequestMessage, RequestStatus, ServiceCategory, ServiceRequestItem } from "../../shared/types.js";

const router = Router();

fs.mkdirSync(config.uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, config.uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeBase = path
      .basename(file.originalname, ext)
      .replace(/[^a-zA-Z0-9_-]/g, "_")
      .slice(0, 40);
    cb(null, `${Date.now()}-${safeBase}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ["application/pdf", "image/jpeg", "image/png"];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Apenas são permitidos ficheiros PDF, JPG ou PNG até 5 MB."));
    }
  },
});

async function loadRequestsWithMessages(whereClause: string, params: unknown[]): Promise<ServiceRequestItem[]> {
  const [reqRows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM service_requests ${whereClause} ORDER BY updated_at DESC, id DESC`,
    params,
  );
  if (reqRows.length === 0) return [];

  const ids = reqRows.map((r) => Number(r.id));
  const [msgRows] = await pool.query<RowDataPacket[]>(
    `SELECT * FROM request_messages WHERE request_id IN (${ids.map(() => "?").join(",")}) ORDER BY created_at ASC, id ASC`,
    ids,
  );

  const messagesByRequest = new Map<number, RequestMessage[]>();
  for (const m of msgRows) {
    const reqId = Number(m.request_id);
    const list = messagesByRequest.get(reqId) ?? [];
    list.push({
      id: Number(m.id),
      requestId: reqId,
      senderRole: m.sender_role === "admin" ? "admin" : "client",
      senderName: String(m.sender_name),
      body: String(m.body),
      quotedAmountSnapshot: m.quoted_amount_snapshot !== null ? Number(m.quoted_amount_snapshot) : null,
      createdAt: new Date(m.created_at).toISOString(),
    });
    messagesByRequest.set(reqId, list);
  }

  return reqRows.map((r) => ({
    id: Number(r.id),
    code: String(r.code),
    clientUserId: r.client_user_id !== null ? Number(r.client_user_id) : null,
    clientName: String(r.client_name),
    clientEmail: String(r.client_email),
    clientPhone: r.client_phone ? String(r.client_phone) : null,
    serviceId: r.service_id ? String(r.service_id) : null,
    serviceName: String(r.service_name),
    category: r.category as ServiceCategory,
    isContactOnly: Boolean(r.is_contact_only),
    status: r.status as RequestStatus,
    quotedAmount: r.quoted_amount !== null ? Number(r.quoted_amount) : null,
    quoteNotes: r.quote_notes ? String(r.quote_notes) : null,
    attachmentName: r.attachment_name ? String(r.attachment_name) : null,
    attachmentUrl: r.attachment_path ? `/uploads/${path.basename(String(r.attachment_path))}` : null,
    createdAt: new Date(r.created_at).toISOString(),
    updatedAt: new Date(r.updated_at).toISOString(),
    messages: messagesByRequest.get(Number(r.id)) ?? [],
  }));
}

router.get("/", requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const user = req.user!;
    const items =
      user.role === "admin"
        ? await loadRequestsWithMessages("", [])
        : await loadRequestsWithMessages("WHERE client_user_id = ? OR client_email = ?", [
            user.userId,
            user.email.toLowerCase(),
          ]);

    res.json({ requests: items });
  } catch (err) {
    next(err);
  }
});

const createRequestSchema = z.object({
  name: z.string().trim().min(2, "Introduza o seu nome.").max(120),
  email: z.string().trim().email("Introduza um email válido.").max(200),
  phone: z.string().trim().max(32).optional().nullable(),
  serviceId: z.string().trim().max(64).optional().nullable(),
  serviceName: z.string().trim().min(2).max(160),
  category: z.enum(["digital", "assistencia", "dados"]).default("digital"),
  isContactOnly: z.union([z.boolean(), z.string()]).optional(),
  message: z.string().trim().min(10, "Descreva o pedido com pelo menos 10 caracteres.").max(5000),
});

router.post("/", optionalAuth, upload.single("attachment"), async (req: AuthenticatedRequest, res, next) => {
  try {
    const parsed = createRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || "Dados do pedido inválidos." });
      return;
    }

    const d = parsed.data;
    const clientEmail = d.email.toLowerCase();
    const isContactOnly = d.isContactOnly === true || d.isContactOnly === "true" || d.isContactOnly === "1";

    // Match logged-in user or existing user by email
    let clientUserId: number | null = req.user?.role === "client" ? req.user.userId : null;
    if (!clientUserId) {
      const [userRows] = await pool.query<RowDataPacket[]>(
        "SELECT id FROM users WHERE email = ? LIMIT 1",
        [clientEmail],
      );
      if (userRows.length > 0) {
        clientUserId = Number(userRows[0].id);
      }
    }

    const [maxRow] = await pool.query<RowDataPacket[]>("SELECT COALESCE(MAX(id), 1000) AS maxId FROM service_requests");
    const nextCode = `ST-${Number(maxRow[0].maxId) + 1001}`;

    const attachmentName = req.file ? req.file.originalname : null;
    const attachmentPath = req.file ? req.file.filename : null;

    const [insertRes] = await pool.query<any>(
      `INSERT INTO service_requests
       (code, client_user_id, client_name, client_email, client_phone, service_id, service_name, category, is_contact_only, status, attachment_name, attachment_path)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'novo', ?, ?)`,
      [
        nextCode,
        clientUserId,
        d.name,
        clientEmail,
        d.phone || null,
        d.serviceId || null,
        d.serviceName,
        d.category,
        isContactOnly ? 1 : 0,
        attachmentName,
        attachmentPath,
      ],
    );

    const requestId = Number(insertRes.insertId);
    const finalCode = `ST-${1000 + requestId}`;
    await pool.query("UPDATE service_requests SET code = ? WHERE id = ?", [finalCode, requestId]);

    await pool.query(
      `INSERT INTO request_messages (request_id, sender_user_id, sender_role, sender_name, body)
       VALUES (?, ?, 'client', ?, ?)`,
      [requestId, clientUserId, d.name, d.message],
    );

    await pool.query(
      `INSERT INTO notifications (audience_role, request_id, title, body)
       VALUES ('admin', ?, ?, ?)`,
      [requestId, `Novo pedido ${finalCode}`, `${d.name} solicitou: ${d.serviceName}`],
    );

    if (clientUserId) {
      await pool.query(
        `INSERT INTO notifications (user_id, audience_role, request_id, title, body)
         VALUES (?, 'client', ?, ?, ?)`,
        [
          clientUserId,
          requestId,
          `Pedido ${finalCode} registado`,
          "Recebemos o seu pedido. A equipa irá analisar e enviar uma resposta em breve.",
        ],
      );
    }

    const [created] = await loadRequestsWithMessages("WHERE id = ?", [requestId]);
    res.status(201).json({ request: created });
  } catch (err) {
    next(err);
  }
});

const replySchema = z.object({
  body: z.string().trim().min(1, "Escreva uma mensagem.").max(3000),
  quotedAmount: z.number().positive().max(100000).optional().nullable(),
  quoteNotes: z.string().trim().max(1000).optional().nullable(),
  status: z
    .enum(["novo", "em_analise", "proposta_enviada", "aprovado", "em_execucao", "concluido", "recusado"])
    .optional(),
});

router.post("/:id/messages", requireAuth, async (req: AuthenticatedRequest, res, next) => {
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

    const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM service_requests WHERE id = ?", [
      requestId,
    ]);
    if (rows.length === 0) {
      res.status(404).json({ error: "Pedido não encontrado." });
      return;
    }

    const existing = rows[0];
    const user = req.user!;
    const isOwner =
      Number(existing.client_user_id) === user.userId ||
      String(existing.client_email).toLowerCase() === user.email.toLowerCase();

    if (user.role !== "admin" && !isOwner) {
      res.status(403).json({ error: "Sem permissão para aceder a este pedido." });
      return;
    }

    const { body, quotedAmount, quoteNotes, status } = parsed.data;
    const isAdmin = user.role === "admin";
    const quoteToSave = isAdmin && quotedAmount !== undefined ? quotedAmount : null;

    await pool.query(
      `INSERT INTO request_messages (request_id, sender_user_id, sender_role, sender_name, body, quoted_amount_snapshot)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        requestId,
        user.userId,
        user.role,
        isAdmin ? "Equipa Suporte-Trabalhos" : user.name,
        body,
        quoteToSave,
      ],
    );

    if (isAdmin) {
      const nextStatus =
        status ?? (quoteToSave !== null ? "proposta_enviada" : existing.status === "novo" ? "em_analise" : existing.status);
      const nextAmount = quoteToSave !== null ? quoteToSave : existing.quoted_amount;
      const nextNotes = quoteNotes !== undefined ? quoteNotes : existing.quote_notes;

      await pool.query(
        "UPDATE service_requests SET status = ?, quoted_amount = ?, quote_notes = ? WHERE id = ?",
        [nextStatus, nextAmount, nextNotes, requestId],
      );

      if (existing.client_user_id) {
        await pool.query(
          `INSERT INTO notifications (user_id, audience_role, request_id, title, body)
           VALUES (?, 'client', ?, ?, ?)`,
          [
            existing.client_user_id,
            requestId,
            quoteToSave !== null
              ? `Proposta disponível · ${existing.code}`
              : `Nova resposta · ${existing.code}`,
            quoteToSave !== null
              ? "A sua proposta foi disponibilizada. Consulte o valor e responda na sua área."
              : "A equipa Suporte-Trabalhos respondeu ao seu pedido.",
          ],
        );
      }
    } else {
      await pool.query("UPDATE service_requests SET updated_at = CURRENT_TIMESTAMP WHERE id = ?", [
        requestId,
      ]);
      await pool.query(
        `INSERT INTO notifications (audience_role, request_id, title, body)
         VALUES ('admin', ?, ?, ?)`,
        [requestId, `Nova mensagem do cliente · ${existing.code}`, `${user.name}: ${body.slice(0, 120)}`],
      );
    }

    const [updated] = await loadRequestsWithMessages("WHERE id = ?", [requestId]);
    res.json({ request: updated });
  } catch (err) {
    next(err);
  }
});

const statusSchema = z.object({
  status: z.enum(["novo", "em_analise", "proposta_enviada", "aprovado", "em_execucao", "concluido", "recusado"]),
  note: z.string().trim().max(1000).optional(),
});

router.patch("/:id/status", requireAuth, async (req: AuthenticatedRequest, res, next) => {
  try {
    const requestId = Number(req.params.id);
    const parsed = statusSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "Estado inválido." });
      return;
    }

    const [rows] = await pool.query<RowDataPacket[]>("SELECT * FROM service_requests WHERE id = ?", [
      requestId,
    ]);
    if (rows.length === 0) {
      res.status(404).json({ error: "Pedido não encontrado." });
      return;
    }

    const existing = rows[0];
    const user = req.user!;
    const isOwner =
      Number(existing.client_user_id) === user.userId ||
      String(existing.client_email).toLowerCase() === user.email.toLowerCase();

    if (user.role === "client") {
      if (!isOwner || !["aprovado", "em_analise"].includes(parsed.data.status)) {
        res.status(403).json({ error: "O cliente só pode aprovar ou pedir revisão da proposta." });
        return;
      }
    } else if (user.role !== "admin") {
      res.status(403).json({ error: "Sem permissão." });
      return;
    }

    await pool.query("UPDATE service_requests SET status = ? WHERE id = ?", [
      parsed.data.status,
      requestId,
    ]);

    if (parsed.data.note) {
      await pool.query(
        `INSERT INTO request_messages (request_id, sender_user_id, sender_role, sender_name, body)
         VALUES (?, ?, ?, ?, ?)`,
        [
          requestId,
          user.userId,
          user.role,
          user.role === "admin" ? "Equipa Suporte-Trabalhos" : user.name,
          parsed.data.note,
        ],
      );
    }

    if (user.role === "client") {
      await pool.query(
        `INSERT INTO notifications (audience_role, request_id, title, body)
         VALUES ('admin', ?, ?, ?)`,
        [
          requestId,
          parsed.data.status === "aprovado"
            ? `Proposta aprovada · ${existing.code}`
            : `Pedido de revisão · ${existing.code}`,
          `${user.name} ${parsed.data.status === "aprovado" ? "aprovou a proposta." : "solicitou ajuste na proposta."}`,
        ],
      );
    } else if (existing.client_user_id) {
      await pool.query(
        `INSERT INTO notifications (user_id, audience_role, request_id, title, body)
         VALUES (?, 'client', ?, ?, ?)`,
        [
          existing.client_user_id,
          requestId,
          `Estado atualizado · ${existing.code}`,
          `O estado do seu pedido foi atualizado para "${parsed.data.status.replace("_", " ")}".`,
        ],
      );
    }

    const [updated] = await loadRequestsWithMessages("WHERE id = ?", [requestId]);
    res.json({ request: updated });
  } catch (err) {
    next(err);
  }
});

export default router;

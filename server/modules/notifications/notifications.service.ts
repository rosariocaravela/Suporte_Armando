import type { RowDataPacket } from "mysql2";
import type { NotificationItem, UserRole } from "../../../shared/types.js";
import * as repository from "./notifications.repository.js";

function mapNotification(row: RowDataPacket): NotificationItem {
  return {
    id: Number(row.id),
    audienceRole: row.audience_role,
    requestId: row.request_id !== null ? Number(row.request_id) : null,
    title: String(row.title),
    body: String(row.body),
    isRead: Boolean(row.is_read),
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function list(userId: number, role: UserRole): Promise<NotificationItem[]> {
  return (await repository.findForUser(userId, role)).map(mapNotification);
}

export async function markAsRead(userId: number, role: UserRole, id: number | null): Promise<void> {
  await repository.markRead(userId, role, id);
}

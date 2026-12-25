import type { RowDataPacket } from "mysql2";
import type { UserProfile } from "../../../shared/types.js";
import * as repository from "./users.repository.js";
import type { UpdateProfileInput } from "./users.schema.js";

function mapUser(row: RowDataPacket): UserProfile {
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    phone: row.phone ? String(row.phone) : null,
    role: row.role === "admin" ? "admin" : "client",
    createdAt: new Date(row.created_at).toISOString(),
  };
}

export async function getProfile(id: number): Promise<UserProfile | null> {
  const row = await repository.findProfileById(id);
  return row ? mapUser(row) : null;
}

export async function updateProfile(
  id: number,
  input: UpdateProfileInput,
): Promise<UserProfile | null> {
  await repository.saveProfile(id, input);
  return getProfile(id);
}

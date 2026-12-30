import type { User } from "@supabase/supabase-js";
import type { UserProfile } from "../../../shared/types.js";
import { HttpError } from "../../utils/httpError.js";
import { findProfileById } from "../users/users.repository.js";
import {
  getMysqlUserIdForSupabaseUser,
  linkSupabaseUserToMysqlProfile,
} from "../../auth/supabase.js";
import * as repository from "./auth.repository.js";
import { toUserProfile } from "./auth.service.js";

async function readProfile(userId: number): Promise<UserProfile> {
  const profile = await findProfileById(userId);
  if (!profile) throw new HttpError(409, "O perfil da conta não está disponível.");
  const userProfile = toUserProfile(profile);
  if (userProfile.role !== "admin") {
    throw new HttpError(403, "Esta conta não está autorizada a aceder à área administrativa.");
  }
  return userProfile;
}

export async function syncVerifiedSupabaseProfile(user: User): Promise<UserProfile> {
  if (!user.email || !user.email_confirmed_at) {
    throw new HttpError(403, "Confirme o seu endereço de email antes de continuar.");
  }

  const mappedUserId = await getMysqlUserIdForSupabaseUser(user.id);
  if (mappedUserId) return readProfile(mappedUserId);

  const email = user.email.trim().toLowerCase();
  const mysqlUser = await repository.findUserByEmail(email);
  if (!mysqlUser || mysqlUser.role !== "admin") {
    throw new HttpError(403, "Esta conta não está autorizada a aceder à área administrativa.");
  }
  const mysqlUserId = Number(mysqlUser.id);

  try {
    await linkSupabaseUserToMysqlProfile(user.id, mysqlUserId);
  } catch (error) {
    const linkedUserId = await getMysqlUserIdForSupabaseUser(user.id);
    if (linkedUserId !== mysqlUserId) {
      if (linkedUserId !== null) {
        throw new HttpError(409, "Esta identidade já está associada a outro perfil.");
      }
      throw error;
    }
  }

  return readProfile(mysqlUserId);
}

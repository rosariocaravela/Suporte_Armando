import type { User } from "@supabase/supabase-js";
import type { UserProfile } from "../../../shared/types.js";
import { HttpError } from "../../utils/httpError.js";
import { findProfileById } from "../users/users.repository.js";
import {
  getMysqlUserIdForSupabaseUser,
  linkSupabaseUserToMysqlProfile,
} from "../../auth/supabase.js";
import { isMysqlDuplicateEntry } from "./supabase-profile.utils.js";
import * as repository from "./auth.repository.js";
import { toUserProfile } from "./auth.service.js";
import { normalizePhoneNumber } from "../../../shared/phone.js";

function metadataString(user: User, key: string): string | null {
  const value = user.user_metadata[key];
  return typeof value === "string" ? value.trim() || null : null;
}

function getProfileName(user: User): string {
  const metadataName = metadataString(user, "full_name") || metadataString(user, "name");
  if (metadataName && metadataName.length <= 120) return metadataName;
  return user.email?.split("@")[0]?.slice(0, 120) || "Cliente";
}

function getProfilePhone(user: User): string | null {
  const phone = metadataString(user, "phone");
  return phone ? normalizePhoneNumber(phone) : null;
}

async function readProfile(userId: number): Promise<UserProfile> {
  const profile = await findProfileById(userId);
  if (!profile) throw new HttpError(409, "O perfil da conta não está disponível.");
  return toUserProfile(profile);
}

export async function syncVerifiedSupabaseProfile(user: User): Promise<UserProfile> {
  if (!user.email || !user.email_confirmed_at) {
    throw new HttpError(403, "Confirme o seu endereço de email antes de continuar.");
  }

  const mappedUserId = await getMysqlUserIdForSupabaseUser(user.id);
  if (mappedUserId) return readProfile(mappedUserId);

  const email = user.email.trim().toLowerCase();
  let mysqlUser = await repository.findUserByEmail(email);
  let mysqlUserId: number;

  if (mysqlUser) {
    mysqlUserId = Number(mysqlUser.id);
    if (Number(mysqlUser.email_verified) !== 1) {
      await repository.markEmailVerified(mysqlUserId);
    }
  } else {
    try {
      mysqlUserId = await repository.addSupabaseUser(
        getProfileName(user),
        email,
        getProfilePhone(user),
      );
    } catch (error) {
      if (!isMysqlDuplicateEntry(error)) throw error;
      mysqlUser = await repository.findUserByEmail(email);
      if (!mysqlUser) throw error;
      mysqlUserId = Number(mysqlUser.id);
    }
  }

  await repository.linkRequestsForVerifiedUser(mysqlUserId, email);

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

import { createClient, type SupabaseClient, type User } from "@supabase/supabase-js";
import { env } from "../config/env.js";

let publicClient: SupabaseClient | null = null;
let adminClient: SupabaseClient | null = null;

function requireSupabaseConfig(): {
  url: string;
  publishableKey: string;
  secretKey: string;
} {
  if (!env.supabaseUrl || !env.supabasePublishableKey || !env.supabaseSecretKey) {
    throw new Error("A configuração do Supabase está incompleta.");
  }
  return {
    url: env.supabaseUrl,
    publishableKey: env.supabasePublishableKey,
    secretKey: env.supabaseSecretKey,
  };
}

export function getSupabasePublicClient(): SupabaseClient {
  const config = requireSupabaseConfig();
  if (!publicClient) {
    publicClient = createClient(config.url, config.publishableKey, {
      auth: {
        autoRefreshToken: false,
        detectSessionInUrl: false,
        persistSession: false,
      },
    });
  }
  return publicClient;
}

export function getSupabaseAdminClient(): SupabaseClient {
  const config = requireSupabaseConfig();
  if (!adminClient) {
    adminClient = createClient(config.url, config.secretKey, {
      auth: {
        autoRefreshToken: false,
        detectSessionInUrl: false,
        persistSession: false,
      },
    });
  }
  return adminClient;
}

export async function getVerifiedSupabaseUser(accessToken: string): Promise<User | null> {
  const { data, error } = await getSupabasePublicClient().auth.getUser(accessToken);
  if (error) {
    if (error.status !== undefined && error.status < 500) return null;
    throw error;
  }
  return data.user;
}

export async function getMysqlUserIdForSupabaseUser(authUserId: string): Promise<number | null> {
  const { data, error } = await getSupabaseAdminClient()
    .from("mysql_user_links")
    .select("mysql_user_id")
    .eq("auth_user_id", authUserId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const mysqlUserId = Number(data.mysql_user_id);
  if (!Number.isSafeInteger(mysqlUserId) || mysqlUserId < 1 || mysqlUserId > 4_294_967_295) {
    throw new Error("O mapeamento de identidade contém um ID MySQL inválido.");
  }
  return mysqlUserId;
}

export async function linkSupabaseUserToMysqlProfile(
  authUserId: string,
  mysqlUserId: number,
): Promise<void> {
  const { error } = await getSupabaseAdminClient()
    .from("mysql_user_links")
    .insert({ auth_user_id: authUserId, mysql_user_id: mysqlUserId });
  if (error) throw error;
}

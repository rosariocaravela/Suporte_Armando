import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { authProvider } from "../config/auth";
import { createSupabaseAuthStorage } from "./supabaseStorage";

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient {
  if (authProvider !== "supabase") {
    throw new Error("Supabase Auth não está ativo neste ambiente.");
  }

  const url = import.meta.env.VITE_SUPABASE_URL;
  const publishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !publishableKey) {
    throw new Error(
      "Configure VITE_SUPABASE_URL e VITE_SUPABASE_PUBLISHABLE_KEY antes de ativar Supabase Auth.",
    );
  }

  if (!client) {
    client = createClient(url, publishableKey, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: "pkce",
        persistSession: true,
        storage: createSupabaseAuthStorage(window.sessionStorage, window.localStorage),
      },
    });
  }
  return client;
}

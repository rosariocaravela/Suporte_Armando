const configuredProvider = import.meta.env.VITE_AUTH_PROVIDER || "legacy";

if (configuredProvider !== "legacy" && configuredProvider !== "supabase") {
  throw new Error("VITE_AUTH_PROVIDER deve ser 'legacy' ou 'supabase'.");
}

export const authProvider = configuredProvider;

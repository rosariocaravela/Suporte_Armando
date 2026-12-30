import assert from "node:assert/strict";
import test from "node:test";
import { createSupabaseAuthStorage } from "../../src/lib/supabaseStorage.ts";

function createMemoryStorage() {
  const values = new Map<string, string>();
  return {
    values,
    getItem: (key: string) => values.get(key) ?? null,
    setItem: (key: string, value: string) => values.set(key, value),
    removeItem: (key: string) => values.delete(key),
  };
}

test("keeps Supabase sessions tab-scoped and shares only PKCE verifiers across tabs", () => {
  const sessionStorage = createMemoryStorage();
  const sharedStorage = createMemoryStorage();
  const storage = createSupabaseAuthStorage(sessionStorage, sharedStorage);

  storage.setItem("sb-project-auth-token", "session");
  storage.setItem("sb-project-auth-token-code-verifier", "verifier");

  assert.equal(sessionStorage.getItem("sb-project-auth-token"), "session");
  assert.equal(sharedStorage.getItem("sb-project-auth-token"), null);
  assert.equal(sessionStorage.getItem("sb-project-auth-token-code-verifier"), null);
  assert.equal(sharedStorage.getItem("sb-project-auth-token-code-verifier"), "verifier");

  storage.removeItem("sb-project-auth-token-code-verifier");
  assert.equal(sharedStorage.getItem("sb-project-auth-token-code-verifier"), null);
});

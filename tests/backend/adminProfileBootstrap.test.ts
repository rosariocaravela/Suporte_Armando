import assert from "node:assert/strict";
import { test } from "node:test";
import {
  normalizeAdminProfileInput,
  validateStagingTarget,
} from "../../scripts/create-staging-admin-profile.ts";

const stagingTarget = {
  authProvider: "supabase",
  databaseName: "suporte_trabalhos_staging",
};

test("requires explicit staging confirmation and Supabase auth", () => {
  assert.throws(
    () => validateStagingTarget([], stagingTarget),
    /exige confirmação explícita/,
  );
  assert.throws(
    () => validateStagingTarget(["--confirm-staging"], {
      ...stagingTarget,
      authProvider: "legacy",
    }),
    /AUTH_PROVIDER=supabase/,
  );
  assert.throws(
    () => validateStagingTarget(["--confirm-staging"], {
      ...stagingTarget,
      databaseName: "suporte_trabalhos",
    }),
    /terminada em _staging/,
  );
  assert.throws(
    () => validateStagingTarget(["--confirm-staging", "--force"], stagingTarget),
    /Argumento desconhecido/,
  );
  assert.doesNotThrow(() => validateStagingTarget(["--confirm-staging"], stagingTarget));
});

test("normalizes and validates the new admin profile without accepting credentials", () => {
  assert.deepEqual(normalizeAdminProfileInput("  Ana Silva ", " ANA@EXEMPLO.PT "), {
    name: "Ana Silva",
    email: "ana@exemplo.pt",
  });
  assert.throws(() => normalizeAdminProfileInput("A", "not-an-email"), /nome deve|email válido/);
});

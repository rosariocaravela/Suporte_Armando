import assert from "node:assert/strict";
import test from "node:test";
import { planImport, readArguments } from "../../scripts/import-supabase-users.ts";

const validBcryptHash = `$2b$10$${"a".repeat(53)}`;

function legacyUser(
  id: number,
  email: string,
  overrides: Partial<{
    password_hash: string | null;
    email_verified: number;
  }> = {},
) {
  return {
    id,
    name: `Cliente ${id}`,
    email,
    phone: null,
    password_hash: validBcryptHash,
    email_verified: 1,
    ...overrides,
  };
}

test("keeps Supabase import in dry-run mode unless both explicit apply flags are present", () => {
  assert.equal(readArguments([]), false);
  assert.equal(readArguments(["--apply", "--confirm-staging-import"]), true);
  assert.throws(() => readArguments(["--apply"]), /exige --apply --confirm-staging-import/);
  assert.throws(() => readArguments(["--unknown"]), /Argumento desconhecido/);
});

test("preserves unverified accounts behind OTP and rejects incompatible bcrypt hashes", () => {
  const plan = planImport(
    [
      legacyUser(1, "cliente@example.pt"),
      legacyUser(2, "pendente@example.pt", { email_verified: 0 }),
      legacyUser(3, "invalido@example.pt", { password_hash: "not-a-bcrypt-hash" }),
    ],
    [],
    [],
  );

  assert.deepEqual(
    plan.actions.map((action) => action.type),
    ["create-and-link", "create-and-link"],
  );
  assert.deepEqual(
    plan.actions
      .filter((action) => action.type === "create-and-link")
      .map((action) => action.emailVerified),
    [true, false],
  );
  assert.equal(plan.unverifiedAccounts, 1);
  assert.equal(plan.invalidHashes, 1);
  assert.equal(plan.conflicts, 0);
});

test("blocks profiles without a legacy password hash from a partial import", () => {
  const plan = planImport([legacyUser(4, "no-hash@example.pt", { password_hash: null })], [], []);

  assert.equal(plan.actions.length, 0);
  assert.equal(plan.skippedWithoutHash, 1);
  assert.equal(plan.conflicts, 1);
});

test("does not adopt an unrelated Supabase account sharing a legacy email", () => {
  const plan = planImport(
    [legacyUser(10, "existing@example.pt")],
    [{ id: "auth-user-1", email: "existing@example.pt", app_metadata: {} }],
    [],
  );

  assert.equal(plan.actions.length, 0);
  assert.equal(plan.conflicts, 1);
});

test("can recover a Supabase identity created by a previous interrupted import", () => {
  const plan = planImport(
    [legacyUser(11, "partial@example.pt")],
    [
      {
        id: "auth-user-2",
        email: "partial@example.pt",
        app_metadata: {
          migration_source: "suporte-trabalhos-mysql",
          legacy_mysql_user_id: 11,
        },
      },
    ],
    [],
  );

  assert.equal(plan.actions.length, 1);
  assert.equal(plan.actions[0].type, "link-existing");
  assert.equal(plan.conflicts, 0);
});

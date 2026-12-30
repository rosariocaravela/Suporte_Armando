import assert from "node:assert/strict";
import { test } from "node:test";
import { buildCreateDatabaseStatement } from "../../server/database/connection.js";

test("creates the configured database using a safely escaped identifier", () => {
  assert.equal(
    buildCreateDatabaseStatement("suporte_trabalhos_staging"),
    "CREATE DATABASE IF NOT EXISTS `suporte_trabalhos_staging` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci",
  );
  assert.equal(
    buildCreateDatabaseStatement("database`name"),
    "CREATE DATABASE IF NOT EXISTS `database``name` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci",
  );
});

import assert from "node:assert/strict";
import test from "node:test";
import { normalizePhoneNumber } from "../../shared/phone.ts";

test("normalizes a local number without requiring a country calling code", () => {
  assert.equal(normalizePhoneNumber("912 000 000"), "912000000");
});

test("continues to accept valid international numbers", () => {
  assert.equal(normalizePhoneNumber("+351 912 000 000"), "+351912000000");
});

test("rejects phone numbers that are too short or malformed", () => {
  assert.equal(normalizePhoneNumber("123"), null);
  assert.equal(normalizePhoneNumber("+351++912000000"), null);
});

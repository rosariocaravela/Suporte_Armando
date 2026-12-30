import assert from "node:assert/strict";
import { once } from "node:events";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import { createApp } from "../../server/app.js";

test("enforces access policies for profiles, requests, attachments and internal prices", async (context) => {
  const server = createApp().listen(0, "127.0.0.1");
  await once(server, "listening");
  context.after(
    () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  );

  const address = server.address();
  if (!address || typeof address === "string")
    throw new Error("O servidor de teste não abriu uma porta.");
  const addressInfo: AddressInfo = address;
  const baseUrl = `http://127.0.0.1:${addressInfo.port}`;

  for (const endpoint of [
    "/api/auth/me",
    "/api/requests",
    "/api/requests/1/attachment",
    "/api/clients",
    "/api/catalog/prices/internal",
    "/api/catalog/prices?all=1",
  ]) {
    const response = await fetch(`${baseUrl}${endpoint}`);
    const expectedStatus = endpoint.includes("prices?all=1") ? 403 : 401;
    assert.equal(response.status, expectedStatus, `${endpoint} must enforce its access policy`);
  }
});

test("does not expose a public registration endpoint", async (context) => {
  const server = createApp().listen(0, "127.0.0.1");
  await once(server, "listening");
  context.after(
    () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  );

  const address = server.address();
  if (!address || typeof address === "string")
    throw new Error("O servidor de teste não abriu uma porta.");
  const response = await fetch(`http://127.0.0.1:${address.port}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  assert.equal(response.status, 404);
});

test("rate-limits anonymous service request submissions", async (context) => {
  const server = createApp().listen(0, "127.0.0.1");
  await once(server, "listening");
  context.after(
    () =>
      new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  );

  const address = server.address();
  if (!address || typeof address === "string")
    throw new Error("O servidor de teste não abriu uma porta.");
  const url = `http://127.0.0.1:${address.port}/api/requests`;
  const statuses: number[] = [];
  for (let attempt = 0; attempt < 6; attempt += 1) {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    });
    statuses.push(response.status);
  }

  assert.deepEqual(statuses, [400, 400, 400, 400, 400, 429]);
});

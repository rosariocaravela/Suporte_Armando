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
  if (!address || typeof address === "string") throw new Error("O servidor de teste não abriu uma porta.");
  const addressInfo: AddressInfo = address;
  const baseUrl = `http://127.0.0.1:${addressInfo.port}`;

  for (const endpoint of [
    "/api/auth/me",
    "/api/requests",
    "/api/requests/1/attachment",
    "/api/catalog/prices?all=1",
  ]) {
    const response = await fetch(`${baseUrl}${endpoint}`);
    const expectedStatus = endpoint.includes("prices?all=1") ? 403 : 401;
    assert.equal(response.status, expectedStatus, `${endpoint} must enforce its access policy`);
  }
});

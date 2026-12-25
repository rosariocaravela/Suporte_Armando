import assert from "node:assert/strict";
import { once } from "node:events";
import express from "express";
import { test } from "node:test";
import { createRateLimiter } from "../../server/middlewares/rateLimiter.js";

test("rate-limits repeated requests from one client", async (context) => {
  const app = express();
  app.get("/", createRateLimiter({ windowMs: 60_000, maxRequests: 1 }), (_req, res) => {
    res.json({ ok: true });
  });

  const server = app.listen(0, "127.0.0.1");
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
  const url = `http://127.0.0.1:${address.port}/`;

  const firstResponse = await fetch(url);
  const secondResponse = await fetch(url);

  assert.equal(firstResponse.status, 200);
  assert.equal(secondResponse.status, 429);
  assert.ok(secondResponse.headers.get("retry-after"));
});

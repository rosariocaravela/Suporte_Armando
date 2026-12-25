import type { RequestHandler } from "express";

interface RateLimitOptions {
  windowMs: number;
  maxRequests: number;
}

export function createRateLimiter({ windowMs, maxRequests }: RateLimitOptions): RequestHandler {
  const requests = new Map<string, { count: number; resetAt: number }>();

  return (req, res, next) => {
    const now = Date.now();
    const key = req.ip || req.socket.remoteAddress || "unknown";
    let entry = requests.get(key);

    if (!entry && requests.size >= 10000) {
      for (const [storedKey, storedEntry] of requests) {
        if (storedEntry.resetAt <= now) requests.delete(storedKey);
      }
      if (requests.size >= 10000) {
        const oldestKey = requests.keys().next().value;
        if (oldestKey) requests.delete(oldestKey);
      }
    }

    if (!entry || entry.resetAt <= now) {
      entry = { count: 0, resetAt: now + windowMs };
      requests.set(key, entry);
    }

    if (entry.count >= maxRequests) {
      res.setHeader("Retry-After", String(Math.max(1, Math.ceil((entry.resetAt - now) / 1000))));
      res.status(429).json({ error: "Demasiadas tentativas. Tente novamente mais tarde." });
      return;
    }

    entry.count += 1;
    next();
  };
}

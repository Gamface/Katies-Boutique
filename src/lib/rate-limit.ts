import { NextResponse } from "next/server";

/**
 * Small fixed-window rate limiter kept in memory per server instance.
 * Good enough to stop form spam and runaway agents on a single server; on multi-instance
 * hosting it is best-effort (swap for Upstash/Redis or a Postgres counter if needed).
 */
type Bucket = { count: number; resetAt: number };
const g = globalThis as unknown as { __katiesRateLimit?: Map<string, Bucket> };
const buckets = (g.__katiesRateLimit ??= new Map());

export function clientIp(request: Request) {
  const fwd = request.headers.get("x-forwarded-for");
  return (fwd ? fwd.split(",")[0] : request.headers.get("x-real-ip"))?.trim() || "unknown";
}

export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  if (buckets.size > 5000) {
    buckets.forEach((b, k) => {
      if (b.resetAt <= now) buckets.delete(k);
    });
  }
  const b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfter: 0 };
  }
  b.count += 1;
  return { ok: b.count <= limit, retryAfter: Math.ceil((b.resetAt - now) / 1000) };
}

/** Returns a 429 response when the caller is over the limit, otherwise null. */
export function limitRequest(request: Request, name: string, limit: number, windowMs = 10 * 60 * 1000, id?: string) {
  const r = rateLimit(`${name}:${id || clientIp(request)}`, limit, windowMs);
  if (r.ok) return null;
  return NextResponse.json({ error: "Too many requests. Please wait a few minutes and try again." }, { status: 429, headers: { "Retry-After": String(r.retryAfter) } });
}

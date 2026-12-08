import "server-only";
import { timingSafeEqual } from "crypto";
import { getDataProvider, type AgentKey } from "@/lib/providers";
import { clientIp } from "@/lib/rate-limit";

function safeEqual(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

/**
 * Authenticates blog-agent requests by bearer key:
 * 1) Keys stored (hashed) in Supabase `agent_api_keys` (create with scripts/create-agent-key.mjs), or
 * 2) the single AGENT_API_KEY env var (simple setups).
 * With neither configured, requests are allowed only outside production (local dev convenience).
 */
export async function authenticateAgent(request: Request): Promise<{ ok: true; key: AgentKey } | { ok: false }> {
  const header = request.headers.get("authorization") || "";
  const raw = header.startsWith("Bearer ") ? header.slice(7).trim() : "";
  const envKey = process.env.AGENT_API_KEY;
  const ip = clientIp(request);
  // Lock out an IP after 20 bad keys in 10 minutes (brute-force guard).
  if (lockedOut(ip)) return { ok: false };

  if (raw) {
    if (envKey && safeEqual(raw, envKey)) return { ok: true, key: { id: "env", name: "AGENT_API_KEY", scopes: ["blog:read", "blog:write"] } };
    try {
      const key = await getDataProvider().agentKeys.verify(raw);
      if (key) return { ok: true, key };
    } catch (err) {
      console.error("[agent-auth] key lookup failed", err);
    }
    recordFailure(ip);
    return { ok: false };
  }
  if (!envKey && process.env.NODE_ENV !== "production") return { ok: true, key: { id: "dev", name: "dev-unprotected", scopes: ["blog:read", "blog:write"] } };
  return { ok: false };
}

export const hasScope = (key: AgentKey, scope: string) => key.scopes.includes(scope);

const failCounts = new Map<string, { count: number; resetAt: number }>();
function recordFailure(ip: string) {
  const now = Date.now();
  const f = failCounts.get(ip);
  if (!f || f.resetAt <= now) failCounts.set(ip, { count: 1, resetAt: now + 10 * 60 * 1000 });
  else f.count += 1;
}
function lockedOut(ip: string) {
  const f = failCounts.get(ip);
  return Boolean(f && f.resetAt > Date.now() && f.count >= 20);
}

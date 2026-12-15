import "server-only";

export type EmailMessage = { to: string; subject: string; html: string; text: string };

/**
 * Pluggable transactional email.
 * EMAIL_PROVIDER=resend  -> sends via Resend HTTP API (RESEND_API_KEY, EMAIL_FROM)
 * EMAIL_PROVIDER=console -> logs to the server console (default; safe for dev)
 */
export async function sendEmail(msg: EmailMessage): Promise<{ ok: boolean; provider: string; error?: string }> {
  const provider = process.env.EMAIL_PROVIDER || (process.env.RESEND_API_KEY ? "resend" : "console");
  if (provider === "resend") {
    const key = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;
    if (!key || !from) return { ok: false, provider, error: "RESEND_API_KEY and EMAIL_FROM are required" };
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [msg.to], subject: msg.subject, html: msg.html, text: msg.text }),
    });
    if (!res.ok) return { ok: false, provider, error: `Resend ${res.status}` };
    return { ok: true, provider };
  }
  console.info(`[email:console] to=${msg.to} subject="${msg.subject}"\n${msg.text}`);
  return { ok: true, provider: "console" };
}

/**
 * Optional sync of confirmed subscribers to a self-hosted Listmonk instance.
 * Our database stays the consent source of truth; Listmonk is used for campaigns.
 * Requires LISTMONK_URL, LISTMONK_USER, LISTMONK_TOKEN (API user) and LISTMONK_LIST_IDS (comma-separated).
 */
export async function syncSubscriberToListmonk(email: string, tags: string[]) {
  const base = process.env.LISTMONK_URL;
  const user = process.env.LISTMONK_USER;
  const token = process.env.LISTMONK_TOKEN;
  if (!base || !user || !token) return { ok: false, skipped: true };
  const lists = (process.env.LISTMONK_LIST_IDS || "").split(",").map((s) => Number(s.trim())).filter(Boolean);
  const res = await fetch(`${base.replace(/\/$/, "")}/api/subscribers`, {
    method: "POST",
    headers: { Authorization: `token ${user}:${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ email, name: email.split("@")[0], status: "enabled", lists, attribs: { tags }, preconfirm_subscriptions: true }),
  });
  // 409 = already exists in Listmonk, which is fine.
  return { ok: res.ok || res.status === 409, skipped: false };
}

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

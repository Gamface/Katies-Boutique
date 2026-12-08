import "server-only";
import { createHmac } from "crypto";
import { siteUrl } from "@/lib/providers/email";

function secret() {
  return process.env.NEWSLETTER_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "dev-newsletter-secret";
}

export const NEWSLETTER_CONSENT_TEXT = "By subscribing, you agree to receive marketing emails from Katie's Hair Boutique. Unsubscribe anytime.";

export function unsubscribeSignature(email: string) {
  return createHmac("sha256", secret()).update(email.toLowerCase()).digest("base64url").slice(0, 32);
}

export function unsubscribeUrl(email: string) {
  return `${siteUrl()}/api/newsletter/unsubscribe?email=${encodeURIComponent(email)}&sig=${unsubscribeSignature(email)}`;
}

export function confirmUrl(token: string) {
  return `${siteUrl()}/api/newsletter/confirm?token=${encodeURIComponent(token)}`;
}

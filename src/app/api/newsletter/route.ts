import { NextResponse } from "next/server";

type Subscriber = {
  email: string;
  source: string;
  tags: string[];
  status: "pending_confirmation" | "active" | "unsubscribed";
  consentAt: string;
};

// In-memory placeholder for scaffold. Production: persist to Supabase `newsletter_subscribers`
// and sync to Resend/Brevo/Mailchimp via provider adapter.
const subscribers: Subscriber[] = [];

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const source = String(body.source || "website").slice(0, 64);
    const tags = Array.isArray(body.tags) ? body.tags.map(String).slice(0, 10) : ["newsletter"];

    if (!isEmail(email)) {
      return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
    }

    const existing = subscribers.find((s) => s.email === email);
    if (!existing) {
      subscribers.push({ email, source, tags, status: "pending_confirmation", consentAt: new Date().toISOString() });
    } else {
      existing.tags = Array.from(new Set([...existing.tags, ...tags]));
    }

    // TODO: send double opt-in email via Resend/Brevo/Mailchimp provider.
    // TODO: upsert customer record in CRM by email (source + consent timestamp).
    // TODO: if tags include walkin-restock-alerts, add to SMS/email alert segment.
    return NextResponse.json({ ok: true, message: "Confirmation email queued." });
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
}

export async function GET() {
  // Admin-only in production (auth + role check). Returns count only for scaffold.
  return NextResponse.json({ count: subscribers.length, provider: process.env.NEWSLETTER_PROVIDER || "resend" });
}

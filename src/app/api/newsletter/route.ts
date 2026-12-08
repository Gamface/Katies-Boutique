import { NextResponse } from "next/server";
import { clientIp, limitRequest } from "@/lib/rate-limit";
import { getDataProvider } from "@/lib/providers";
import { sendEmail } from "@/lib/providers/email";
import { confirmUrl, NEWSLETTER_CONSENT_TEXT, unsubscribeUrl } from "@/lib/newsletter";
import { isStaffRequest } from "@/lib/api-auth";
import { isBot, isEmail, str } from "@/lib/validate";
import { site } from "@/lib/site";

const ALLOWED_TAGS = new Set(["newsletter", "walkin-restock-alerts", "signup", "booking", "shop"]);

export async function POST(request: Request) {
  const limited = limitRequest(request, "newsletter", 5);
  if (limited) return limited;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (isBot(body)) return NextResponse.json({ ok: true, message: "Confirmation email queued." });

  const email = str(body.email, 254).toLowerCase();
  if (!isEmail(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (body.consent !== true) return NextResponse.json({ error: "Please tick the box to agree to receive emails." }, { status: 400 });
  const source = str(body.source || "website", 64);
  const tags = (Array.isArray(body.tags) ? body.tags.map((t) => str(t, 40)) : ["newsletter"]).filter((t) => ALLOWED_TAGS.has(t));
  if (!tags.includes("newsletter")) tags.unshift("newsletter");

  try {
    const db = getDataProvider();
    const { confirmToken, subscriber } = await db.subscribers.subscribe({ email, source, tags, consentText: NEWSLETTER_CONSENT_TEXT, consentIp: clientIp(request) });
    if (confirmToken) {
      const link = confirmUrl(confirmToken);
      await sendEmail({
        to: email,
        subject: `Confirm your subscription to ${site.shortName}`,
        text: `Thanks for joining the ${site.shortName} list!\n\nConfirm your subscription: ${link}\n\nIf you didn't sign up, ignore this email.\nUnsubscribe: ${unsubscribeUrl(email)}`,
        html: `<p>Thanks for joining the ${site.shortName} list!</p><p><a href="${link}">Confirm your subscription</a></p><p style="color:#888;font-size:12px">If you didn't sign up, ignore this email. <a href="${unsubscribeUrl(email)}">Unsubscribe</a></p>`,
      });
    }
    const message = subscriber.status === "active" ? "You're already on the list. We updated your preferences." : "Confirmation email queued.";
    return NextResponse.json({ ok: true, message, provider: db.name });
  } catch (err) {
    console.error("[newsletter] subscribe failed", err);
    return NextResponse.json({ error: "Could not subscribe right now. Please try again." }, { status: 500 });
  }
}

export async function GET() {
  if (!(await isStaffRequest())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const db = getDataProvider();
  return NextResponse.json({ provider: db.name, stats: await db.subscribers.stats() });
}

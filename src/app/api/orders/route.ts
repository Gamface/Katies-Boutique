import { NextResponse } from "next/server";
import { limitRequest } from "@/lib/rate-limit";
import { getDataProvider } from "@/lib/providers";
import { sendEmail } from "@/lib/providers/email";
import { products } from "@/lib/data";
import { isBot, isEmail, optStr, phone, str } from "@/lib/validate";
import { parseDate } from "@/lib/booking";
import { site } from "@/lib/site";

export async function POST(request: Request) {
  const limited = limitRequest(request, "orders", 5);
  if (limited) return limited;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (isBot(body)) return NextResponse.json({ ok: true });

  const rawItems = Array.isArray(body.items) ? body.items.slice(0, 30) : [];
  const items = rawItems
    .map((raw) => {
      const i = (raw ?? {}) as Record<string, unknown>;
      const product = products.find((p) => p.slug === str(i.productSlug, 120));
      if (!product) return null;
      const quantity = Math.min(Math.max(Math.floor(Number(i.quantity) || 1), 1), 20);
      return { productSlug: product.slug, name: product.name, quantity, variant: optStr(i.variant, 120), priceLabel: product.price };
    })
    .filter((x): x is NonNullable<typeof x> => Boolean(x));
  if (!items.length) return NextResponse.json({ error: "Your reserve list is empty." }, { status: 400 });

  const fullName = str(body.fullName, 120);
  const email = str(body.email, 254).toLowerCase();
  const tel = phone(body.phone);
  if (!fullName) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  if (!isEmail(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (!tel) return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 });
  const pickup = optStr(body.pickupDate, 10);
  const pickupDate = pickup && parseDate(pickup) ? pickup : null;

  try {
    const db = getDataProvider();
    const order = await db.orders.create({ customer: { email, fullName, phone: tel, source: "shop", tags: ["shop"] }, pickupDate, notes: optStr(body.notes, 1000), items });
    await db.audit.log({ actorType: "customer", actorId: email, action: "order.reserved", entity: "order", entityId: order.id });
    const lines = items.map((i) => `- ${i.quantity} x ${i.name}${i.variant ? ` (${i.variant})` : ""}`).join("\n");
    await sendEmail({
      to: email,
      subject: "Your reserve-for-pickup request",
      text: `Hi ${fullName},\n\nWe received your reserve request:\n${lines}\n\nWe'll confirm availability and pricing, then have it ready at ${site.address}${pickupDate ? ` for ${pickupDate}` : ""}. Pay in store at pickup.\n\nQuestions? Call ${site.phone}.`,
      html: `<p>Hi ${fullName.replace(/[<>&]/g, "")},</p><p>We received your reserve request:</p><pre>${lines.replace(/[<>&]/g, "")}</pre><p>We'll confirm availability and pricing, then have it ready at ${site.address}. Pay in store at pickup.</p><p>Questions? Call ${site.phone}.</p>`,
    }).catch((e) => console.error("[orders] confirmation email failed", e));
    return NextResponse.json({ ok: true, order: { id: order.id, status: order.status, items: order.items.length } }, { status: 201 });
  } catch (err) {
    console.error("[orders] create failed", err);
    return NextResponse.json({ error: `Could not save your reservation. Please call ${site.phone}.` }, { status: 500 });
  }
}

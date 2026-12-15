import { NextResponse } from "next/server";
import { limitRequest } from "@/lib/rate-limit";
import { getDataProvider } from "@/lib/providers";
import { sendEmail } from "@/lib/providers/email";
import { followUpDueAt, formatTime, isBookableDate, resolveSelection, slotsForDate, stylistOptions } from "@/lib/booking";
import { isBot, isEmail, optStr, phone, str } from "@/lib/validate";
import { site } from "@/lib/site";

export async function POST(request: Request) {
  const limited = limitRequest(request, "bookings", 5);
  if (limited) return limited;
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (isBot(body)) return NextResponse.json({ ok: true });

  const selection = resolveSelection(optStr(body.serviceSlug, 120), optStr(body.bundleSlug, 120));
  if (!selection) return NextResponse.json({ error: "Please choose a service or bundle." }, { status: 400 });

  const preferredDate = str(body.preferredDate, 10);
  const preferredTime = str(body.preferredTime, 5);
  if (!isBookableDate(preferredDate)) return NextResponse.json({ error: "Please pick an open day within the next 90 days." }, { status: 400 });
  if (!slotsForDate(preferredDate).includes(preferredTime)) return NextResponse.json({ error: "Please pick a time during business hours." }, { status: 400 });

  const fullName = str(body.fullName, 120);
  const email = str(body.email, 254).toLowerCase();
  const tel = phone(body.phone);
  if (!fullName) return NextResponse.json({ error: "Please enter your name." }, { status: 400 });
  if (!isEmail(email)) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  if (!tel) return NextResponse.json({ error: "Please enter a valid phone number." }, { status: 400 });

  const stylist = str(body.stylistPreference, 40);
  const stylistPreference = (stylistOptions as readonly string[]).includes(stylist) && stylist !== "No preference" ? stylist : null;
  const reminderOptIn = Boolean(body.reminderOptIn);

  try {
    const db = getDataProvider();
    const booking = await db.bookings.create({
      customer: { email, fullName, phone: tel, source: "booking", tags: ["booking"] },
      serviceSlug: selection.serviceSlug,
      serviceName: selection.serviceName,
      bundleName: selection.bundleName,
      stylistPreference,
      preferredDate,
      preferredTime,
      notes: optStr(body.notes, 1000),
      hairNeeded: Boolean(body.hairNeeded),
      reminderOptIn,
      maintenanceWeeks: selection.maintenanceWeeks,
      followUpDueAt: reminderOptIn ? followUpDueAt(preferredDate, selection.maintenanceWeeks) : null,
    });
    await db.audit.log({ actorType: "customer", actorId: email, action: "booking.requested", entity: "booking", entityId: booking.id });

    const when = `${preferredDate} at ${formatTime(preferredTime)}`;
    await sendEmail({
      to: email,
      subject: `We got your booking request: ${selection.serviceName}`,
      text: `Hi ${fullName},\n\nThanks for requesting ${selection.serviceName} on ${when}. We'll call or text ${tel} to confirm your chair time.\n\nNeed to change something? Call us at ${site.phone}.\n\n${site.name}\n${site.address}`,
      html: `<p>Hi ${escapeHtml(fullName)},</p><p>Thanks for requesting <strong>${escapeHtml(selection.serviceName)}</strong> on ${when}. We'll call or text you to confirm your chair time.</p><p>Need to change something? Call us at ${site.phone}.</p><p>${site.name}<br/>${site.address}</p>`,
    }).catch((e) => console.error("[bookings] confirmation email failed", e));

    return NextResponse.json({ ok: true, booking: { id: booking.id, serviceName: booking.serviceName, preferredDate, preferredTime, status: booking.status } }, { status: 201 });
  } catch (err) {
    console.error("[bookings] create failed", err);
    return NextResponse.json({ error: `Could not save your request. Please call ${site.phone}.` }, { status: 500 });
  }
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);
}

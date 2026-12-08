import { NextResponse } from "next/server";
import { getDataProvider } from "@/lib/providers";
import { sendEmail, siteUrl } from "@/lib/providers/email";
import { site } from "@/lib/site";

/**
 * Sends maintenance / takedown reminder emails for bookings whose follow_up_due_at has passed.
 * Call daily from a scheduler (Vercel Cron, Supabase pg_cron + pg_net, GitHub Actions, or system cron):
 *   curl -H "Authorization: Bearer $CRON_SECRET" https://<site>/api/cron/follow-ups
 */
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const db = getDataProvider();
  const due = await db.bookings.dueFollowUps(new Date());
  let sent = 0;
  for (const b of due) {
    if (!b.customerEmail) continue;
    const rebook = `${siteUrl()}/book?${b.serviceSlug ? `service=${b.serviceSlug}` : "bundlePrompt=true"}`;
    const res = await sendEmail({
      to: b.customerEmail,
      subject: `Time for a refresh? A note from Mrs. Katie & Alexis`,
      text: `Hi ${b.customerName || "there"},\n\nIt's been about ${b.maintenanceWeeks} weeks since your ${b.serviceName}. To keep your natural hair healthy underneath, now is a great time for maintenance or a takedown.\n\nRebook in one click: ${rebook}\nOr call us at ${site.phone}.\n\nMrs. Katie & Alexis\n${site.name}`,
      html: `<p>Hi ${(b.customerName || "there").replace(/[<>&]/g, "")},</p><p>It's been about ${b.maintenanceWeeks} weeks since your <strong>${b.serviceName}</strong>. To keep your natural hair healthy underneath, now is a great time for maintenance or a takedown.</p><p><a href="${rebook}">Rebook in one click</a> or call us at ${site.phone}.</p><p>Mrs. Katie &amp; Alexis<br/>${site.name}</p>`,
    });
    if (res.ok) {
      await db.bookings.markFollowUpSent(b.id);
      sent += 1;
    }
  }
  return NextResponse.json({ ok: true, due: due.length, sent });
}

import type { Metadata } from "next";
import { bookingStatuses, getDataProvider, type BookingStatus } from "@/lib/providers";
import { updateBookingStatusAction } from "@/lib/actions/admin";
import { AdminTable, StatusForm } from "@/components/admin-table";
import { formatTime } from "@/lib/booking";

export const metadata: Metadata = { title: "Bookings", robots: { index: false } };

export default async function AdminBookingsPage(props: { searchParams: Promise<{ status?: string }> }) {
  const searchParams = await props.searchParams;
  const status = bookingStatuses.includes(searchParams.status as BookingStatus) ? (searchParams.status as BookingStatus) : undefined;
  const bookings = await getDataProvider().bookings.list({ status });
  return (
    <div className="container-shell py-14 sm:py-20">
      <p className="eyebrow">Bookings</p>
      <h1 className="section-title mt-4">Appointment requests</h1>
      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <a href="/admin/bookings" className={!status ? "font-semibold text-clay" : "text-espresso/70"}>All</a>
        {bookingStatuses.map((s) => <a key={s} href={`/admin/bookings?status=${s}`} className={status === s ? "font-semibold text-clay" : "text-espresso/70"}>{s.replace("_", " ")}</a>)}
      </div>
      <AdminTable headers={["When", "Client", "Service", "Stylist", "Hair needed", "Notes", "Status"]} empty={!bookings.length}>
        {bookings.map((b) => (
          <tr key={b.id} className="border-t border-espresso/10 align-top">
            <td className="px-5 py-4 whitespace-nowrap">{b.preferredDate}<br /><span className="text-espresso/60">{formatTime(b.preferredTime)}</span></td>
            <td className="px-5 py-4"><div className="font-medium">{b.customerName}</div><div className="text-xs text-espresso/60">{b.customerPhone}<br />{b.customerEmail}</div></td>
            <td className="px-5 py-4">{b.serviceName}{b.followUpDueAt && <div className="text-xs text-espresso/55">Reminder {b.followUpDueAt.slice(0, 10)}{b.followUpSentAt ? " (sent)" : ""}</div>}</td>
            <td className="px-5 py-4">{b.stylistPreference || "Any"}</td>
            <td className="px-5 py-4">{b.hairNeeded ? "Yes" : "No"}</td>
            <td className="px-5 py-4 max-w-xs text-espresso/70">{b.notes}</td>
            <td className="px-5 py-4"><StatusForm action={updateBookingStatusAction} id={b.id} value={b.status} options={bookingStatuses} /></td>
          </tr>
        ))}
      </AdminTable>
    </div>
  );
}

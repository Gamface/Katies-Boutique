import Link from "next/link";
import { site, fact } from "@/lib/site";
import { services, bundles } from "@/lib/data";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Book a Hair Appointment",
  description: "Book your hair appointment at Katie's Hair Boutique & Beauty Supplies in Rochester, NY 14621. Sew-ins, braids, silk press, color, and hair + install bundles. Walk-ins welcome when a chair is free.",
  path: "/book",
});

export default function BookPage({ searchParams }: { searchParams: { service?: string; bundlePrompt?: string } }) {
  const selected = services.find((s) => s.slug === searchParams.service);
  const showBundlePrompt = searchParams.bundlePrompt === "true" || (selected && (selected.category === "sewins" || selected.category === "braids"));

  return (
    <div className="container-shell py-14 sm:py-20">
      <p className="eyebrow">Book Your Chair</p>
      <h1 className="section-title mt-4">Reserve your appointment.</h1>
      <p className="mt-4 max-w-2xl text-sm leading-7 text-espresso/70">
        Appointments are recommended; walk-ins welcome based on chair availability. For same-day openings, call us directly.
      </p>

      {selected && (
        <div className="mt-8 rounded-2xl border border-espresso/10 bg-white p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-clay">Selected service</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl text-espresso">{selected.name}</h2>
              <p className="mt-1 text-sm text-espresso/65">{selected.duration} • {selected.price} • Styled by {selected.stylist}</p>
            </div>
            <Link href="/services" className="text-sm font-semibold text-clay underline">Change service</Link>
          </div>
        </div>
      )}

      {showBundlePrompt && (
        <div className="mt-6 rounded-2xl border border-gold/25 bg-gold/10 p-6">
          <h2 className="font-display text-2xl text-espresso">Need hair ready at your chair?</h2>
          <p className="mt-2 text-sm leading-7 text-espresso/75">
            Reserve bundles, closures, frontals, or braiding hair from our in-store shelf before your appointment — <strong>$0 shipping</strong>, no extra store run. We carry 100% human hair, Nairobi, Design Essentials, and styling essentials.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/shop" className="btn-primary">Reserve Supplies for Pickup</Link>
            <a href={site.phoneHref} className="btn-outline">Ask Us to Match Your Hair</a>
          </div>
        </div>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="card p-8">
          <h2 className="font-display text-2xl text-espresso">Online booking</h2>
          <p className="mt-3 text-sm leading-7 text-espresso/70">
            Use our booking link to choose your service and preferred time. (Replace <code className="rounded bg-sand px-1.5 py-0.5">site.bookingUrl</code> with Katie’s real Square/Booksy/StyleSeat link.)
          </p>
          <a href={site.bookingUrl} target="_blank" rel="noreferrer" className="btn-primary mt-6">Open Booking</a>

          <div className="mt-8 border-t border-espresso/10 pt-6">
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-clay">Or pick a bundle</h3>
            <div className="mt-4 space-y-3">
              {bundles.map((b) => (
                <div key={b.name} className="rounded-xl border border-espresso/10 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <div className="font-medium text-espresso">{b.name}</div>
                      <div className="text-xs text-espresso/60">{b.price}</div>
                    </div>
                    <a href={site.bookingUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold text-clay hover:text-gold">Book →</a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 border-t border-espresso/10 pt-6">
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-clay">Prefer to call?</h3>
            <a href={site.phoneHref} className="mt-3 block font-display text-3xl text-espresso hover:text-clay">{site.phone}</a>
            <p className="mt-2 text-sm text-espresso/65">Tue–Fri 10 AM – 5 PM • Sat 9 AM – 3 PM</p>
          </div>
        </div>
        <div className="card bg-ivory p-8">
          <h2 className="font-display text-2xl text-espresso">Booking policy</h2>
          <ul className="mt-5 space-y-4 text-sm leading-7 text-espresso/75">
            <li><strong className="text-espresso">Appointments:</strong> Recommended for installs, braids, and color services.</li>
            <li><strong className="text-espresso">Walk-ins:</strong> Welcome based on chair availability.</li>
            <li><strong className="text-espresso">Deposits:</strong> A deposit may be required for select services/packages (configured in booking provider).</li>
            <li><strong className="text-espresso">Cancellations:</strong> Please provide 24 hours notice when possible so we can offer the slot to another client.</li>
            <li><strong className="text-espresso">Payments:</strong> Major credit & debit cards accepted.</li>
            <li><strong className="text-espresso">Location:</strong> {site.address}{fact("wheelchairParking") ? " (wheelchair-accessible parking)" : ""}.</li>
          </ul>
          <div className="mt-8 rounded-xl border border-espresso/10 bg-white p-4 text-sm leading-7 text-espresso/70">
            <strong className="text-espresso">After your appointment:</strong> we can set a 4–8 week maintenance reminder (by opt-in) so you never miss a takedown or refresh.
          </div>
        </div>
      </div>
    </div>
  );
}

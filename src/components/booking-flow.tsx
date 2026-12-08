"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { bundles, services } from "@/lib/data";
import { formatTime, slotsForDate, stylistOptions, upcomingOpenDates } from "@/lib/booking";
import { site } from "@/lib/site";

type Step = 1 | 2 | 3 | 4;
const field = "w-full rounded-xl border border-espresso/15 bg-white px-4 py-3 text-sm outline-none focus:border-gold";
const label = "mb-2 block text-sm font-medium text-espresso";

function prettyDate(value: string) {
  const [y, m, d] = value.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
}

export function BookingFlow({ initialService, initialBundle }: { initialService?: string; initialBundle?: string }) {
  const [step, setStep] = useState<Step>(initialService || initialBundle ? 2 : 1);
  const [serviceSlug, setServiceSlug] = useState(initialBundle ? "" : initialService || "");
  const [bundleSlug, setBundleSlug] = useState(initialBundle || "");
  const [stylist, setStylist] = useState<string>("No preference");
  const dates = useMemo(() => upcomingOpenDates(21), []);
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [form, setForm] = useState({ fullName: "", email: "", phone: "", notes: "", company: "" });
  const [hairNeeded, setHairNeeded] = useState(false);
  const [reminderOptIn, setReminderOptIn] = useState(true);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState("");

  const service = services.find((s) => s.slug === serviceSlug);
  const bundle = bundles.find((b) => b.slug === bundleSlug);
  const selectionName = bundle?.name || service?.name;
  const isHairService = Boolean(bundle) || service?.category === "sewins" || service?.category === "braids";
  const maintenanceWeeks = bundle?.maintenanceWeeks ?? service?.maintenanceWeeks;
  const slots = date ? slotsForDate(date) : [];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setError("");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ serviceSlug: serviceSlug || null, bundleSlug: bundleSlug || null, stylistPreference: stylist, preferredDate: date, preferredTime: time, hairNeeded, reminderOptIn, ...form }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setStatus("idle");
      setStep(4);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Could not send your request.");
    }
  }

  const stepper = (
    <ol className="mb-6 flex flex-wrap gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]">
      {["Service", "Date & time", "Your details"].map((s, i) => (
        <li key={s} className={`rounded-full px-3 py-1 ${step === i + 1 ? "bg-espresso text-gold" : step > i + 1 ? "bg-gold/20 text-espresso" : "bg-sand text-espresso/50"}`}>
          {i + 1}. {s}
        </li>
      ))}
    </ol>
  );

  if (step === 4) {
    return (
      <div className="card p-8" role="status">
        <p className="eyebrow">Request received</p>
        <h2 className="mt-3 font-display text-3xl text-espresso">You&apos;re on the books (pending confirmation).</h2>
        <p className="mt-3 text-sm leading-7 text-espresso/70">
          We received your request for <strong>{selectionName}</strong> on <strong>{prettyDate(date)}</strong> at <strong>{formatTime(time)}</strong>. We&apos;ll call or text you to confirm your chair time. A copy was sent to your email.
        </p>
        {hairNeeded && <p className="mt-3 rounded-xl bg-gold/10 p-4 text-sm text-espresso/80">We noted you need hair. Want to reserve it now so it&apos;s ready at your chair?</p>}
        <div className="mt-6 flex flex-wrap gap-3">
          {hairNeeded && <Link href="/shop" className="btn-primary">Reserve Hair & Supplies</Link>}
          <Link href="/" className="btn-outline">Back to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="card p-8">
      <h2 className="font-display text-2xl text-espresso">Request your appointment</h2>
      <p className="mt-2 mb-6 text-sm leading-7 text-espresso/65">Pick a service and a preferred time. We confirm every request by phone or text, usually same day.</p>
      {stepper}

      {step === 1 && (
        <div className="space-y-6">
          <div>
            <label className={label} htmlFor="service">Service</label>
            <select id="service" className={field} value={serviceSlug} onChange={(e) => { setServiceSlug(e.target.value); setBundleSlug(""); }}>
              <option value="">Choose a service…</option>
              {services.map((s) => (
                <option key={s.slug} value={s.slug}>{s.name} · {s.duration} · {s.price}</option>
              ))}
            </select>
          </div>
          <div>
            <p className={label}>Or a Chair + Shelf bundle</p>
            <div className="space-y-3">
              {bundles.map((b) => (
                <label key={b.slug} className={`flex cursor-pointer items-center justify-between gap-3 rounded-xl border p-4 ${bundleSlug === b.slug ? "border-gold bg-gold/10" : "border-espresso/10"}`}>
                  <span className="flex items-center gap-3">
                    <input type="radio" name="bundle" checked={bundleSlug === b.slug} onChange={() => { setBundleSlug(b.slug); setServiceSlug(""); }} />
                    <span>
                      <span className="block font-medium text-espresso">{b.name}</span>
                      <span className="text-xs text-espresso/60">{b.price}</span>
                    </span>
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-clay">{b.tag}</span>
                </label>
              ))}
            </div>
          </div>
          <div>
            <label className={label} htmlFor="stylist">Stylist preference</label>
            <select id="stylist" className={field} value={stylist} onChange={(e) => setStylist(e.target.value)}>
              {stylistOptions.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>
          <button type="button" className="btn-primary disabled:opacity-50" disabled={!serviceSlug && !bundleSlug} onClick={() => setStep(2)}>Continue</button>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-6">
          <div className="rounded-xl bg-ivory p-4 text-sm text-espresso/75">
            <strong className="text-espresso">{selectionName}</strong>
            {service && <> · {service.duration} · {service.price}</>}
            {bundle && <> · {bundle.price}</>}
            <button type="button" className="ml-2 font-semibold text-clay underline" onClick={() => setStep(1)}>Change</button>
          </div>
          <div>
            <p className={label}>Preferred day</p>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
              {dates.map((d) => (
                <button type="button" key={d} onClick={() => { setDate(d); setTime(""); }} className={`rounded-xl border px-3 py-2 text-sm ${date === d ? "border-gold bg-gold/15 font-semibold text-espresso" : "border-espresso/10 text-espresso/75 hover:border-gold"}`}>
                  {prettyDate(d)}
                </button>
              ))}
            </div>
          </div>
          {date && (
            <div>
              <p className={label}>Preferred start time</p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {slots.map((t) => (
                  <button type="button" key={t} onClick={() => setTime(t)} className={`rounded-xl border px-3 py-2 text-sm ${time === t ? "border-gold bg-gold/15 font-semibold text-espresso" : "border-espresso/10 text-espresso/75 hover:border-gold"}`}>
                    {formatTime(t)}
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-espresso/55">Long services (braids, installs) may be scheduled earlier in the day when we confirm.</p>
            </div>
          )}
          <div className="flex gap-3">
            <button type="button" className="btn-outline" onClick={() => setStep(1)}>Back</button>
            <button type="button" className="btn-primary disabled:opacity-50" disabled={!date || !time} onClick={() => setStep(3)}>Continue</button>
          </div>
        </div>
      )}

      {step === 3 && (
        <form onSubmit={submit} className="space-y-4">
          <div className="rounded-xl bg-ivory p-4 text-sm text-espresso/75">
            <strong className="text-espresso">{selectionName}</strong> · {prettyDate(date)} at {formatTime(time)}
            <button type="button" className="ml-2 font-semibold text-clay underline" onClick={() => setStep(2)}>Change</button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div><label className={label} htmlFor="b-name">Full name</label><input id="b-name" required className={field} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} autoComplete="name" /></div>
            <div><label className={label} htmlFor="b-phone">Mobile phone</label><input id="b-phone" required type="tel" className={field} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="tel" placeholder="(585) 555-0123" /></div>
          </div>
          <div><label className={label} htmlFor="b-email">Email</label><input id="b-email" required type="email" className={field} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" /></div>
          <div><label className={label} htmlFor="b-notes">Notes (length, texture, inspiration)</label><textarea id="b-notes" className={`${field} min-h-24`} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
          <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
          {isHairService && (
            <label className="flex items-start gap-3 rounded-xl border border-gold/25 bg-gold/10 p-4 text-sm leading-6 text-espresso/80">
              <input type="checkbox" className="mt-1" checked={hairNeeded} onChange={(e) => setHairNeeded(e.target.checked)} />
              <span><strong className="text-espresso">I need hair for this appointment.</strong> Have bundles, closures, or braiding hair ready at my chair from the in-store shelf ($0 shipping).</span>
            </label>
          )}
          {maintenanceWeeks && (
            <label className="flex items-start gap-3 text-sm leading-6 text-espresso/70">
              <input type="checkbox" className="mt-1" checked={reminderOptIn} onChange={(e) => setReminderOptIn(e.target.checked)} />
              <span>Email me a friendly maintenance reminder about {maintenanceWeeks} weeks after my appointment.</span>
            </label>
          )}
          {error && <p className="text-sm text-red-700" role="alert">{error}</p>}
          <div className="flex gap-3">
            <button type="button" className="btn-outline" onClick={() => setStep(2)}>Back</button>
            <button type="submit" className="btn-primary disabled:opacity-60" disabled={status === "loading"}>{status === "loading" ? "Sending…" : "Request Appointment"}</button>
          </div>
          <p className="text-xs text-espresso/55">Prefer to talk? Call <a className="underline" href={site.phoneHref}>{site.phone}</a>.</p>
        </form>
      )}
    </div>
  );
}

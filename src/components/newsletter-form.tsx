"use client";

import { useState } from "react";

export function NewsletterForm({ tone = "light", source = "website" }: { tone?: "light" | "dark"; source?: string }) {
  const [email, setEmail] = useState("");
  const [walkInAlerts, setWalkInAlerts] = useState(false);
  const [consent, setConsent] = useState(false);
  const [company, setCompany] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "error">("idle");
  const [message, setMessage] = useState("");

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setMessage("");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, source, consent, company, tags: walkInAlerts ? ["newsletter", "walkin-restock-alerts"] : ["newsletter"] }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setStatus("ok");
      setMessage("Thanks! Please check your email to confirm your subscription.");
      setEmail("");
      setWalkInAlerts(false);
      setConsent(false);
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : "Could not subscribe.");
    }
  }

  const inputClass =
    tone === "dark"
      ? "w-full rounded-full border border-white/15 bg-white/5 px-4 py-3 text-sm text-ivory placeholder:text-ivory/35 focus:border-gold focus:outline-none"
      : "w-full rounded-full border border-espresso/15 bg-white px-4 py-3 text-sm text-espresso placeholder:text-espresso/35 focus:border-gold focus:outline-none";
  const muted = tone === "dark" ? "text-ivory/60" : "text-espresso/60";

  return (
    <form onSubmit={onSubmit} className="mt-4 space-y-3">
      <label className="sr-only" htmlFor={`newsletter-${tone}-${source}`}>Email address</label>
      <input
        id={`newsletter-${tone}-${source}`}
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Enter your email"
        className={inputClass}
      />
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={company} onChange={(e) => setCompany(e.target.value)} />
      <label className={`flex items-start gap-3 text-xs leading-5 ${muted}`}>
        <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5" />
        <span>Yes, email me hair tips, offers, and news from Katie&apos;s. I can unsubscribe anytime.</span>
      </label>
      <label className={`flex items-start gap-3 text-xs leading-5 ${muted}`}>
        <input type="checkbox" checked={walkInAlerts} onChange={(e) => setWalkInAlerts(e.target.checked)} className="mt-0.5" />
        <span>Also notify me about same-day walk-in openings & fresh bundle restocks.</span>
      </label>
      <button type="submit" disabled={status === "loading"} className="btn-primary w-full disabled:opacity-60">
        {status === "loading" ? "Joining..." : "Join the List"}
      </button>
      {message && (
        <p className={`text-xs ${status === "error" ? "text-red-300" : tone === "dark" ? "text-gold" : "text-clay"}`} role="status">
          {message}
        </p>
      )}
      <p className={`text-[11px] leading-5 ${tone === "dark" ? "text-ivory/45" : "text-espresso/55"}`}>
        We&apos;ll send a confirmation email first. See our <a href="/privacy" className="underline">privacy policy</a>.
      </p>
    </form>
  );
}

import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Newsletter", robots: { index: false } };

const copy: Record<string, { title: string; body: string }> = {
  confirmed: { title: "You're on the list!", body: "Thanks for confirming. Watch your inbox for hair tips, restocks, and same-day openings." },
  unsubscribed: { title: "You've been unsubscribed.", body: "You won't receive marketing emails from us anymore. You can re-join anytime." },
  invalid: { title: "That link didn't work.", body: "It may have expired or already been used. Try subscribing again from the footer." },
};

export default async function NewsletterStatusPage(props: { searchParams: Promise<{ status?: string }> }) {
  const searchParams = await props.searchParams;
  const c = copy[searchParams.status || ""] ?? copy.invalid;
  return (
    <div className="container-shell py-20">
      <div className="mx-auto max-w-lg card p-8 text-center">
        <p className="eyebrow">Newsletter</p>
        <h1 className="mt-4 font-display text-4xl text-espresso">{c.title}</h1>
        <p className="mt-4 text-sm leading-7 text-espresso/70">{c.body}</p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/book" className="btn-primary">Book Appointment</Link>
          <Link href="/" className="btn-outline">Home</Link>
        </div>
      </div>
    </div>
  );
}

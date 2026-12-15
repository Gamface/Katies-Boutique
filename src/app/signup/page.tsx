import type { Metadata } from "next";
import Link from "next/link";
import { signUpAction } from "@/lib/actions/auth";
import { FormNotice } from "@/components/form-notice";

export const metadata: Metadata = { title: "Create Account", robots: { index: false } };

const field = "w-full rounded-xl border border-espresso/15 bg-white px-4 py-3 text-sm outline-none focus:border-gold";

export default async function SignupPage(props: { searchParams: Promise<{ error?: string }> }) {
  const searchParams = await props.searchParams;
  return (
    <div className="container-shell py-14 sm:py-20">
      <div className="mx-auto max-w-lg card p-8">
        <p className="eyebrow">Customer Account</p>
        <h1 className="mt-4 font-display text-4xl text-espresso">Create account</h1>
        <p className="mt-3 text-sm leading-7 text-espresso/70">Track bookings and pickup orders, save your preferences, and get local offers.</p>
        <FormNotice error={searchParams.error} />
        <form action={signUpAction} className="mt-8 space-y-4">
          <div><label className="mb-2 block text-sm font-medium text-espresso" htmlFor="name">Full name</label><input id="name" name="fullName" required autoComplete="name" className={field} /></div>
          <div><label className="mb-2 block text-sm font-medium text-espresso" htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" className={field} /></div>
          <div><label className="mb-2 block text-sm font-medium text-espresso" htmlFor="password">Password</label><input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" className={field} /></div>
          <label className="flex items-start gap-3 text-sm leading-6 text-espresso/70"><input type="checkbox" name="newsletter" className="mt-1" /> Send me hair tips, promos, and new arrivals. (Optional)</label>
          <button type="submit" className="btn-primary w-full">Create Account</button>
        </form>
        <p className="mt-5 text-sm text-espresso/65">Already have an account? <Link href="/login" className="font-semibold text-clay underline">Sign in</Link></p>
      </div>
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { signInAction } from "@/lib/actions/auth";
import { FormNotice } from "@/components/form-notice";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const metadata: Metadata = { title: "Login", robots: { index: false } };

const field = "w-full rounded-xl border border-espresso/15 bg-white px-4 py-3 text-sm outline-none focus:border-gold";

export default async function LoginPage(props: { searchParams: Promise<{ error?: string; notice?: string; next?: string }> }) {
  const searchParams = await props.searchParams;
  const enabled = isSupabaseConfigured();
  return (
    <div className="container-shell py-14 sm:py-20">
      <div className="mx-auto max-w-lg card p-8">
        <p className="eyebrow">Customer Account</p>
        <h1 className="mt-4 font-display text-4xl text-espresso">Sign in</h1>
        <p className="mt-3 text-sm leading-7 text-espresso/70">View your bookings and pickup orders, and manage your newsletter preferences.</p>
        <FormNotice error={searchParams.error} notice={searchParams.notice || (!enabled ? "Accounts are in demo mode until Supabase is connected." : undefined)} />
        <form action={signInAction} className="mt-8 space-y-4">
          <input type="hidden" name="next" value={searchParams.next || "/account"} />
          <div>
            <label className="mb-2 block text-sm font-medium text-espresso" htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required autoComplete="email" className={field} placeholder="you@example.com" />
          </div>
          <div>
            <label className="mb-2 block text-sm font-medium text-espresso" htmlFor="password">Password</label>
            <input id="password" name="password" type="password" required autoComplete="current-password" className={field} placeholder="••••••••" />
          </div>
          <button type="submit" className="btn-primary w-full">Sign In</button>
        </form>
        <p className="mt-5 text-sm text-espresso/65">No account? <Link href="/signup" className="font-semibold text-clay underline">Create one</Link></p>
      </div>
    </div>
  );
}

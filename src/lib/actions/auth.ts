"use server";

import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getDataProvider } from "@/lib/providers";
import { siteUrl } from "@/lib/providers/email";
import { NEWSLETTER_CONSENT_TEXT } from "@/lib/newsletter";
import { isEmail } from "@/lib/validate";

const NOT_CONFIGURED = "Accounts aren't switched on yet. Please call us to book or reserve.";

function safeNext(value: FormDataEntryValue | null) {
  const next = String(value || "/account");
  return next.startsWith("/") && !next.startsWith("//") ? next : "/account";
}

export async function signInAction(formData: FormData) {
  const next = safeNext(formData.get("next"));
  const supabase = createSupabaseServerClient();
  if (!supabase) redirect(`/login?error=${encodeURIComponent(NOT_CONFIGURED)}`);
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect(`/login?error=${encodeURIComponent("Email or password is incorrect.")}&next=${encodeURIComponent(next)}`);
  redirect(next);
}

export async function signUpAction(formData: FormData) {
  const supabase = createSupabaseServerClient();
  if (!supabase) redirect(`/signup?error=${encodeURIComponent(NOT_CONFIGURED)}`);
  const fullName = String(formData.get("fullName") || "").trim().slice(0, 120);
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const password = String(formData.get("password") || "");
  if (!isEmail(email)) redirect(`/signup?error=${encodeURIComponent("Please enter a valid email address.")}`);
  if (password.length < 8) redirect(`/signup?error=${encodeURIComponent("Password must be at least 8 characters.")}`);

  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { full_name: fullName }, emailRedirectTo: `${siteUrl()}/auth/callback?next=/account` },
  });
  if (error) redirect(`/signup?error=${encodeURIComponent(error.message)}`);

  if (formData.get("newsletter")) {
    await getDataProvider()
      .subscribers.subscribe({ email, source: "signup", tags: ["newsletter", "signup"], consentText: NEWSLETTER_CONSENT_TEXT })
      .catch((e) => console.error("[signup] newsletter opt-in failed", e));
  }
  redirect(`/login?notice=${encodeURIComponent("Check your email to confirm your account, then sign in.")}`);
}

export async function signOutAction() {
  const supabase = createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/");
}

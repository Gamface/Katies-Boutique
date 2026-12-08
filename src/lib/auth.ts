import "server-only";
import { redirect } from "next/navigation";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type Role = "customer" | "staff" | "admin";
export type SessionUser = { id: string; email: string; fullName: string | null; role: Role; demo: boolean };

/** Demo mode = no Supabase env. Admin is only reachable in demo mode outside production, or with ALLOW_DEMO_ADMIN=true. */
export function demoAdminAllowed() {
  return !isSupabaseConfigured() && (process.env.NODE_ENV !== "production" || process.env.ALLOW_DEMO_ADMIN === "true");
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase.from("profiles").select("full_name, role").eq("id", user.id).maybeSingle();
  return {
    id: user.id,
    email: (user.email || "").toLowerCase(),
    fullName: profile?.full_name ?? (user.user_metadata?.full_name as string | undefined) ?? null,
    role: (profile?.role as Role) ?? "customer",
    demo: false,
  };
}

export async function requireUser(next = "/account"): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(next)}`);
  return user;
}

/** Use at the top of every /admin page and admin server action. */
export async function requireStaff(next = "/admin"): Promise<SessionUser> {
  if (demoAdminAllowed()) return { id: "demo", email: "demo@localhost", fullName: "Demo Admin", role: "admin", demo: true };
  if (!isSupabaseConfigured()) redirect("/login?error=" + encodeURIComponent("Admin requires Supabase to be configured."));
  const user = await requireUser(next);
  if (user.role !== "staff" && user.role !== "admin") redirect("/account?error=" + encodeURIComponent("Staff access required."));
  return user;
}

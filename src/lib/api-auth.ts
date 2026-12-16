import "server-only";
import { getSessionUser, demoAdminAllowed } from "@/lib/auth";

/** For route handlers: true when the caller is signed-in staff (or demo admin in dev). */
export async function isStaffRequest() {
  if (demoAdminAllowed()) return true;
  const user = await getSessionUser();
  return Boolean(user && (user.role === "staff" || user.role === "admin"));
}

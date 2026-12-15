import { site } from "@/lib/site";
import { bundles, services } from "@/lib/data";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const SLOT_MINUTES = 30;
export const BOOKING_WINDOW_DAYS = 90;
export const stylistOptions = ["No preference", "Mrs. Katie", "Alexis"] as const;

/** Parses YYYY-MM-DD as a local calendar date (no timezone shift). */
export function parseDate(value: string) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

export function formatDate(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

/** Start times customers can request on a date, based on opening hours in site.ts. */
export function slotsForDate(value: string): string[] {
  const d = parseDate(value);
  if (!d) return [];
  const day = DAY_NAMES[d.getDay()];
  const hours = site.hours.find((h) => h.dayOfWeek.includes(day));
  if (!hours || !hours.opens || !hours.closes) return [];
  const out: string[] = [];
  // Last start time is 1 hour before close; long services are confirmed by staff.
  for (let t = toMinutes(hours.opens); t <= toMinutes(hours.closes) - 60; t += SLOT_MINUTES) {
    out.push(`${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`);
  }
  return out;
}

export function isBookableDate(value: string, today = new Date()) {
  const d = parseDate(value);
  if (!d) return false;
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const end = new Date(start);
  end.setDate(end.getDate() + BOOKING_WINDOW_DAYS);
  return d >= start && d <= end && slotsForDate(value).length > 0;
}

/** Next N open dates, for the date picker. */
export function upcomingOpenDates(count = 21, from = new Date()) {
  const out: string[] = [];
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  for (let i = 0; i <= BOOKING_WINDOW_DAYS && out.length < count; i++) {
    const s = formatDate(d);
    if (slotsForDate(s).length) out.push(s);
    d.setDate(d.getDate() + 1);
  }
  return out;
}

export function formatTime(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, "0")} ${suffix}`;
}

/** Resolves what the client picked (a service or a bundle) to a name + maintenance interval. */
export function resolveSelection(serviceSlug: string | null, bundleSlug: string | null) {
  if (bundleSlug) {
    const b = bundles.find((x) => x.slug === bundleSlug);
    if (b) return { serviceSlug: null, serviceName: b.name, bundleName: b.name, maintenanceWeeks: b.maintenanceWeeks ?? null, hairService: true };
  }
  if (serviceSlug) {
    const s = services.find((x) => x.slug === serviceSlug);
    if (s) return { serviceSlug: s.slug, serviceName: s.name, bundleName: null, maintenanceWeeks: s.maintenanceWeeks ?? null, hairService: s.category === "sewins" || s.category === "braids" };
  }
  return null;
}

/** Follow-up reminder date: appointment date + maintenance weeks, at 10:00 local salon time (approximate, UTC-5). */
export function followUpDueAt(preferredDate: string, maintenanceWeeks: number | null) {
  if (!maintenanceWeeks) return null;
  const d = parseDate(preferredDate);
  if (!d) return null;
  d.setDate(d.getDate() + maintenanceWeeks * 7);
  return `${formatDate(d)}T15:00:00.000Z`;
}

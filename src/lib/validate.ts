export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) && v.length <= 254;

export function str(v: unknown, max = 500): string {
  return String(v ?? "").trim().slice(0, max);
}

export function optStr(v: unknown, max = 500): string | null {
  const s = str(v, max);
  return s ? s : null;
}

export function phone(v: unknown): string | null {
  const s = str(v, 32);
  if (!s) return null;
  const digits = s.replace(/\D/g, "");
  return digits.length >= 10 && digits.length <= 15 ? s : null;
}

/** Honeypot: real users never fill the hidden "company" field. */
export function isBot(body: Record<string, unknown>) {
  return Boolean(body && typeof body.company === "string" && body.company.trim());
}

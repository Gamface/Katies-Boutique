import { describe, expect, it } from "vitest";
import { parseDate } from "@/lib/dates";

describe("parseDate", () => {
  it("reads YYYY-MM-DD as a local date", () => {
    const d = parseDate("2026-12-15");
    expect(d && [d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2026, 11, 15]);
  });
  it("rejects other formats and impossible dates", () => {
    expect(parseDate("12/15/2026")).toBeNull();
    expect(parseDate("2026-02-31")).toBeNull();
    expect(parseDate("")).toBeNull();
  });
});

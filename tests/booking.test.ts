import { describe, expect, it } from "vitest";
import { followUpDueAt, isBookableDate, resolveSelection, slotsForDate, upcomingOpenDates } from "@/lib/booking";

describe("booking slots", () => {
  it("has no slots on Sunday or Monday", () => {
    expect(slotsForDate("2026-12-13")).toEqual([]); // Sunday
    expect(slotsForDate("2026-12-14")).toEqual([]); // Monday
  });
  it("uses Tue-Fri 10-5 and Sat 9-3 hours, last start 1h before close", () => {
    const tue = slotsForDate("2026-12-15");
    expect(tue[0]).toBe("10:00");
    expect(tue.at(-1)).toBe("16:00");
    const sat = slotsForDate("2026-12-12");
    expect(sat[0]).toBe("09:00");
    expect(sat.at(-1)).toBe("14:00");
  });
  it("only books open days inside the 90-day window", () => {
    const today = new Date(2026, 11, 8);
    expect(isBookableDate("2026-12-12", today)).toBe(true);
    expect(isBookableDate("2026-12-07", today)).toBe(false); // past
    expect(isBookableDate("2026-12-13", today)).toBe(false); // closed
    expect(isBookableDate("2027-06-01", today)).toBe(false); // too far
    expect(isBookableDate("not-a-date", today)).toBe(false);
  });
  it("lists upcoming open dates", () => {
    const dates = upcomingOpenDates(5, new Date(2026, 11, 8));
    expect(dates).toEqual(["2026-12-08", "2026-12-09", "2026-12-10", "2026-12-11", "2026-12-12"]);
  });
});

describe("selection + follow-ups", () => {
  it("resolves services and bundles", () => {
    expect(resolveSelection("traditional-sew-in", null)).toMatchObject({ serviceName: "Traditional Sew-In", maintenanceWeeks: 6, hairService: true });
    expect(resolveSelection(null, "braid-and-glow-package")).toMatchObject({ bundleName: "The Braid & Glow Package", maintenanceWeeks: 6 });
    expect(resolveSelection("nope", null)).toBeNull();
  });
  it("computes the maintenance reminder date", () => {
    expect(followUpDueAt("2026-12-12", 6)).toBe("2027-01-23T15:00:00.000Z");
    expect(followUpDueAt("2026-12-12", null)).toBeNull();
  });
});

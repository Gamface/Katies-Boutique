import { describe, expect, it } from "vitest";
import { isBot, isEmail, phone } from "@/lib/validate";

describe("validation", () => {
  it("checks emails", () => {
    expect(isEmail("a@b.co")).toBe(true);
    expect(isEmail("nope")).toBe(false);
    expect(isEmail("a@b")).toBe(false);
  });
  it("checks phone numbers", () => {
    expect(phone("(585) 342-0100")).toBe("(585) 342-0100");
    expect(phone("12345")).toBeNull();
  });
  it("flags the honeypot", () => {
    expect(isBot({ company: "spam inc" })).toBe(true);
    expect(isBot({ company: "" })).toBe(false);
  });
});

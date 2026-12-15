import { describe, expect, it } from "vitest";
import { memoryProvider as db } from "@/lib/providers/memory";

describe("memory provider", () => {
  it("runs newsletter double opt-in and unsubscribe", async () => {
    const { confirmToken, subscriber } = await db.subscribers.subscribe({ email: "Test@Example.com", source: "test", tags: ["newsletter"], consentText: "ok" });
    expect(subscriber.email).toBe("test@example.com");
    expect(subscriber.status).toBe("pending_confirmation");
    expect(confirmToken).toBeTruthy();
    const confirmed = await db.subscribers.confirm(confirmToken!);
    expect(confirmed?.status).toBe("active");
    expect(await db.subscribers.confirm(confirmToken!)).toBeNull(); // token is single-use
    expect(await db.subscribers.unsubscribe("test@example.com")).toBe(true);
    expect((await db.subscribers.stats()).unsubscribed).toBe(1);
  });

  it("creates bookings, links customers and finds due follow-ups", async () => {
    const b = await db.bookings.create({
      customer: { email: "client@example.com", fullName: "Client", phone: "5855550123" },
      serviceSlug: "traditional-sew-in", serviceName: "Traditional Sew-In", bundleName: null, stylistPreference: null,
      preferredDate: "2026-12-12", preferredTime: "10:00", notes: null, hairNeeded: true, reminderOptIn: true,
      maintenanceWeeks: 6, followUpDueAt: "2027-01-23T15:00:00.000Z",
    });
    expect(b.status).toBe("requested");
    expect((await db.customers.list({ search: "client@" })).length).toBe(1);
    expect(await db.bookings.dueFollowUps(new Date("2027-01-01"))).toHaveLength(0);
    expect(await db.bookings.dueFollowUps(new Date("2027-02-01"))).toHaveLength(1);
    await db.bookings.markFollowUpSent(b.id);
    expect(await db.bookings.dueFollowUps(new Date("2027-02-01"))).toHaveLength(0);
  });

  it("hides drafts from the public blog", async () => {
    await db.blog.create({ slug: "agent-draft", title: "Draft", excerpt: "", date: "2026-12-08", author: "Agent", status: "draft", tags: [], body: ["x"], source: "agent" });
    expect(await db.blog.getBySlug("agent-draft")).toBeNull();
    expect(await db.blog.getBySlug("agent-draft", { includeUnpublished: true })).not.toBeNull();
    expect((await db.blog.listPublished()).every((p) => p.status === "published")).toBe(true);
  });
});

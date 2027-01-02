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

  it("creates pickup orders, links customers and lets staff update them", async () => {
    const o = await db.orders.create({
      customer: { email: "Client@Example.com", fullName: "Client", phone: "5855550123" },
      pickupDate: "2026-12-19", notes: null,
      items: [{ productSlug: "brazilian-body-wave-bundles", name: "100% Human Hair Bundles", quantity: 2, variant: "22 in", priceLabel: "From $79" }],
    });
    expect(o.status).toBe("reserved");
    expect(o.customerEmail).toBe("client@example.com");
    expect((await db.customers.list({ search: "client@" })).length).toBe(1);
    expect(await db.orders.listForEmail("CLIENT@example.com")).toHaveLength(1);
    expect((await db.orders.updateStatus(o.id, "ready"))?.status).toBe("ready");
  });

  it("lowers stock with each order and puts it back when cancelled", async () => {
    const slug = "hot-tools";
    const stock = async () => (await db.products.getBySlug(slug))?.stock;
    const order = (...quantities: number[]) => db.orders.create({ customer: { email: "stock@example.com" }, pickupDate: null, notes: null, items: quantities.map((quantity) => ({ productSlug: slug, name: "Hot Tools", quantity, variant: null, priceLabel: null })) });
    await db.products.update(slug, { stock: 3 });
    await expect(order(2, 2)).rejects.toMatchObject({ short: [{ slug, left: 3 }] });
    const o = await order(1, 1);
    expect(await stock()).toBe(1);
    await db.orders.updateStatus(o.id, "cancelled");
    await db.orders.updateStatus(o.id, "cancelled");
    expect(await stock()).toBe(3);
    await db.orders.updateStatus(o.id, "reserved");
    await db.orders.updateStatus(o.id, "picked_up");
    expect(await stock()).toBe(1);
    await db.products.update(slug, { stock: null });
    await order(20);
    expect(await stock()).toBeNull();
  });

  it("answers the daily database ping", async () => {
    await expect(db.ping()).resolves.toBeUndefined();
  });

  it("hides drafts from the public blog", async () => {
    await db.blog.create({ slug: "agent-draft", title: "Draft", excerpt: "", date: "2026-12-08", author: "Agent", status: "draft", tags: [], body: ["x"], source: "agent" });
    expect(await db.blog.getBySlug("agent-draft")).toBeNull();
    expect(await db.blog.getBySlug("agent-draft", { includeUnpublished: true })).not.toBeNull();
    expect((await db.blog.listPublished()).every((p) => p.status === "published")).toBe(true);
  });
});

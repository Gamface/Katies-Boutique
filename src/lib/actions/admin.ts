"use server";

import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { bookingStatuses, getDataProvider, orderStatuses, type BookingStatus, type OrderStatus } from "@/lib/providers";

export async function updateBookingStatusAction(formData: FormData) {
  const user = await requireStaff();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "") as BookingStatus;
  if (!id || !bookingStatuses.includes(status)) return;
  const db = getDataProvider();
  await db.bookings.updateStatus(id, status);
  await db.audit.log({ actorType: "staff", actorId: user.id, action: `booking.${status}`, entity: "booking", entityId: id });
  revalidatePath("/admin/bookings");
}

export async function updateOrderStatusAction(formData: FormData) {
  const user = await requireStaff();
  const id = String(formData.get("id") || "");
  const status = String(formData.get("status") || "") as OrderStatus;
  if (!id || !orderStatuses.includes(status)) return;
  const db = getDataProvider();
  await db.orders.updateStatus(id, status);
  await db.audit.log({ actorType: "staff", actorId: user.id, action: `order.${status}`, entity: "order", entityId: id });
  revalidatePath("/admin/orders");
}

export async function publishPostAction(formData: FormData) {
  const user = await requireStaff();
  const slug = String(formData.get("slug") || "");
  if (!slug) return;
  const db = getDataProvider();
  await db.blog.update(slug, { status: "published" });
  await db.audit.log({ actorType: "staff", actorId: user.id, action: "blog.publish", entity: "blog_post", entityId: slug });
  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  revalidatePath(`/blog/${slug}`);
}

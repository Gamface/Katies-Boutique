import type { BlogPost } from "@/lib/blog";

export type SubscriberStatus = "pending_confirmation" | "active" | "unsubscribed";
export type BookingStatus = "requested" | "confirmed" | "completed" | "cancelled" | "no_show";
export type OrderStatus = "reserved" | "ready" | "picked_up" | "cancelled";

export const bookingStatuses: BookingStatus[] = ["requested", "confirmed", "completed", "cancelled", "no_show"];
export const orderStatuses: OrderStatus[] = ["reserved", "ready", "picked_up", "cancelled"];

export type Customer = {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  tags: string[];
  notes: string | null;
  source: string | null;
  createdAt: string;
  lastVisitAt: string | null;
};

export type CustomerInput = { email: string; fullName?: string | null; phone?: string | null; tags?: string[]; source?: string };

export type Subscriber = {
  id: string;
  email: string;
  status: SubscriberStatus;
  source: string;
  tags: string[];
  consentAt: string;
  consentText: string;
  confirmedAt: string | null;
  unsubscribedAt: string | null;
};

export type SubscribeResult = { subscriber: Subscriber; confirmToken: string | null; created: boolean };

export type Booking = {
  id: string;
  customerId: string;
  customerName: string | null;
  customerEmail: string | null;
  customerPhone: string | null;
  serviceSlug: string | null;
  serviceName: string;
  bundleName: string | null;
  stylistPreference: string | null;
  preferredDate: string; // YYYY-MM-DD
  preferredTime: string; // HH:MM (24h)
  status: BookingStatus;
  notes: string | null;
  hairNeeded: boolean;
  reminderOptIn: boolean;
  maintenanceWeeks: number | null;
  followUpDueAt: string | null;
  followUpSentAt: string | null;
  createdAt: string;
};

export type BookingInput = {
  customer: CustomerInput;
  serviceSlug: string | null;
  serviceName: string;
  bundleName: string | null;
  stylistPreference: string | null;
  preferredDate: string;
  preferredTime: string;
  notes: string | null;
  hairNeeded: boolean;
  reminderOptIn: boolean;
  maintenanceWeeks: number | null;
  followUpDueAt: string | null;
};

export type OrderItem = { productSlug: string; name: string; quantity: number; variant: string | null; priceLabel: string | null };

export type Order = {
  id: string;
  customerId: string;
  customerName: string | null;
  customerEmail: string | null;
  customerPhone: string | null;
  status: OrderStatus;
  pickupDate: string | null;
  notes: string | null;
  items: OrderItem[];
  createdAt: string;
};

export type OrderInput = { customer: CustomerInput; pickupDate: string | null; notes: string | null; items: OrderItem[] };

export type AuditEntry = { actorType: "agent" | "staff" | "system" | "customer"; actorId: string | null; action: string; entity: string; entityId: string | null; payload?: unknown };

export type AgentKey = { id: string; name: string; scopes: string[] };

export interface DataProvider {
  readonly name: "supabase" | "memory";
  customers: {
    upsertByEmail(input: CustomerInput): Promise<Customer>;
    list(opts?: { search?: string; limit?: number }): Promise<Customer[]>;
  };
  subscribers: {
    subscribe(input: { email: string; source: string; tags: string[]; consentText: string; consentIp?: string | null }): Promise<SubscribeResult>;
    confirm(token: string): Promise<Subscriber | null>;
    unsubscribe(email: string): Promise<boolean>;
    list(opts?: { status?: SubscriberStatus; limit?: number }): Promise<Subscriber[]>;
    stats(): Promise<Record<SubscriberStatus, number>>;
  };
  bookings: {
    create(input: BookingInput): Promise<Booking>;
    list(opts?: { status?: BookingStatus; limit?: number }): Promise<Booking[]>;
    listForEmail(email: string): Promise<Booking[]>;
    updateStatus(id: string, status: BookingStatus): Promise<Booking | null>;
    dueFollowUps(now: Date): Promise<Booking[]>;
    markFollowUpSent(id: string): Promise<void>;
  };
  orders: {
    create(input: OrderInput): Promise<Order>;
    list(opts?: { status?: OrderStatus; limit?: number }): Promise<Order[]>;
    listForEmail(email: string): Promise<Order[]>;
    updateStatus(id: string, status: OrderStatus): Promise<Order | null>;
  };
  blog: {
    listPublished(): Promise<BlogPost[]>;
    list(opts?: { status?: BlogPost["status"] }): Promise<BlogPost[]>;
    getBySlug(slug: string, opts?: { includeUnpublished?: boolean }): Promise<BlogPost | null>;
    create(post: BlogPost): Promise<BlogPost>;
    update(slug: string, patch: Partial<BlogPost>): Promise<BlogPost | null>;
  };
  agentKeys: {
    verify(rawKey: string): Promise<AgentKey | null>;
  };
  audit: {
    log(entry: AuditEntry): Promise<void>;
  };
}

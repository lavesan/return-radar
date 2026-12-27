import { returnDeadline, statutoryFallback, type ReturnPolicy } from "@repo/shared";
import { receiptStore } from "./receipt-store";
import type { StoredReceipt } from "./storage";

export const SEEDED_KEY = "return-radar:seeded";
export const SEED_ID_PREFIX = "seed-";

/**
 * The author's five most recent Mercado Livre orders (read from their own account on 2026-12-27; only product names, prices
 * and dates — no address, card or order numbers). First-time visitors start with these so the app is never an empty screen.
 * Prices are what was actually paid; where an order had a discount spread over two items (order of 25/12: R$ 223.66 for
 * both) it is split in proportion to the list prices.
 */
const RECENT_ORDERS: Omit<Order, "store" | "policy">[] = [
  { purchasedAt: "2026-12-26", items: [["Palo Santo Incense - Single (2 units)", 3800], ["Ananda Natural Frankincense Incense, 5-Box Kit", 3500]] },
  { purchasedAt: "2026-12-25", items: [["Philips Series 1000 NT1620 Trimmer, Black", 8815], ["Portable Vacuum Diamond Peeling Microdermabrasion", 13551]] },
  { purchasedAt: "2026-12-25", items: [["Dover Roll Non-Stick Baking Paper 3 m x 40 cm", 2299]] },
  { purchasedAt: "2026-12-17", items: [["Tasty Whey 3w Gourmet 900g Strawberry Milkshake", 21500], ["Tasty Whey 3w Gourmet Adaptogen 900g Swiss Chocolate", 21200]] },
  { purchasedAt: "2026-12-16", items: [["Universal Waterproof Cover With Floating Buoy", 8990]] },
];

const signature = (r?: StoredReceipt) => JSON.stringify(r?.items.map((i) => [i.name, i.windowDays, i.policySource, i.deadline]));

type Order = { store: string; purchasedAt: string; items: [name: string, priceCents: number][]; policy: ReturnPolicy };

/**
 * Sample purchases from stores Pricemend covers, so a visitor sees what real answers look like (a plain window, a holiday
 * extension, a confirmed policy, a store with no deadline). The policies are Pricemend's own `/v1/deadline` answers, captured
 * on 2026-12-27 for these exact purchase dates — kept as data so opening the app costs no API calls.
 */
const PRICEMEND_ORDERS: Order[] = [
  { store: "Apple", purchasedAt: "2026-12-15", items: [["AirPods Pro", 24900]], policy: { windowDays: 14, deadline: "2026-12-29", source: "pricemend", confidence: "confirmed", note: "Apple Store's policy according to Pricemend (source: confirmed)." } },
  { store: "Best Buy", purchasedAt: "2026-12-10", items: [["27-inch 4K monitor", 32999], ["Mechanical keyboard", 8999]], policy: { windowDays: 15, deadline: "2027-01-15", source: "pricemend", confidence: "confirmed", note: "Best Buy's policy according to Pricemend (source: confirmed). Holiday extension: purchases 2026-10-30 to 2026-12-31 can be returned until 2027-01-15." } },
  { store: "Nike", purchasedAt: "2026-12-12", items: [["Pegasus 41 running shoes", 13000]], policy: { windowDays: 60, deadline: "2027-02-10", source: "pricemend", confidence: "estimated", note: "Nike's policy according to Pricemend (source: sourced)." } },
  { store: "Target", purchasedAt: "2026-12-18", items: [["Wireless headphones", 4999], ["Cookware set", 8900]], policy: { windowDays: 90, deadline: "2027-03-18", source: "pricemend", confidence: "estimated", note: "Target's policy according to Pricemend (source: sourced)." } },
  { store: "Nordstrom", purchasedAt: "2026-12-20", items: [["Wool coat", 16800]], policy: { windowDays: null, deadline: null, source: "pricemend", confidence: "estimated", note: "Nordstrom states no return deadline — no cut-off date." } },
];

export function recentPurchases(): StoredReceipt[] {
  const statutory = statutoryFallback(); // Brazil is outside Pricemend's coverage, so Mercado Livre carries the statutory estimate
  const orders: Order[] = [...RECENT_ORDERS.map((o) => ({ ...o, store: "Mercado Livre", policy: { ...statutory, deadline: returnDeadline(o.purchasedAt, statutory.windowDays) } })), ...PRICEMEND_ORDERS];
  return orders.map((order, index) => ({
    id: `${SEED_ID_PREFIX}${index + 1}`,
    store: order.store,
    purchasedAt: order.purchasedAt,
    createdAt: `${order.purchasedAt}T12:00:00.000Z`,
    items: order.items.map(([name, priceCents], n) => ({
      id: `${SEED_ID_PREFIX}${index + 1}-${n + 1}`,
      name,
      priceCents,
      windowDays: order.policy.windowDays,
      deadline: order.policy.deadline ?? null,
      policySource: order.policy.source,
      policyConfidence: order.policy.confidence,
      policyNote: order.policy.note,
    })),
  }));
}

/** Seeds once per browser: only when nothing is stored and it has not been seeded before (deleting everything stays deleted). */
export function seedIfFirstVisit(): boolean {
  try {
    const current = receiptStore.getSnapshot();
    const onlySeed = current.length > 0 && current.every((r) => r.id.startsWith(SEED_ID_PREFIX));
    if (onlySeed) {
      // Refresh stale built-in copies (e.g. after a wording update) without restoring ones the visitor deleted.
      const fresh = new Map(recentPurchases().map((r) => [r.id, r]));
      const stale = current.some((r) => signature(r) !== signature(fresh.get(r.id)));
      if (!stale) return false;
      receiptStore.write(current.map((r) => fresh.get(r.id) ?? r));
      return true;
    }
    if (localStorage.getItem(SEEDED_KEY) || current.length > 0) return false;
    localStorage.setItem(SEEDED_KEY, "1");
  } catch {
    return false;
  }
  receiptStore.write(recentPurchases());
  return true;
}

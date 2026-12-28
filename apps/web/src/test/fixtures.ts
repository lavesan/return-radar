import { newId, type StoredReceipt } from "@/modules/receipts/lib/storage";
import { STORAGE_KEY } from "@/modules/receipts/lib/storage";
import type { ReceiptItem } from "@/modules/receipts/lib/types";

export const makeItem = (over: Partial<ReceiptItem> = {}): ReceiptItem => ({
  id: "i1",
  receiptId: "r1",
  name: "Pegasus sneakers",
  priceCents: 59990,
  currency: "USD",
  store: "Centauro",
  purchasedAt: "2026-12-20",
  windowDays: 30,
  deadline: "2027-01-19",
  daysLeft: 25,
  policySource: "mock",
  policyConfidence: "estimated",
  policyNote: "Demo deadline.",
  ...over,
});

interface SeedItem {
  name: string;
  priceCents: number;
  deadline: string | null;
  windowDays?: number | null;
}

/** Puts receipts straight into the browser storage, the way a returning visitor would have them. */
export function seedReceipts(receipts: { store: string; purchasedAt: string; items: SeedItem[] }[]): StoredReceipt[] {
  const stored: StoredReceipt[] = receipts.map((r) => ({
    id: newId(),
    store: r.store,
    purchasedAt: r.purchasedAt,
    createdAt: "2026-12-20T10:00:00.000Z",
    items: r.items.map((i) => ({
      id: newId(),
      name: i.name,
      priceCents: i.priceCents,
      currency: "USD",
      windowDays: i.windowDays ?? 7,
      deadline: i.deadline,
      policySource: "mock",
      policyConfidence: "estimated",
      policyNote: null,
    })),
  }));
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stored));
  return stored;
}

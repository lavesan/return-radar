import { daysLeft, toUsdCents } from "@repo/shared";
import { z } from "zod";
import type { Receipt, ReceiptItem } from "./types";

export const STORAGE_KEY = "return-radar:v1";

const storedItem = z.object({
  id: z.string(),
  name: z.string(),
  priceCents: z.number().int().nonnegative(),
  currency: z.string().default("USD"),
  windowDays: z.number().int().nullable(),
  deadline: z.string().nullable(),
  policySource: z.string(),
  policyConfidence: z.string(),
  policyNote: z.string().nullable(),
});

const storedReceipt = z.object({
  id: z.string(),
  store: z.string(),
  purchasedAt: z.string(),
  createdAt: z.string(),
  items: z.array(storedItem),
});

export type StoredReceipt = z.infer<typeof storedReceipt>;

/** Anything unreadable (first visit, hand-edited, older shape) is an empty list — never a crash. */
export function parseStored(raw: string | null): StoredReceipt[] {
  if (!raw) return [];
  try {
    const parsed = z.array(storedReceipt).safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

export function newId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function toReceipt(stored: StoredReceipt, today: string): Receipt {
  return {
    id: stored.id,
    store: stored.store,
    purchasedAt: stored.purchasedAt,
    createdAt: stored.createdAt,
    items: stored.items.map((item) => ({
      ...item,
      // Everything is shown in dollars: older saved items in another currency are converted when read.
      priceCents: toUsdCents(item.priceCents, item.currency),
      currency: "USD",
      receiptId: stored.id,
      store: stored.store,
      purchasedAt: stored.purchasedAt,
      daysLeft: daysLeft(item.deadline, today),
    })) as ReceiptItem[],
  };
}

/** Every item of every receipt: soonest deadline first, unknown deadlines last, ties by name. */
export function toItems(receipts: StoredReceipt[], today: string): ReceiptItem[] {
  return receipts
    .flatMap((r) => toReceipt(r, today).items)
    .sort((a, b) => {
      if (a.deadline === b.deadline) return a.name.localeCompare(b.name);
      if (a.deadline === null) return 1;
      if (b.deadline === null) return -1;
      return a.deadline < b.deadline ? -1 : 1;
    });
}

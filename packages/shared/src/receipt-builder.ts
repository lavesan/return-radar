import { returnDeadline } from "./deadline";
import { toUsdCents } from "./format";
import type { ReturnPolicy } from "./policy";
import { parseReceiptText } from "./receipt-parser";

export interface ItemRow {
  name: string;
  priceCents: number;
  currency: string;
  windowDays: number | null;
  /** ISO date or null. */
  deadline: string | null;
  policySource: string;
  policyConfidence: string;
  policyNote: string | null;
}

/**
 * Turns pasted receipt text + the store's resolved policy into the rows to store. Pure: no I/O, no clock.
 * A receipt where no line parses as an item yields no rows — the caller turns that into a user-facing error.
 */
export function buildItemRows(text: string, purchasedAt: string, policy: ReturnPolicy): ItemRow[] {
  const parsed = parseReceiptText(text);
  const deadline = policy.deadline !== undefined ? policy.deadline : returnDeadline(purchasedAt, policy.windowDays);
  return parsed.items.map((item) => ({
    name: item.name,
    priceCents: toUsdCents(item.priceCents, parsed.currency),
    currency: "USD",
    windowDays: policy.windowDays,
    deadline,
    policySource: policy.source,
    policyConfidence: policy.confidence,
    policyNote: policy.note,
  }));
}

import { SOON_DAYS, urgencyOf } from "@repo/shared";
import type { ReceiptItem } from "./types";

export type DeadlineFilter = "todos" | "7dias" | "vencidos";

export const FILTERS: DeadlineFilter[] = ["todos", "7dias", "vencidos"];

export function parseFilter(value: string | null): DeadlineFilter {
  return FILTERS.includes(value as DeadlineFilter) ? (value as DeadlineFilter) : "todos";
}

const isOpen = (i: ReceiptItem) => i.daysLeft !== null && i.daysLeft >= 0;

export function filterItems(items: ReceiptItem[], filter: DeadlineFilter): ReceiptItem[] {
  if (filter === "7dias") return items.filter((i) => i.daysLeft !== null && i.daysLeft >= 0 && i.daysLeft <= 7);
  if (filter === "vencidos") return items.filter((i) => i.daysLeft !== null && i.daysLeft < 0);
  return items;
}

export interface DeadlineSummary {
  total: number;
  open: number;
  within7: number;
  expired: number;
  /** Sum of the prices of items still returnable. */
  openValueCents: number;
  /** Days until the soonest open deadline, or null when none is open. */
  nextInDays: number | null;
  nextName: string | null;
}

export function summarize(items: ReceiptItem[]): DeadlineSummary {
  const open = items.filter(isOpen);
  const next = open.reduce<ReceiptItem | null>((best, i) => (best === null || (i.daysLeft ?? 0) < (best.daysLeft ?? 0) ? i : best), null);
  return {
    total: items.length,
    open: open.length,
    within7: open.filter((i) => (i.daysLeft ?? 0) <= 7).length,
    expired: items.filter((i) => i.daysLeft !== null && i.daysLeft < 0).length,
    openValueCents: open.reduce((sum, i) => sum + i.priceCents, 0),
    nextInDays: next?.daysLeft ?? null,
    nextName: next?.name ?? null,
  };
}

/** How many open items are in the `soon`/`urgent` tiers (used for the nav badge). */
export function attentionCount(items: ReceiptItem[]): number {
  return items.filter((i) => {
    const u = urgencyOf(i.daysLeft);
    return u === "urgent" || (u === "soon" && (i.daysLeft ?? SOON_DAYS) <= 7);
  }).length;
}

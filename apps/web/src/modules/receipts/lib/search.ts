import type { Receipt, ReceiptItem } from "./types";

const normalize = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Every word of the query must appear somewhere in the haystack (accents and case ignored). An empty query matches everything. */
export function matchesQuery(haystack: string, query: string): boolean {
  const words = normalize(query).split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  const text = normalize(haystack);
  return words.every((w) => text.includes(w));
}

export const searchItems = (items: ReceiptItem[], query: string) => items.filter((i) => matchesQuery(`${i.name} ${i.store}`, query));

export const searchReceipts = (receipts: Receipt[], query: string) =>
  receipts.filter((r) => matchesQuery(`${r.store} ${r.items.map((i) => i.name).join(" ")}`, query));

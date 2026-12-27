"use client";

import { todayIso } from "@repo/shared";
import { useMemo, useSyncExternalStore } from "react";
import { receiptStore } from "../lib/receipt-store";
import { toItems, toReceipt } from "../lib/storage";
import type { Receipt, ReceiptItem } from "../lib/types";

function useStored() {
  return useSyncExternalStore(receiptStore.subscribe, receiptStore.getSnapshot, receiptStore.getServerSnapshot);
}

/** Every receipt, newest purchase first. `null` until the browser storage has been read. */
export function useReceipts(): Receipt[] | null {
  const stored = useStored();
  return useMemo(() => {
    if (!stored) return null;
    const today = todayIso();
    return [...stored].sort((a, b) => (a.purchasedAt < b.purchasedAt ? 1 : -1)).map((r) => toReceipt(r, today));
  }, [stored]);
}

/** Every item, soonest deadline first. `null` until the browser storage has been read. */
export function useItems(): ReceiptItem[] | null {
  const stored = useStored();
  return useMemo(() => (stored ? toItems(stored, todayIso()) : null), [stored]);
}

"use client";

import { receiptStore } from "../lib/receipt-store";

export function useRemoveReceipt() {
  return (id: string) => receiptStore.remove(id);
}

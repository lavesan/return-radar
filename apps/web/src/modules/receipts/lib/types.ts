export interface ReceiptItem {
  id: string;
  receiptId: string;
  name: string;
  priceCents: number;
  /** ISO 4217 code, e.g. `USD`, `BRL`. */
  currency: string;
  store: string;
  /** `YYYY-MM-DD`. */
  purchasedAt: string;
  windowDays: number | null;
  /** Last return day, `YYYY-MM-DD`. */
  deadline: string | null;
  /** 0 = last day, negative = expired, null = no deadline known. */
  daysLeft: number | null;
  policySource: "mock" | "pricemend" | "statutory" | "store" | string;
  policyConfidence: "confirmed" | "estimated" | string;
  policyNote: string | null;
}

export interface Receipt {
  id: string;
  store: string;
  purchasedAt: string;
  createdAt: string;
  items: ReceiptItem[];
}

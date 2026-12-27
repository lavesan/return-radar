/** Where a return window came from, and how much to trust it. */
export type PolicySource = "mock" | "pricemend" | "statutory" | "store";
export type PolicyConfidence = "confirmed" | "estimated";

export interface ReturnPolicy {
  /** Days after purchase the item can still be returned; `null` = no window published. */
  windowDays: number | null;
  source: PolicySource;
  confidence: PolicyConfidence;
  /** Exact last return day (`YYYY-MM-DD`) when the provider computed it itself (seasonal extensions…). `undefined` = derive it from purchase date + `windowDays`. */
  deadline?: string | null;
  /** A short sentence quoting/explaining the rule (shown in the item panel). */
  note: string | null;
}

/** Brazilian CDC art. 49: 7 days to withdraw from a purchase made outside the store (online/phone). */
export const STATUTORY_WITHDRAWAL_DAYS = 7;

/** The fallback when no store policy is known: the statutory withdrawal window, flagged as an estimate. */
export function statutoryFallback(): ReturnPolicy {
  return {
    windowDays: STATUTORY_WITHDRAWAL_DAYS,
    source: "statutory",
    confidence: "estimated",
    note: "Statutory right of withdrawal (Brazil's consumer code, art. 49): 7 days for purchases made outside a store.",
  };
}

/**
 * Mercado Livre's own statement, quoted from its order e-mail (26/12/2026): "Você poderá devolver os produtos até 30 dias
 * após o recebimento". Shared so the server lookup and the built-in recent purchases tell the same story.
 */
export const MERCADO_LIVRE_POLICY: ReturnPolicy = {
  windowDays: 30,
  source: "store",
  confidence: "confirmed",
  note: '30 days after RECEIPT (Mercado Livre order e-mail: "You can return the products up to 30 days after receiving them"). Counted here from the purchase date — a conservative estimate: the real deadline ends later, at delivery date + 30 days.',
};

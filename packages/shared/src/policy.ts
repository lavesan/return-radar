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
    note: "Direito de arrependimento (CDC art. 49): 7 dias para compras fora da loja.",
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
  note: '30 dias após o RECEBIMENTO (e-mail de compra do Mercado Livre: "Você poderá devolver os produtos até 30 dias após o recebimento"). Contado aqui a partir da data da compra — estimativa conservadora: o prazo real termina depois, na data de entrega + 30 dias.',
};

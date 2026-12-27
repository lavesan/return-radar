import type { ReturnPolicy } from "@repo/shared";
import { normalizeStore } from "./normalize-store";
import type { PolicyProvider } from "./policy.tokens";

/**
 * Stores whose return policy is stated by the STORE ITSELF in a document we have seen (not a guess), for markets the
 * Pricemend dataset does not cover (Brazil). Each entry cites where the sentence came from. Checked BEFORE the inner provider.
 */
const DOCUMENTED: Record<string, { windowDays: number; evidence: string }> = {
  "mercado livre": {
    windowDays: 30,
    evidence: 'e-mail de compra do Mercado Livre (26/12/2026): "Você poderá devolver os produtos até 30 dias após o recebimento"',
  },
  mercadolivre: {
    windowDays: 30,
    evidence: 'e-mail de compra do Mercado Livre (26/12/2026): "Você poderá devolver os produtos até 30 dias após o recebimento"',
  },
};

export class DocumentedStorePolicyProvider implements PolicyProvider {
  constructor(private readonly inner: PolicyProvider) {}

  async lookup(store: string, purchasedAt: string): Promise<ReturnPolicy> {
    const hit = DOCUMENTED[normalizeStore(store)];
    if (!hit) return this.inner.lookup(store, purchasedAt);
    return {
      windowDays: hit.windowDays,
      source: "store",
      confidence: "confirmed",
      note: `${hit.windowDays} dias após o RECEBIMENTO (${hit.evidence}). Contado aqui a partir da data da compra — estimativa conservadora: o prazo real termina depois, na data de entrega + ${hit.windowDays} dias.`,
    };
  }
}

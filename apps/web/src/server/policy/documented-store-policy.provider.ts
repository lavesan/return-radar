import { MERCADO_LIVRE_POLICY, type ReturnPolicy } from "@repo/shared";
import { normalizeStore } from "./normalize-store";
import type { PolicyProvider } from "./policy.tokens";

/**
 * Stores whose return policy is stated by the STORE ITSELF in a document we have seen (not a guess), for markets the
 * Pricemend dataset does not cover (Brazil). Each entry cites where the sentence came from. Checked BEFORE the inner provider.
 */
const DOCUMENTED: Record<string, ReturnPolicy> = {
  "mercado livre": MERCADO_LIVRE_POLICY,
  mercadolivre: MERCADO_LIVRE_POLICY,
};

export class DocumentedStorePolicyProvider implements PolicyProvider {
  constructor(private readonly inner: PolicyProvider) {}

  async lookup(store: string, purchasedAt: string): Promise<ReturnPolicy> {
    const hit = DOCUMENTED[normalizeStore(store)];
    return hit ? { ...hit } : this.inner.lookup(store, purchasedAt);
  }
}

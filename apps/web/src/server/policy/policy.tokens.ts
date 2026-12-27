import type { ReturnPolicy } from "@repo/shared";

/** Resolves the return policy of a store. Implementations never throw for an unknown store — they answer the fallback. */
export interface PolicyProvider {
  lookup(store: string, purchasedAt: string): Promise<ReturnPolicy>;
}

export const POLICY_PROVIDER = Symbol("POLICY_PROVIDER");

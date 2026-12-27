import type { ReturnPolicy } from "@repo/shared";
import { log } from "../log";
import type { PolicyProvider } from "./policy.tokens";

/** Asks `primary`; if it throws (network, quota, protocol), asks `secondary` instead. Only when both fail does the error surface. */
export class FallbackPolicyProvider implements PolicyProvider {
  constructor(
    private readonly primary: PolicyProvider,
    private readonly secondary: PolicyProvider,
  ) {}

  async lookup(store: string, purchasedAt: string): Promise<ReturnPolicy> {
    try {
      return await this.primary.lookup(store, purchasedAt);
    } catch (error) {
      log.warn(`Primary policy source failed for "${store}", trying the fallback:`, error);
      return this.secondary.lookup(store, purchasedAt);
    }
  }
}

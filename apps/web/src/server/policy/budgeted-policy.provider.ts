import { statutoryFallback, type ReturnPolicy } from "@repo/shared";
import type { PolicyProvider } from "./policy.tokens";

/**
 * Caps how many lookups reach a paid/limited upstream per day (the Pricemend trial is 200 calls in total), so a public
 * demo can never burn the whole quota. Over budget → the statutory fallback, flagged as an estimate and explained.
 * The counter lives in memory: it resets on a cold start, which is fine — it is a safety net, not an accounting system.
 */
export class BudgetedPolicyProvider implements PolicyProvider {
  private day = "";
  private used = 0;

  constructor(
    private readonly inner: PolicyProvider,
    private readonly maxPerDay: number,
    private readonly today: () => string = () => new Date().toISOString().slice(0, 10),
  ) {}

  async lookup(store: string, purchasedAt: string): Promise<ReturnPolicy> {
    const day = this.today();
    if (day !== this.day) {
      this.day = day;
      this.used = 0;
    }
    if (this.used >= this.maxPerDay) {
      return { ...statutoryFallback(), note: "Limite diário de consultas à API de políticas atingido — prazo legal estimado." };
    }
    this.used += 1;
    return this.inner.lookup(store, purchasedAt);
  }
}

import { readServerEnv } from "../env";
import { BudgetedPolicyProvider } from "./budgeted-policy.provider";
import { DocumentedStorePolicyProvider } from "./documented-store-policy.provider";
import { MockPolicyProvider } from "./mock-policy.provider";
import { PricemendPolicyProvider } from "./pricemend-policy.provider";
import type { PolicyProvider } from "./policy.tokens";

/** Daily ceiling on upstream lookups — well under the 200-call Pricemend trial. */
export const DAILY_UPSTREAM_BUDGET = 60;

export function buildPolicyProvider(env = readServerEnv()): PolicyProvider {
  const upstream: PolicyProvider = env.pricemendKey
    ? new BudgetedPolicyProvider(new PricemendPolicyProvider(env.pricemendKey), DAILY_UPSTREAM_BUDGET)
    : new MockPolicyProvider();
  return new DocumentedStorePolicyProvider(upstream);
}

let shared: PolicyProvider | undefined;

/** One provider per server instance, so its caches (store ids, policies) survive across requests. */
export function getPolicyProvider(): PolicyProvider {
  shared ??= buildPolicyProvider();
  return shared;
}

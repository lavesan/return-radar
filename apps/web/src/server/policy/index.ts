import { readServerEnv } from "../env";
import { BudgetedPolicyProvider } from "./budgeted-policy.provider";
import { FallbackPolicyProvider } from "./fallback-policy.provider";
import { PricemendMcpClient, PricemendMcpSource } from "../mcp/pricemend-mcp";
import { MockPolicyProvider } from "./mock-policy.provider";
import { PricemendPolicyProvider, PricemendRestSource } from "./pricemend-policy.provider";
import type { PolicyProvider } from "./policy.tokens";

/** Daily ceiling on upstream lookups — well under the 200-call Pricemend trial. */
export const DAILY_UPSTREAM_BUDGET = 60;

export function buildPolicyProvider(env = readServerEnv()): PolicyProvider {
  return env.pricemendKey
    ? new BudgetedPolicyProvider(
        // Pricemend's MCP server is the primary source; the REST API answers the same questions if MCP is unavailable.
        new FallbackPolicyProvider(
          new PricemendPolicyProvider(new PricemendMcpSource(new PricemendMcpClient(env.pricemendKey))),
          new PricemendPolicyProvider(new PricemendRestSource(env.pricemendKey)),
        ),
        DAILY_UPSTREAM_BUDGET,
      )
    : new MockPolicyProvider();
}

let shared: PolicyProvider | undefined;

/** One provider per server instance, so its caches (store ids, policies) survive across requests. */
export function getPolicyProvider(): PolicyProvider {
  shared ??= buildPolicyProvider();
  return shared;
}

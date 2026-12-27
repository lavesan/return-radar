import { statutoryFallback, type ReturnPolicy } from "@repo/shared";
import { normalizeStore } from "./normalize-store";
import type { PolicyProvider } from "./policy.tokens";

/**
 * Demo fixtures — NOT real store policies. They exist so the app is fully usable with zero network and zero API key;
 * every answer is flagged `source: "mock"`, `confidence: "estimated"` so the UI never presents it as confirmed.
 */
const FIXTURES: Record<string, number> = {
  amazon: 30,
  centauro: 30,
  zara: 30,
  "magazine luiza": 7,
  magalu: 7,
  "mercado livre": 7,
  americanas: 7,
  kabum: 7,
  "casas bahia": 7,
};

export class MockPolicyProvider implements PolicyProvider {
  async lookup(store: string): Promise<ReturnPolicy> {
    const key = normalizeStore(store);
    const hit = Object.entries(FIXTURES).find(([name]) => key === name || key.startsWith(`${name} `));
    if (!hit) return statutoryFallback();
    return {
      windowDays: hit[1],
      source: "mock",
      confidence: "estimated",
      note: `Prazo de demonstração (${hit[1]} dias) — dado fictício, não é a política real da loja.`,
    };
  }
}

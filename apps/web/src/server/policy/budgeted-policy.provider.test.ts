import { describe, expect, it, vi } from "vitest";
import { BudgetedPolicyProvider } from "./budgeted-policy.provider";

const POLICY = { windowDays: 30, source: "pricemend", confidence: "estimated", note: null } as const;

describe("BudgetedPolicyProvider", () => {
  it("passes lookups through until the daily budget is spent, then answers the explained fallback", async () => {
    const inner = { lookup: vi.fn().mockResolvedValue(POLICY) };
    const provider = new BudgetedPolicyProvider(inner, 2, () => "2026-12-27");
    expect(await provider.lookup("A", "2026-12-20")).toEqual(POLICY);
    await provider.lookup("B", "2026-12-20");
    const over = await provider.lookup("C", "2026-12-20");
    expect(over).toMatchObject({ source: "statutory", confidence: "estimated" });
    expect(over.note).toMatch(/Daily policy API lookup limit/);
    expect(inner.lookup).toHaveBeenCalledTimes(2);
  });

  it("resets the counter on a new day", async () => {
    const inner = { lookup: vi.fn().mockResolvedValue(POLICY) };
    let day = "2026-12-27";
    const provider = new BudgetedPolicyProvider(inner, 1, () => day);
    await provider.lookup("A", "2026-12-20");
    day = "2026-12-28";
    expect(await provider.lookup("B", "2026-12-20")).toEqual(POLICY);
  });
});

import { describe, expect, it, vi } from "vitest";
import { statutoryFallback } from "@repo/shared";
import { DocumentedStorePolicyProvider } from "./documented-store-policy.provider";

describe("DocumentedStorePolicyProvider", () => {
  it("answers a documented store itself, as confirmed, without calling the inner provider", async () => {
    const inner = { lookup: vi.fn() };
    const policy = await new DocumentedStorePolicyProvider(inner).lookup("  Mercado   Livre ", "2026-12-17");
    expect(policy).toMatchObject({ windowDays: 30, source: "store", confidence: "confirmed" });
    expect(policy.note).toMatch(/RECEBIMENTO/);
    expect(inner.lookup).not.toHaveBeenCalled();
  });

  it("delegates every other store to the inner provider", async () => {
    const inner = { lookup: vi.fn().mockResolvedValue(statutoryFallback()) };
    expect(await new DocumentedStorePolicyProvider(inner).lookup("Target", "2026-12-17")).toEqual(statutoryFallback());
    expect(inner.lookup).toHaveBeenCalledWith("Target", "2026-12-17");
  });
});

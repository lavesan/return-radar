import { describe, expect, it } from "vitest";
import { buildPolicyProvider } from "./index";

describe("buildPolicyProvider", () => {
  it("without a key it serves the demo fixtures (no network)", async () => {
    const policy = await buildPolicyProvider({ pricemendKey: undefined }).lookup("Amazon", "2026-12-20");
    expect(policy).toMatchObject({ source: "mock", windowDays: 30 });
  });

  it("a store documented by the store itself wins over the upstream, with or without a key", async () => {
    const policy = await buildPolicyProvider({ pricemendKey: "pm_x" }).lookup("Mercado Livre", "2026-12-20");
    expect(policy).toMatchObject({ source: "store", windowDays: 30 });
  });
});

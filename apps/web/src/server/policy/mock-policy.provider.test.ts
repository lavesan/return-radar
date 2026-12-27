import { describe, expect, it } from "vitest";
import { MockPolicyProvider } from "./mock-policy.provider";
import { normalizeStore } from "./normalize-store";

describe("normalizeStore", () => {
  it("lower-cases and strips accents, punctuation and extra spaces", () => {
    expect(normalizeStore("  Magazine  Luiza! ")).toBe("magazine luiza");
    expect(normalizeStore("Américanas")).toBe("americanas");
  });
});

describe("MockPolicyProvider", () => {
  const provider = new MockPolicyProvider();

  it("answers a known store with its demo window, flagged as an estimate", async () => {
    const policy = await provider.lookup("Amazon");
    expect(policy).toMatchObject({ windowDays: 30, source: "mock", confidence: "estimated" });
    expect(policy.note).toMatch(/demo deadline/i);
  });

  it("matches multi-word stores and a store with a suffix", async () => {
    expect((await provider.lookup("Magazine Luiza")).windowDays).toBe(7);
    expect((await provider.lookup("Amazon Brasil")).windowDays).toBe(30);
  });

  it("falls back to the statutory 7-day window for an unknown store", async () => {
    expect(await provider.lookup("Joe's Store")).toMatchObject({ windowDays: 7, source: "statutory", confidence: "estimated" });
  });
});

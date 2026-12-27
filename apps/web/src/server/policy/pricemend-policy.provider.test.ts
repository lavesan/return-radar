import { describe, expect, it, vi } from "vitest";
import { PricemendPolicyProvider, type FetchLike } from "./pricemend-policy.provider";

function fake(routes: Record<string, { status?: number; body: unknown }>) {
  const calls: { url: string; auth: string | undefined }[] = [];
  const impl: FetchLike = async (url, init) => {
    calls.push({ url, auth: init.headers.Authorization });
    const hit = Object.entries(routes).find(([prefix]) => url.includes(prefix));
    if (!hit) throw new Error(`unexpected ${url}`);
    const { status = 200, body } = hit[1];
    return { ok: status < 400, status, json: async () => body };
  };
  return { impl, calls };
}

const SEARCH = { matches: [{ id: "target", name: "Target", country: "US" }] };
const TARGET = { name: "Target", applies: true, deadline: "2027-03-20", standard_deadline: "2027-03-20", window_days: 90, confidence: "sourced", season: null };

describe("PricemendPolicyProvider", () => {
  it("resolves the store id, reads the deadline with the bearer key, and flags it an estimate unless confirmed", async () => {
    const { impl, calls } = fake({ "/v1/search": { body: SEARCH }, "/v1/deadline": { body: TARGET } });
    const policy = await new PricemendPolicyProvider("pm_test", impl).lookup("Target", "2026-12-20");
    expect(policy).toMatchObject({ windowDays: 90, deadline: "2027-03-20", source: "pricemend", confidence: "estimated" });
    expect(policy.note).toMatch(/Target/);
    expect(calls.map((c) => c.url)).toEqual([
      "https://pricemend.com/v1/search?q=Target",
      "https://pricemend.com/v1/deadline?store=target&purchased=2026-12-20",
    ]);
    expect(calls.every((c) => c.auth === "Bearer pm_test")).toBe(true);
  });

  it("marks a record Pricemend calls confirmed as confirmed, and mentions a seasonal extension", async () => {
    const { impl } = fake({ "/v1/search": { body: SEARCH }, "/v1/deadline": { body: { ...TARGET, confidence: "confirmed", season: { purchase_from: "2026-10-30", purchase_to: "2026-12-31", claim_by: "2027-01-15" } } } });
    const policy = await new PricemendPolicyProvider("k", impl).lookup("Target", "2026-12-01");
    expect(policy.confidence).toBe("confirmed");
    expect(policy.note).toMatch(/Holiday extension.*2027-01-15/);
  });

  it("answers 'no deadline' for a store that publishes no return window (never the price-adjustment date)", async () => {
    const { impl } = fake({
      "/v1/search": { body: { matches: [{ id: "nordstrom", name: "Nordstrom", country: "US" }] } },
      "/v1/deadline": { body: { name: "Nordstrom", applies: true, deadline: "2026-12-30", standard_deadline: "2026-12-30", window_days: 10, confidence: "no_window_published", no_return_deadline: true } },
    });
    expect(await new PricemendPolicyProvider("k", impl).lookup("Nordstrom", "2026-12-20")).toMatchObject({ windowDays: null, deadline: null, source: "pricemend" });
  });

  it("falls back to the statutory window, explained, for a store Pricemend does not know", async () => {
    const { impl, calls } = fake({ "/v1/search": { body: { matches: [] } } });
    const policy = await new PricemendPolicyProvider("k", impl).lookup("Magazine Luiza", "2026-12-20");
    expect(policy).toMatchObject({ source: "statutory", confidence: "estimated", windowDays: 7 });
    expect(policy.note).toMatch(/not Brazil/);
    expect(calls).toHaveLength(1);
  });

  it("caches per store and per store+date to spare the trial quota", async () => {
    const { impl, calls } = fake({ "/v1/search": { body: SEARCH }, "/v1/deadline": { body: TARGET } });
    const provider = new PricemendPolicyProvider("k", impl);
    await provider.lookup("Target", "2026-12-20");
    await provider.lookup("  target ", "2026-12-20");
    expect(calls).toHaveLength(2);
    await provider.lookup("Target", "2026-12-21");
    expect(calls).toHaveLength(3);
  });

  it("throws on auth/quota/server errors so the service can degrade", async () => {
    const { impl } = fake({ "/v1/search": { status: 401, body: {} } });
    await expect(new PricemendPolicyProvider("bad", impl).lookup("Target", "2026-12-20")).rejects.toThrow(/HTTP 401/);
  });

  it("aborts a slow request", async () => {
    vi.useFakeTimers();
    const impl: FetchLike = (_url, init) => new Promise((_res, rej) => init.signal.addEventListener("abort", () => rej(new Error("aborted"))));
    const pending = new PricemendPolicyProvider("k", impl).lookup("Target", "2026-12-20");
    const assertion = expect(pending).rejects.toThrow("aborted");
    await vi.advanceTimersByTimeAsync(10_001);
    await assertion;
    vi.useRealTimers();
  });

  it("uses the effective deadline when a holiday extension replaces the window, and says what the usual one would be", async () => {
    const { impl } = fake({ "/v1/search": { body: SEARCH }, "/v1/deadline": { body: { ...TARGET, window_days: 14, deadline: "2027-01-08", standard_deadline: "2026-12-29", window_source: "holiday_extension" } } });
    const policy = await new PricemendPolicyProvider("k", impl).lookup("Target", "2026-12-15");
    expect(policy).toMatchObject({ windowDays: 14, deadline: "2027-01-08" });
    expect(policy.note).toMatch(/usual deadline would be 2026-12-29/);
  });
});

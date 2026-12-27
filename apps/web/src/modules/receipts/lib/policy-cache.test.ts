import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReturnPolicy } from "@repo/shared";
import { fetchPolicy } from "./add-receipt";
import { cachePolicy, getCachedPolicy } from "./policy-cache";

const plain: ReturnPolicy = { windowDays: 30, deadline: "2026-12-30", source: "pricemend", confidence: "estimated", note: "n" };

describe("policy cache", () => {
  beforeEach(() => localStorage.clear());

  it("reuses the same store on the same day, ignoring case and accents", () => {
    cachePolicy("Américanas", "2026-11-30", plain);
    expect(getCachedPolicy("americanas", "2026-11-30")).toEqual(plain);
  });

  it("reuses a plain window for a nearby day, recomputing the deadline, but not a far one", () => {
    cachePolicy("Target", "2026-11-30", plain);
    expect(getCachedPolicy("Target", "2026-12-03")).toMatchObject({ windowDays: 30 });
    expect(getCachedPolicy("Target", "2026-12-03")).not.toHaveProperty("deadline");
    expect(getCachedPolicy("Target", "2027-02-01")).toBeNull();
  });

  it("does not reuse a seasonal policy for another day", () => {
    cachePolicy("Best Buy", "2026-11-30", { ...plain, deadline: "2027-01-15" });
    expect(getCachedPolicy("Best Buy", "2026-12-01")).toBeNull();
  });

  it("never remembers fallbacks, and expires after a week", () => {
    cachePolicy("Zara", "2026-11-30", { ...plain, source: "statutory" });
    expect(getCachedPolicy("Zara", "2026-11-30")).toBeNull();
    cachePolicy("Nike", "2026-11-30", plain, 0);
    expect(getCachedPolicy("Nike", "2026-11-30", 8 * 86_400_000)).toBeNull();
  });

  it("fetchPolicy asks the server once per store", async () => {
    const doFetch = vi.fn(async () => ({ ok: true, status: 200, json: async () => plain }));
    await fetchPolicy("Target", "2026-11-30", doFetch);
    await fetchPolicy("Target", "2026-11-30", doFetch);
    expect(doFetch).toHaveBeenCalledTimes(1);
  });
});

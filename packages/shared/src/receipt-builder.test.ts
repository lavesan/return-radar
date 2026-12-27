import { describe, expect, it } from "vitest";
import { statutoryFallback } from "./policy";
import { buildItemRows } from "./receipt-builder";

const TEXT = "Centauro\nPegasus sneakers 599,90\nMeia 39,80\nTOTAL 639,70";

describe("buildItemRows", () => {
  it("builds one row per item with purchase date + window as the deadline", () => {
    const rows = buildItemRows(TEXT, "2026-12-20", { windowDays: 30, source: "mock", confidence: "estimated", note: "demo" });
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({
      name: "Pegasus sneakers",
      priceCents: 59990,
      windowDays: 30,
      deadline: "2027-01-19",
      policySource: "mock",
      policyConfidence: "estimated",
      policyNote: "demo",
    });
  });

  it("leaves the deadline empty when the policy has no window", () => {
    const rows = buildItemRows(TEXT, "2026-12-20", { windowDays: null, source: "pricemend", confidence: "confirmed", note: null });
    expect(rows.every((r) => r.deadline === null && r.windowDays === null)).toBe(true);
  });

  it("uses the statutory window when that is the policy", () => {
    expect(buildItemRows(TEXT, "2026-12-20", statutoryFallback())[0]!.deadline).toBe("2026-12-27");
  });

  it("prefers the deadline the provider computed itself (seasonal extension)", () => {
    const rows = buildItemRows(TEXT, "2026-12-20", { windowDays: 30, deadline: "2027-02-01", source: "pricemend", confidence: "confirmed", note: null });
    expect(rows[0]!.deadline).toBe("2027-02-01");
  });

  it("returns no rows when nothing parses as an item", () => {
    expect(buildItemRows("só texto sem preço", "2026-12-20", statutoryFallback())).toEqual([]);
  });
});

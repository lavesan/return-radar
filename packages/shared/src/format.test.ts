import { describe, expect, it } from "vitest";
import { formatDate, formatDaysLeft, formatMoney, toUsdCents } from "./format";
import { statutoryFallback } from "./policy";

describe("format", () => {
  it("formats cents in the given currency (USD by default)", () => {
    expect(formatMoney(34990)).toBe("$349.90");
    expect(formatMoney(34990, "BRL")).toBe("R$349.90");
    expect(formatMoney(0, "EUR")).toBe("€0.00");
  });

  it("formats ISO dates", () => {
    expect(formatDate("2026-12-27")).toBe("Dec 27, 2026");
    expect(formatDate("2026-12-27", true)).toBe("Dec 27");
    expect(formatDate("garbage")).toBe("garbage");
  });

  it("converts to USD cents with the fixed demo rates", () => {
    expect(toUsdCents(10000, "USD")).toBe(10000);
    expect(toUsdCents(56492, "BRL")).toBe(10000);
    expect(toUsdCents(100, "XXX")).toBe(100);
  });

  it("labels days left", () => {
    expect(formatDaysLeft(null)).toBe("—");
    expect(formatDaysLeft(-2)).toBe("Expired");
    expect(formatDaysLeft(0)).toBe("Today");
    expect(formatDaysLeft(12)).toBe("12d");
  });

  it("falls back to the statutory 7-day window, flagged as an estimate", () => {
    expect(statutoryFallback()).toMatchObject({ windowDays: 7, source: "statutory", confidence: "estimated" });
  });
});

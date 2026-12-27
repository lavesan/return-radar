import { describe, expect, it } from "vitest";
import { receiptStore } from "./receipt-store";
import { recentPurchases, seedIfFirstVisit, SEEDED_KEY } from "./seed";

describe("recentPurchases", () => {
  it("is five Mercado Livre orders plus five Pricemend-covered ones, the first carrying the statutory estimate (Brazil is outside Pricemend) and no personal data", () => {
    const orders = recentPurchases();
    expect(orders).toHaveLength(10);
    expect(orders.filter((o) => o.store === "Mercado Livre")).toHaveLength(5);
    expect(orders[0]!.items[0]).toMatchObject({ windowDays: 7, deadline: "2027-01-02", policySource: "statutory", policyConfidence: "estimated" });
    const json = JSON.stringify(orders);
    expect(json).not.toMatch(/Vitória|CNPJ|Mastercard|@|\d{8,}/);
  });

  it("gives the discounted 25/12 order exactly what was paid (R$ 223,66)", () => {
    const order = recentPurchases().find((o) => o.purchasedAt === "2026-12-25" && o.items.length === 2)!;
    expect(order.items.reduce((sum, i) => sum + i.priceCents, 0)).toBe(22366);
  });
});

describe("seedIfFirstVisit", () => {
  it("seeds an empty browser once, and never again after the visitor clears it", () => {
    expect(seedIfFirstVisit()).toBe(true);
    expect(receiptStore.getSnapshot()).toHaveLength(10);
    expect(localStorage.getItem(SEEDED_KEY)).toBe("1");
    receiptStore.clear();
    expect(seedIfFirstVisit()).toBe(false);
    expect(receiptStore.getSnapshot()).toHaveLength(0);
  });

  it("leaves a browser that already has receipts alone", () => {
    receiptStore.add({ id: "mine", store: "Zara", purchasedAt: "2026-12-20", createdAt: "x", items: [] });
    expect(seedIfFirstVisit()).toBe(false);
    expect(receiptStore.getSnapshot()).toHaveLength(1);
  });

  it("refreshes stale built-in copies but does not bring back ones the visitor deleted", () => {
    const [first, second] = recentPurchases();
    receiptStore.write([{ ...first!, items: first!.items.map((i) => ({ ...i, name: "old wording", windowDays: 30 })) }, second!]);
    expect(seedIfFirstVisit()).toBe(true);
    expect(receiptStore.getSnapshot()).toHaveLength(2);
    expect(receiptStore.getSnapshot()[0]!.items[0]!.name).not.toBe("old wording");
    expect(seedIfFirstVisit()).toBe(false);
  });
});

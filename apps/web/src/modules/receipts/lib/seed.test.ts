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

  it("shows Mercado Livre orders in dollars (R$ 223,66 paid on 25/12 ≈ $39.59)", () => {
    const order = recentPurchases().find((o) => o.purchasedAt === "2026-12-25" && o.items.length === 2)!;
    expect(order.items.reduce((sum, i) => sum + i.priceCents, 0)).toBe(3959);
    expect(recentPurchases().every((o) => o.items.every((i) => i.currency === "USD"))).toBe(true);
  });
});

describe("seedIfFirstVisit", () => {
  it("seeds an empty browser once, and never again after the visitor clears it", () => {
    expect(seedIfFirstVisit()).toBe(true);
    expect(receiptStore.getSnapshot()).toHaveLength(10);
    expect(localStorage.getItem(SEEDED_KEY)).toBe("5");
    receiptStore.clear();
    expect(seedIfFirstVisit()).toBe(false);
    expect(receiptStore.getSnapshot()).toHaveLength(0);
  });

  it("leaves a browser that already has receipts alone", () => {
    receiptStore.add({ id: "mine", store: "Zara", purchasedAt: "2026-12-20", createdAt: "x", items: [] });
    expect(seedIfFirstVisit()).toBe(false);
    expect(receiptStore.getSnapshot()).toHaveLength(1);
  });

  it("upgrades a browser that only has an older built-in set, once", () => {
    receiptStore.write(recentPurchases().slice(0, 5));
    localStorage.setItem(SEEDED_KEY, "1");
    expect(seedIfFirstVisit()).toBe(true);
    expect(receiptStore.getSnapshot()).toHaveLength(10);
    expect(seedIfFirstVisit()).toBe(false);
  });

});

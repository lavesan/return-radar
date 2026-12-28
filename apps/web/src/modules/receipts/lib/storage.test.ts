import { describe, expect, it } from "vitest";
import { newId, parseStored, toItems, toReceipt, type StoredReceipt } from "./storage";

const item = (name: string, deadline: string | null) => ({ id: newId(), name, priceCents: 100, currency: "USD", windowDays: 7, deadline, policySource: "mock", policyConfidence: "estimated", policyNote: null });
const receipt = (items: ReturnType<typeof item>[]): StoredReceipt => ({ id: "r1", store: "Store", purchasedAt: "2026-12-20", createdAt: "x", items });

describe("parseStored", () => {
  it("returns [] for missing, corrupt or wrong-shaped data instead of crashing", () => {
    expect(parseStored(null)).toEqual([]);
    expect(parseStored("{not json")).toEqual([]);
    expect(parseStored(JSON.stringify([{ id: 1 }]))).toEqual([]);
  });

  it("reads a valid list back", () => {
    const list = [receipt([item("A", "2026-12-27")])];
    expect(parseStored(JSON.stringify(list))).toEqual(list);
  });
});

describe("toReceipt / toItems", () => {
  it("computes daysLeft from today and carries the receipt's store and date onto each item", () => {
    const r = toReceipt(receipt([item("A", "2026-12-27")]), "2026-12-25");
    expect(r.items[0]).toMatchObject({ receiptId: "r1", store: "Store", purchasedAt: "2026-12-20", daysLeft: 2 });
  });

  it("sorts by deadline, unknown last, ties by name", () => {
    const items = toItems([receipt([item("Z", null), item("B", "2026-12-30"), item("A", "2026-12-30"), item("C", "2026-12-26")])], "2026-12-25");
    expect(items.map((i) => i.name)).toEqual(["C", "A", "B", "Z"]);
    expect(items[3]!.daysLeft).toBeNull();
  });

  it("newId makes distinct ids", () => {
    expect(newId()).not.toBe(newId());
  });

  it("converts items saved in another currency to dollars when read", () => {
    const stored = receipt([{ ...item("Hat", "2026-12-27"), priceCents: 56492, currency: "BRL" }]);
    expect(toReceipt(stored, "2026-12-20").items[0]).toMatchObject({ priceCents: 10000, currency: "USD" });
  });
});

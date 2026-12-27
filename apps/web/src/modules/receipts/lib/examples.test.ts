import { describe, expect, it } from "vitest";
import { exampleReceipts } from "./examples";

describe("exampleReceipts", () => {
  it("builds purchases dated before today, for stores a real policy lookup covers", () => {
    const list = exampleReceipts("2026-12-27");
    expect(list.map((r) => r.store)).toEqual(["Best Buy", "Target", "Nike", "Nordstrom"]);
    expect(list.every((r) => r.purchasedAt < "2026-12-27")).toBe(true);
    expect(list[0]!.purchasedAt).toBe("2026-12-22");
  });
});

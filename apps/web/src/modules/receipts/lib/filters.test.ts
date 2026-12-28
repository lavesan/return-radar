import { describe, expect, it } from "vitest";
import { makeItem } from "@/test/fixtures";
import { attentionCount, filterItems, parseFilter, summarize } from "./filters";

const ITEMS = [
  makeItem({ id: "a", name: "A", daysLeft: 2, priceCents: 100 }),
  makeItem({ id: "b", name: "B", daysLeft: 10, priceCents: 200 }),
  makeItem({ id: "c", name: "C", daysLeft: -3, priceCents: 400 }),
  makeItem({ id: "d", name: "D", daysLeft: null, deadline: null, priceCents: 800 }),
];

describe("filters", () => {
  it("parseFilter accepts known filters and defaults to all", () => {
    expect(parseFilter("7days")).toBe("7days");
    expect(parseFilter("expired")).toBe("expired");
    expect(parseFilter("junk")).toBe("all");
    expect(parseFilter(null)).toBe("all");
  });

  it("filterItems filters by tab", () => {
    expect(filterItems(ITEMS, "all")).toHaveLength(4);
    expect(filterItems(ITEMS, "7days").map((i) => i.id)).toEqual(["a"]);
    expect(filterItems(ITEMS, "expired").map((i) => i.id)).toEqual(["c"]);
  });

  it("summarize counts open, soon and expired items, the open value and the next deadline", () => {
    expect(summarize(ITEMS)).toEqual({ total: 4, open: 2, within7: 1, expired: 1, openValues: [{ currency: "USD", cents: 300 }], nextInDays: 2, nextName: "A" });
    expect(summarize([ITEMS[2]!, ITEMS[3]!])).toMatchObject({ open: 0, nextInDays: null, nextName: null });
  });

  it("attentionCount counts urgent items and soon items within a week", () => {
    expect(attentionCount([...ITEMS, makeItem({ id: "e", daysLeft: 6 }), makeItem({ id: "f", daysLeft: 12 })])).toBe(2);
  });
});

import { describe, expect, it } from "vitest";
import { makeItem } from "@/test/fixtures";
import { matchesQuery, searchItems } from "./search";

describe("search", () => {
  it("needs every word, ignoring case and accents; empty matches all", () => {
    expect(matchesQuery("Tênis Nike Pegasus", "tenis NIKE")).toBe(true);
    expect(matchesQuery("Tênis Nike Pegasus", "nike zoom")).toBe(false);
    expect(matchesQuery("anything", "   ")).toBe(true);
  });

  it("searches the item name and the store", () => {
    const items = [makeItem({ id: "a", name: "Wireless mouse", store: "Target" }), makeItem({ id: "b", name: "Shirt", store: "Zara" })];
    expect(searchItems(items, "mouse").map((i) => i.id)).toEqual(["a"]);
    expect(searchItems(items, "zara").map((i) => i.id)).toEqual(["b"]);
  });
});

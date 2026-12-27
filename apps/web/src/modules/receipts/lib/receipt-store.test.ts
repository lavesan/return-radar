import { describe, expect, it, vi } from "vitest";
import { receiptStore } from "./receipt-store";
import { STORAGE_KEY, type StoredReceipt } from "./storage";

const make = (id: string): StoredReceipt => ({ id, store: "S", purchasedAt: "2026-12-20", createdAt: "x", items: [] });

describe("receiptStore", () => {
  it("adds newest first, removes by id, notifies subscribers, and keeps a stable snapshot between changes", () => {
    const listener = vi.fn();
    const off = receiptStore.subscribe(listener);
    receiptStore.add(make("a"));
    receiptStore.add(make("b"));
    expect(receiptStore.getSnapshot().map((r) => r.id)).toEqual(["b", "a"]);
    expect(receiptStore.getSnapshot()).toBe(receiptStore.getSnapshot());
    receiptStore.remove("b");
    expect(receiptStore.getSnapshot().map((r) => r.id)).toEqual(["a"]);
    expect(listener).toHaveBeenCalledTimes(3);
    receiptStore.clear();
    expect(receiptStore.getSnapshot()).toEqual([]);
    off();
  });

  it("reacts to another tab writing the same key", () => {
    const listener = vi.fn();
    const off = receiptStore.subscribe(listener);
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
    window.dispatchEvent(new StorageEvent("storage", { key: "other" }));
    expect(listener).toHaveBeenCalledTimes(1);
    off();
    window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY }));
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("has no server snapshot (null = not loaded yet)", () => {
    expect(receiptStore.getServerSnapshot()).toBeNull();
  });

  it("surfaces a friendly error when the browser refuses to store", () => {
    const spy = vi.spyOn(localStorage, "setItem").mockImplementation(() => {
      throw new Error("quota");
    });
    expect(() => receiptStore.add(make("x"))).toThrow(/armazenamento/);
    spy.mockRestore();
  });
});

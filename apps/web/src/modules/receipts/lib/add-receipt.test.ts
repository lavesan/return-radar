import { describe, expect, it, vi } from "vitest";
import { addReceipt, AddReceiptError, fetchPolicy } from "./add-receipt";
import { receiptStore } from "./receipt-store";

const POLICY = { windowDays: 7, deadline: undefined, source: "mock", confidence: "estimated", note: "n" };
const ok = (body: unknown) => vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => body });

describe("fetchPolicy", () => {
  it("posts the store and date to our own route", async () => {
    const doFetch = ok(POLICY);
    await fetchPolicy("Kabum", "2026-12-20", doFetch);
    expect(doFetch).toHaveBeenCalledWith("/api/policy", expect.objectContaining({ method: "POST", body: JSON.stringify({ store: "Kabum", purchasedAt: "2026-12-20" }) }));
  });

  it("degrades to the statutory estimate on a network or server error", async () => {
    expect(await fetchPolicy("X", "2026-12-20", vi.fn().mockRejectedValue(new Error("offline")))).toMatchObject({ source: "statutory", windowDays: 7 });
    expect(await fetchPolicy("X", "2026-12-20", vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({}) }))).toMatchObject({ source: "statutory" });
  });

  it("surfaces a rate-limit answer to the user instead of hiding it", async () => {
    const doFetch = vi.fn().mockResolvedValue({ ok: false, status: 429, json: async () => ({ error: "Muitas consultas" }) });
    await expect(fetchPolicy("X", "2026-12-20", doFetch)).rejects.toThrow("Muitas consultas");
    const noBody = vi.fn().mockResolvedValue({ ok: false, status: 429, json: async () => Promise.reject(new Error("x")) });
    await expect(fetchPolicy("X", "2026-12-20", noBody)).rejects.toBeInstanceOf(AddReceiptError);
  });
});

describe("addReceipt", () => {
  it("builds one item per priced line with the policy's deadline and saves in the browser", async () => {
    const receipt = await addReceipt({ store: "Kabum", purchasedAt: "2026-12-20", text: "Keyboard 699.00\nMouse 299.90\nTOTAL 998.90" }, ok(POLICY));
    expect(receipt.items.map((i) => [i.name, i.priceCents, i.deadline])).toEqual([
      ["Keyboard", 69900, "2026-12-27"],
      ["Mouse", 29990, "2026-12-27"],
    ]);
    expect(receiptStore.getSnapshot()).toHaveLength(1);
  });

  it("prefers the deadline the policy computed itself", async () => {
    const receipt = await addReceipt({ store: "Best Buy", purchasedAt: "2026-12-20", text: "Monitor 229.99" }, ok({ ...POLICY, deadline: "2027-01-15" }));
    expect(receipt.items[0]!.deadline).toBe("2027-01-15");
  });

  it("rejects an invalid date and a text with no priced line, saving nothing", async () => {
    await expect(addReceipt({ store: "Zara", purchasedAt: "2026-02-31", text: "Shirt 229.90" }, ok(POLICY))).rejects.toThrow(/Invalid date/);
    await expect(addReceipt({ store: "Zara", purchasedAt: "2026-12-20", text: "text with no price at all" }, ok(POLICY))).rejects.toThrow(/any item/);
    expect(receiptStore.getSnapshot()).toHaveLength(0);
  });
});

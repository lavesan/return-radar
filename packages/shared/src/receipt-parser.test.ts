import { describe, expect, it } from "vitest";
import { parsePriceToCents, parseReceiptText } from "./receipt-parser";
import { createReceiptSchema } from "./schemas";

describe("parsePriceToCents", () => {
  it("reads Brazilian and plain decimals", () => {
    expect(parsePriceToCents("39,99")).toBe(3999);
    expect(parsePriceToCents("1.234,56")).toBe(123456);
    expect(parsePriceToCents("39.99")).toBe(3999);
    expect(parsePriceToCents("12")).toBeNull();
  });
});

describe("parseReceiptText", () => {
  const text = `Centauro Esportes
20/12/2026 14:03
CPF: 123.456.789-00
001 Tênis Nike Pegasus 41   R$ 599,90
2x Meia esportiva  39,80
SUBTOTAL 639,70
TOTAL R$ 639,70
Cartão de crédito 639,70`;

  it("finds the store, the date and only the item lines", () => {
    const r = parseReceiptText(text);
    expect(r.store).toBe("Centauro Esportes");
    expect(r.purchasedAt).toBe("2026-12-20");
    expect(r.items).toEqual([
      { name: "Tênis Nike Pegasus 41", priceCents: 59990 },
      { name: "Meia esportiva", priceCents: 3980 },
    ]);
  });

  it("reads ISO dates and refuses impossible ones", () => {
    expect(parseReceiptText("Loja\n2026-12-20\nCafé 10,00").purchasedAt).toBe("2026-12-20");
    expect(parseReceiptText("Loja\n31/02/2026\nCafé 10,00").purchasedAt).toBeNull();
  });

  it("does not take a priced first line as the store", () => {
    expect(parseReceiptText("Café 10,00\nPão 5,00").store).toBeNull();
    expect(parseReceiptText("").items).toEqual([]);
  });

  it("ignores lines that are only numbers or zero prices", () => {
    expect(parseReceiptText("Loja\n123 456 10,00\nBrinde 0,00").items).toEqual([]);
  });
});

describe("createReceiptSchema", () => {
  it("validates a receipt submission", () => {
    expect(createReceiptSchema.safeParse({ store: "Zara", purchasedAt: "2026-12-24", text: "Shirt 229.90" }).success).toBe(true);
    expect(createReceiptSchema.safeParse({ store: "", purchasedAt: "2026-12-24", text: "x" }).success).toBe(false);
    expect(createReceiptSchema.safeParse({ store: "Zara", purchasedAt: "2026-13-40", text: "Shirt 1.00" }).success).toBe(false);
  });

  it("reads an American receipt: MM/DD/YYYY, $ prices with thousands separators, no stray symbols in names", () => {
    const parsed = parseReceiptText("Target\n12/20/2026\nHeadphones $49.99\nGaming laptop $1,299.00\nTotal $1,348.99");
    expect(parsed).toMatchObject({ store: "Target", purchasedAt: "2026-12-20", currency: "USD" });
    expect(parsed.items).toEqual([
      { name: "Headphones", priceCents: 4999 },
      { name: "Gaming laptop", priceCents: 129900 },
    ]);
  });

  it("reads written dates and trailing currency codes, and tells dd/mm from mm/dd when only one fits", () => {
    expect(parseReceiptText("Zara\nDec 20, 2026\nShirt 29.90 USD").purchasedAt).toBe("2026-12-20");
    expect(parseReceiptText("Zara\n20 December 2026\nShirt 29.90 USD").items[0]).toEqual({ name: "Shirt", priceCents: 2990 });
    expect(parseReceiptText("Loja\n20/12/2026\nCamisa R$ 229,90")).toMatchObject({ purchasedAt: "2026-12-20", currency: "BRL" });
    expect(parseReceiptText("Shop\n05/12/2026\nHat 9.99").purchasedAt).toBe("2026-05-12");
  });

  it("detects € and £", () => {
    expect(parseReceiptText("Shop\nHat €9.99").currency).toBe("EUR");
    expect(parseReceiptText("Shop\nHat £9.99").currency).toBe("GBP");
  });
});

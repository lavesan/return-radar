import { parseIsoDate } from "./deadline";

export type Currency = "USD" | "BRL" | "EUR" | "GBP";

export interface ParsedItem {
  name: string;
  priceCents: number;
}

export interface ParsedReceipt {
  /** First non-empty line, when it looks like a store name rather than an item/date/number. */
  store: string | null;
  /** `YYYY-MM-DD` found anywhere in the text (`dd/mm/yyyy` or ISO), else `null`. */
  purchasedAt: string | null;
  items: ParsedItem[];
  /** From the symbols in the text (`R$`, `€`, `£`); `USD` when there is none. */
  currency: Currency;
}

const SKIP_LINE =
  /\b(total|invoice|receipt|thank you|subtotal|sub-total|tax|vat|discount|shipping|payment|visa|mastercard|cash|qty|balance|troco|desconto|frete|cpf|cnpj|cupom|nfc-?e|nota fiscal|pagamento|cart[aã]o|dinheiro|pix|itens?|qtd|vl\.?\s*unit)\b/i;
const CURRENCY_CODE = "(?:USD|BRL|EUR|GBP)";
const PRICE_AT_END = new RegExp(`(?:R\\$|US\\$|[$€£])?\\s*(\\d{1,3}(?:,\\d{3})+\\.\\d{2}|\\d{1,3}(?:\\.\\d{3})+,\\d{2}|\\d+[.,]\\d{2})(?:\\s*${CURRENCY_CODE})?\\s*$`, "i");
const DATE_BR = /\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/;
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const DATE_TEXT_MDY = /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4})\b/i;
const DATE_TEXT_DMY = /\b(\d{1,2})(?:st|nd|rd|th)?\s+(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\.?,?\s+(\d{4})\b/i;
const DATE_ISO = /\b(\d{4})-(\d{2})-(\d{2})\b/;

/** `1.234,56` / `39,99` / `39.99` → cents; `null` if it isn't a price. */
export function parsePriceToCents(raw: string): number | null {
  const cleaned = raw.trim();
  if (/,\d{2}$/.test(cleaned)) {
    const n = Number(cleaned.replace(/\./g, "").replace(",", "."));
    return Number.isFinite(n) ? Math.round(n * 100) : null;
  }
  if (/\.\d{2}$/.test(cleaned)) {
    const n = Number(cleaned.replace(/,/g, ""));
    return Number.isFinite(n) ? Math.round(n * 100) : null;
  }
  return null;
}

const pad = (n: number | string) => String(n).padStart(2, "0");

function findDate(text: string): string | null {
  const slash = DATE_BR.exec(text);
  if (slash) {
    const [a, b, year] = [Number(slash[1]), Number(slash[2]), slash[3]!];
    // `20/12/2026` can only be day/month; an ambiguous `05/12/2026` is read the American way (month/day), like the UI.
    const candidates = a > 12 ? [`${year}-${pad(b)}-${pad(a)}`] : b > 12 ? [`${year}-${pad(a)}-${pad(b)}`] : [`${year}-${pad(a)}-${pad(b)}`, `${year}-${pad(b)}-${pad(a)}`];
    const valid = candidates.find((iso) => parseIsoDate(iso) !== null);
    if (valid) return valid;
  }
  const mdy = DATE_TEXT_MDY.exec(text);
  if (mdy) {
    const iso = `${mdy[3]}-${pad(MONTHS.indexOf(mdy[1]!.toLowerCase()) + 1)}-${pad(mdy[2]!)}`;
    if (parseIsoDate(iso) !== null) return iso;
  }
  const dmy = DATE_TEXT_DMY.exec(text);
  if (dmy) {
    const iso = `${dmy[3]}-${pad(MONTHS.indexOf(dmy[2]!.toLowerCase()) + 1)}-${pad(dmy[1]!)}`;
    if (parseIsoDate(iso) !== null) return iso;
  }
  const isoMatch = DATE_ISO.exec(text);
  if (isoMatch && parseIsoDate(isoMatch[0]) !== null) return isoMatch[0];
  return null;
}

function findCurrency(text: string): Currency {
  if (/R\$|\bBRL\b/i.test(text)) return "BRL";
  if (/€|\bEUR\b/i.test(text)) return "EUR";
  if (/£|\bGBP\b/i.test(text)) return "GBP";
  return "USD";
}

function cleanItemName(raw: string): string {
  return raw
    .replace(/^\s*\d+\s*[x×]\s*/i, "") // "2x " quantity prefix
    .replace(/^\s*\d{3,}\s+/, "") // leading product code
    .replace(/[\s.:\-–—]+$/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/**
 * Heuristic receipt reader: every line that ends in a price and isn't a total/tax/payment line becomes an item.
 * Deliberately forgiving — the UI shows the result for the user to confirm, never silently trusts it.
 */
export function parseReceiptText(text: string): ParsedReceipt {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const purchasedAt = findDate(text);
  const items: ParsedItem[] = [];

  for (const line of lines) {
    if (SKIP_LINE.test(line)) continue;
    const match = PRICE_AT_END.exec(line);
    if (!match) continue;
    const priceCents = parsePriceToCents(match[1]!);
    if (priceCents === null || priceCents <= 0) continue;
    const name = cleanItemName(line.slice(0, match.index).replace(/(?:R\$|US\$|[$€£])\s*$/i, ""));
    if (name.length < 2 || /^[\d\s/.:-]+$/.test(name)) continue;
    items.push({ name, priceCents });
  }

  const first = lines[0];
  const looksLikeStore =
    !!first && !PRICE_AT_END.test(first) && findDate(first) === null && !SKIP_LINE.test(first);

  return { store: looksLikeStore ? first! : null, purchasedAt, items, currency: findCurrency(text) };
}

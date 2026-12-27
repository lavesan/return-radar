import { parseIsoDate } from "./deadline";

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
}

const SKIP_LINE =
  /\b(total|subtotal|sub-total|tax|vat|discount|shipping|change|payment|card|cash|qty|amount|balance|troco|desconto|frete|cpf|cnpj|cupom|nfc-?e|nota fiscal|pagamento|cart[aã]o|dinheiro|pix|itens?|qtd|vl\.?\s*unit)\b/i;
const PRICE_AT_END = /(?:R\$\s*)?(\d{1,3}(?:\.\d{3})*,\d{2}|\d+[.,]\d{2})\s*$/;
const DATE_BR = /\b(\d{2})\/(\d{2})\/(\d{4})\b/;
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

function findDate(text: string): string | null {
  const br = DATE_BR.exec(text);
  if (br) {
    const iso = `${br[3]}-${br[2]}-${br[1]}`;
    if (parseIsoDate(iso) !== null) return iso;
  }
  const isoMatch = DATE_ISO.exec(text);
  if (isoMatch) {
    const iso = isoMatch[0];
    if (parseIsoDate(iso) !== null) return iso;
  }
  return null;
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
    const name = cleanItemName(line.slice(0, match.index).replace(/R\$\s*$/i, ""));
    if (name.length < 2 || /^[\d\s/.:-]+$/.test(name)) continue;
    items.push({ name, priceCents });
  }

  const first = lines[0];
  const looksLikeStore =
    !!first && !PRICE_AT_END.test(first) && !DATE_BR.test(first) && !DATE_ISO.test(first) && !SKIP_LINE.test(first);

  return { store: looksLikeStore ? first! : null, purchasedAt, items };
}

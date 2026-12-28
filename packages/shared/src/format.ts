/** Units of each currency per 1 USD — ECB reference rates of 2026-12-24 (frankfurter.dev). A demo constant, not a live feed. */
export const PER_USD: Record<string, number> = { USD: 1, BRL: 5.6492, EUR: 0.93502, GBP: 0.78278 };

/** Converts integer cents of `currency` to integer cents of USD (unknown currencies are treated as USD). */
export function toUsdCents(cents: number, currency: string): number {
  return Math.round(cents / (PER_USD[currency] ?? 1));
}

const formatters = new Map<string, Intl.NumberFormat>();

/** `34990` → `$349.90` (or `R$349.90`, `€349.90`… by currency; USD by default). Money is always integer cents. */
export function formatMoney(cents: number, currency = "USD"): string {
  let formatter = formatters.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-US", { style: "currency", currency });
    formatters.set(currency, formatter);
  }
  return formatter.format(cents / 100).replace(/\s/g, " ");
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;

/** `2026-12-27` → `Dec 27, 2026` (`Dec 27` when `short`). Returns the input untouched if it isn't an ISO date. */
export function formatDate(iso: string, short = false): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  const month = match ? MONTHS[Number(match[2]) - 1] : undefined;
  if (!match || !month) return iso;
  const day = Number(match[3]);
  return short ? `${month} ${day}` : `${month} ${day}, ${match[1]}`;
}

/** The label inside a `DeadlinePill`: `12d`, `Hoje`, `Expired`, or `—` when there's no deadline. */
export function formatDaysLeft(left: number | null): string {
  if (left === null) return "—";
  if (left < 0) return "Expired";
  if (left === 0) return "Today";
  return `${left}d`;
}

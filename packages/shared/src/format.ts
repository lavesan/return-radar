const BRL = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** `34990` → `R$ 349,90`. Money is always integer cents. */
export function formatMoney(cents: number): string {
  return BRL.format(cents / 100).replace(/\s/g, " ");
}

/** `2026-12-27` → `27/12/2026` (`27/12` when `short`). Returns the input untouched if it isn't an ISO date. */
export function formatDate(iso: string, short = false): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return iso;
  return short ? `${match[3]}/${match[2]}` : `${match[3]}/${match[2]}/${match[1]}`;
}

/** The label inside a `DeadlinePill`: `12d`, `Hoje`, `Venceu`, or `—` when there's no deadline. */
export function formatDaysLeft(left: number | null): string {
  if (left === null) return "—";
  if (left < 0) return "Venceu";
  if (left === 0) return "Hoje";
  return `${left}d`;
}

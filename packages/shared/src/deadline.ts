/**
 * Return-deadline rules. Everything works on ISO calendar dates (`YYYY-MM-DD`) in UTC so a deadline never shifts
 * with the viewer's timezone — a "last return day" is a date, not an instant.
 */

export type Urgency = "expired" | "urgent" | "soon" | "ok" | "unknown";

/** Days left at or below which the deadline is `urgent` (last days). */
export const URGENT_DAYS = 3;
/** Days left at or below which the deadline is `soon`. */
export const SOON_DAYS = 14;

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Parses `YYYY-MM-DD` into a UTC timestamp; `null` for anything that isn't a REAL calendar date (31/02 is refused). */
export function parseIsoDate(value: string): number | null {
  const match = ISO_DATE.exec(value);
  if (!match) return null;
  const [, y, m, d] = match;
  const time = Date.UTC(Number(y), Number(m) - 1, Number(d));
  const check = new Date(time);
  const same =
    check.getUTCFullYear() === Number(y) &&
    check.getUTCMonth() === Number(m) - 1 &&
    check.getUTCDate() === Number(d);
  return same ? time : null;
}

export function toIsoDate(time: number): string {
  return new Date(time).toISOString().slice(0, 10);
}

/** Today as an ISO date in UTC (injectable `now` for tests). */
export function todayIso(now: Date = new Date()): string {
  return toIsoDate(now.getTime());
}

/** `purchasedAt` + `days`, or `null` when `purchasedAt` isn't a valid date. */
export function addDays(isoDate: string, days: number): string | null {
  const time = parseIsoDate(isoDate);
  if (time === null) return null;
  return toIsoDate(time + days * 86_400_000);
}

/** Whole days from `fromIso` to `toIso` (negative when `toIso` is earlier); `null` if either date is invalid. */
export function daysBetween(fromIso: string, toIso: string): number | null {
  const from = parseIsoDate(fromIso);
  const to = parseIsoDate(toIso);
  if (from === null || to === null) return null;
  return Math.round((to - from) / 86_400_000);
}

/** The last day an item can be returned: purchase date + the policy's window. `null` when either is unknown. */
export function returnDeadline(purchasedAt: string, windowDays: number | null): string | null {
  if (windowDays === null) return null;
  return addDays(purchasedAt, windowDays);
}

/** Days left until `deadline` counting from `today` (0 = last day, negative = expired); `null` when unknown. */
export function daysLeft(deadline: string | null, today: string): number | null {
  if (!deadline) return null;
  return daysBetween(today, deadline);
}

export function urgencyOf(left: number | null): Urgency {
  if (left === null) return "unknown";
  if (left < 0) return "expired";
  if (left <= URGENT_DAYS) return "urgent";
  if (left <= SOON_DAYS) return "soon";
  return "ok";
}

/** Share of the return window still left, 0–1 (the `DeadlinePill` arc). Unknown window → 0. */
export function remainingFraction(left: number | null, windowDays: number | null): number {
  if (left === null || windowDays === null || windowDays <= 0) return 0;
  return Math.min(1, Math.max(0, left / windowDays));
}

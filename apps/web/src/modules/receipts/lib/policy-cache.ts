import { returnDeadline, type ReturnPolicy } from "@repo/shared";

const KEY = "return-radar:policies:v1";
const TTL_MS = 7 * 24 * 60 * 60 * 1000;
/** A "plain" policy (deadline = purchase + window) is reused for other purchases of the same store within this many days. */
const REUSE_DAYS = 7;

interface Entry {
  policy: ReturnPolicy;
  purchasedAt: string;
  at: number;
}

const storeKey = (store: string) => store.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
const dayDiff = (a: string, b: string) => Math.abs(Date.parse(`${a}T00:00:00Z`) - Date.parse(`${b}T00:00:00Z`)) / 86_400_000;

function read(): Record<string, Entry> {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Record<string, Entry>) : {};
  } catch {
    return {};
  }
}

/**
 * Remembers what the policy lookup said, per store, so the next receipt from the same store does not spend another API call.
 * Same store + same day → reused as is. Same store, nearby day → reused only when the policy is a plain window (so the deadline
 * can be recomputed); a seasonal extension is date-specific and is looked up again.
 */
export function getCachedPolicy(store: string, purchasedAt: string, now = Date.now()): ReturnPolicy | null {
  const entry = read()[storeKey(store)];
  if (!entry || now - entry.at > TTL_MS) return null;
  if (entry.purchasedAt === purchasedAt) return entry.policy;
  const { policy } = entry;
  if (dayDiff(entry.purchasedAt, purchasedAt) > REUSE_DAYS) return null;
  if (policy.windowDays === null) return policy.deadline === null ? policy : null;
  if (policy.deadline !== returnDeadline(entry.purchasedAt, policy.windowDays)) return null;
  const { deadline: _plain, ...rest } = policy;
  return rest;
}

/** Only real answers are remembered — never the statutory fallback used when the lookup failed. */
export function cachePolicy(store: string, purchasedAt: string, policy: ReturnPolicy, now = Date.now()): void {
  if (policy.source === "statutory" || policy.source === "mock") return;
  try {
    localStorage.setItem(KEY, JSON.stringify({ ...read(), [storeKey(store)]: { policy, purchasedAt, at: now } satisfies Entry }));
  } catch {
    /* storage full or blocked: the cache is an optimisation, never required */
  }
}

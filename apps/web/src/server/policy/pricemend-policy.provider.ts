import { statutoryFallback, type PolicyConfidence, type ReturnPolicy } from "@repo/shared";
import { normalizeStore } from "./normalize-store";
import type { PolicyProvider } from "./policy.tokens";

const BASE_URL = "https://pricemend.com";
const TIMEOUT_MS = 10_000;

export interface SearchResponse {
  matches: { id: string; name: string; country: string }[];
}

/** The subset of `GET /v1/deadline` we use. */
export interface DeadlineResponse {
  name: string;
  applies: boolean;
  /** Return deadline; when `no_return_deadline` is true this is only the price-adjustment window. */
  deadline: string | null;
  /** The deadline without any holiday extension. */
  standard_deadline?: string | null;
  /** `policy`, `season`, `holiday_extension`… — where the effective `deadline` came from. */
  window_source?: string | null;
  window_days: number | null;
  confidence: string;
  season?: { purchase_from?: string; purchase_to?: string; claim_by?: string } | null;
  note?: string | null;
  no_return_deadline?: boolean;
}

export type FetchLike = (url: string, init: { headers: Record<string, string>; signal: AbortSignal }) => Promise<{
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
}>;

/** The two reads the adapter needs. Pricemend answers both over REST and over its MCP server with the same shapes. */
export interface PricemendSource {
  search(query: string): Promise<SearchResponse>;
  deadline(storeId: string, purchasedAt: string): Promise<DeadlineResponse>;
}

/** `GET /v1/search` and `GET /v1/deadline` with the bearer key. */
export class PricemendRestSource implements PricemendSource {
  constructor(
    private readonly apiKey: string,
    private readonly fetchImpl: FetchLike = (url, init) => fetch(url, init),
  ) {}

  search(query: string) {
    return this.get<SearchResponse>(`/v1/search?q=${encodeURIComponent(query)}`);
  }

  deadline(storeId: string, purchasedAt: string) {
    return this.get<DeadlineResponse>(`/v1/deadline?store=${encodeURIComponent(storeId)}&purchased=${encodeURIComponent(purchasedAt)}`);
  }

  private async get<T>(path: string): Promise<T> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const res = await this.fetchImpl(`${BASE_URL}${path}`, { headers: { Authorization: `Bearer ${this.apiKey}`, Accept: "application/json" }, signal: controller.signal });
      if (!res.ok) throw new Error(`Pricemend answered HTTP ${res.status} for ${path.split("?")[0]}`);
      return (await res.json()) as T;
    } finally {
      clearTimeout(timer);
    }
  }
}

/**
 * Pricemend adapter (https://pricemend.com/docs). Contract verified against the live API on 2026-12-25:
 *  - `GET /v1/search?q=<name>` → `{ matches: [{ id, name, country }] }` (store name → retailer id);
 *  - `GET /v1/deadline?store=<id>&purchased=<YYYY-MM-DD>` → deadline, window, `confidence`, seasonal `season`.
 * `Authorization: Bearer <key>`. The trial key reads at most 50 distinct stores / 200 calls, so every answer is cached
 * (store id per name, policy per store+date) for the life of the process.
 *
 * Coverage is US/CA/UK/ES/IN/AU/… — **not Brazil**. A store Pricemend doesn't know answers the statutory fallback
 * (flagged as an estimate) instead of failing. Auth/quota/network errors THROW; `the route` degrades those to the fallback.
 */
export class PricemendPolicyProvider implements PolicyProvider {
  private readonly storeIds = new Map<string, string | null>();
  private readonly policies = new Map<string, ReturnPolicy>();

  private readonly source: PricemendSource;

  /** Pass a source, or an API key (+ optional fetch) for the REST one. */
  constructor(source: PricemendSource | string, fetchImpl?: FetchLike) {
    this.source = typeof source === "string" ? new PricemendRestSource(source, fetchImpl) : source;
  }

  async lookup(store: string, purchasedAt: string): Promise<ReturnPolicy> {
    const id = await this.resolveStoreId(store);
    if (!id) {
      return {
        ...statutoryFallback(),
        note: `Store "${store}" not found in Pricemend (coverage: US, Canada, UK, Spain… not Brazil) — statutory deadline estimated.`,
      };
    }
    const key = `${id}|${purchasedAt}`;
    const cached = this.policies.get(key);
    if (cached) return cached;
    const policy = this.toPolicy(await this.source.deadline(id, purchasedAt));
    this.policies.set(key, policy);
    return policy;
  }

  private async resolveStoreId(store: string): Promise<string | null> {
    const name = normalizeStore(store);
    if (this.storeIds.has(name)) return this.storeIds.get(name) ?? null;
    const { matches } = await this.source.search(store.trim());
    // Prefer an exact name match; otherwise the first hit (the API ranks US stores first).
    const best = matches.find((m) => normalizeStore(m.name) === name) ?? matches[0];
    const id = best?.id ?? null;
    this.storeIds.set(name, id);
    return id;
  }

  private toPolicy(r: DeadlineResponse): ReturnPolicy {
    if (r.no_return_deadline || (!r.standard_deadline && !r.deadline)) {
      return {
        windowDays: null,
        deadline: null,
        source: "pricemend",
        confidence: this.confidence(r.confidence),
        note: `${r.name} states no return deadline — no cut-off date.`,
      };
    }
    const seasonal = r.season?.claim_by
      ? ` Holiday extension: purchases ${r.season.purchase_from ?? ""} to ${r.season.purchase_to ?? ""} can be returned until ${r.season.claim_by}.`
      : "";
    const extended =
      !seasonal && r.window_source === "holiday_extension" && r.standard_deadline && r.deadline && r.deadline > r.standard_deadline
        ? ` Holiday extension: the usual deadline would be ${r.standard_deadline}.`
        : "";
    const season = seasonal || extended;
    return {
      windowDays: r.window_days,
      deadline: r.deadline ?? r.standard_deadline,
      source: "pricemend",
      confidence: this.confidence(r.confidence),
      note: `${r.name}'s policy according to Pricemend (source: ${r.confidence}).${season}`,
    };
  }

  /** Only a record quoted from the retailer's own page counts as confirmed; everything else is an estimate. */
  private confidence(raw: string): PolicyConfidence {
    return raw === "confirmed" ? "confirmed" : "estimated";
  }
}

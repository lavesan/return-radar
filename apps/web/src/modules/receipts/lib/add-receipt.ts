import { buildItemRows, createReceiptSchema, statutoryFallback, type CreateReceiptInput, type ReturnPolicy } from "@repo/shared";
import { receiptStore } from "./receipt-store";
import { newId, toReceipt, type StoredReceipt } from "./storage";
import type { Receipt } from "./types";

export class AddReceiptError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AddReceiptError";
  }
}

type FetchLike = (url: string, init: { method: string; headers: Record<string, string>; body: string }) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;

/** Asks OUR server route (which holds the API key) for the store's policy. Network trouble degrades to the statutory estimate. */
export async function fetchPolicy(store: string, purchasedAt: string, doFetch: FetchLike = (url, init) => fetch(url, init)): Promise<ReturnPolicy> {
  try {
    const res = await doFetch("/api/policy", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ store, purchasedAt }) });
    if (res.status === 429) {
      const body = (await res.json().catch(() => null)) as { error?: string } | null;
      throw new AddReceiptError(body?.error ?? "Muitas consultas — tente de novo em alguns minutos.");
    }
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return (await res.json()) as ReturnPolicy;
  } catch (error) {
    if (error instanceof AddReceiptError) throw error;
    return { ...statutoryFallback(), note: "Não consegui consultar a política da loja — prazo legal estimado." };
  }
}

/** Validate → look up the policy → build the item rows → save in the browser. */
export async function addReceipt(input: CreateReceiptInput, doFetch?: FetchLike): Promise<Receipt> {
  const checked = createReceiptSchema.safeParse(input);
  if (!checked.success) throw new AddReceiptError(checked.error.issues.map((i) => i.message).join("; "));
  const { store, purchasedAt, text } = checked.data;
  const policy = await fetchPolicy(store, purchasedAt, doFetch);
  const rows = buildItemRows(text, purchasedAt, policy);
  if (rows.length === 0) throw new AddReceiptError("Não encontrei nenhum item com preço no texto. Cada item deve terminar com o valor (ex.: 39,90).");
  const stored: StoredReceipt = {
    id: newId(),
    store,
    purchasedAt,
    createdAt: new Date().toISOString(),
    items: rows.map((row) => ({ id: newId(), ...row })),
  };
  receiptStore.add(stored);
  return toReceipt(stored, new Date().toISOString().slice(0, 10));
}

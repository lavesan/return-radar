import { MERCADO_LIVRE_POLICY, returnDeadline } from "@repo/shared";
import { receiptStore } from "./receipt-store";
import type { StoredReceipt } from "./storage";

export const SEEDED_KEY = "return-radar:seeded";
export const SEED_ID_PREFIX = "seed-";

/**
 * The author's five most recent Mercado Livre orders (read from their own account on 2026-12-27; only product names, prices
 * and dates — no address, card or order numbers). First-time visitors start with these so the app is never an empty screen.
 * Prices are what was actually paid; where an order had a discount spread over two items (order of 25/12: R$ 223,66 for
 * both) it is split in proportion to the list prices.
 */
const RECENT_ORDERS: { purchasedAt: string; items: [name: string, priceCents: number][] }[] = [
  { purchasedAt: "2026-12-26", items: [["Incenso De Palo Santo - Unidade (2 un.)", 3800], ["Incenso Ananda Natural Olíbano Kit 5 Caixas", 3500]] },
  { purchasedAt: "2026-12-25", items: [["Aparador Philips Series 1000 NT1620 Preto", 8815], ["Peeling De Diamante Portátil A Vácuo Dermoabrasão", 13551]] },
  { purchasedAt: "2026-12-25", items: [["Papel Antiaderente Dover Assa+leve 3 M x 40 cm", 2299]] },
  { purchasedAt: "2026-12-17", items: [["Tasty Whey 3w Gourmet 900g Milkshake Morango", 21500], ["Tasty Whey 3w Gourmet Adaptogen 900g Chocolate Suíço", 21200]] },
  { purchasedAt: "2026-12-16", items: [["Capa Universal À Prova D'água Com Boia Flutuante", 8990]] },
];

export function recentPurchases(): StoredReceipt[] {
  return RECENT_ORDERS.map((order, index) => ({
    id: `${SEED_ID_PREFIX}${index + 1}`,
    store: "Mercado Livre",
    purchasedAt: order.purchasedAt,
    createdAt: `${order.purchasedAt}T12:00:00.000Z`,
    items: order.items.map(([name, priceCents], n) => ({
      id: `${SEED_ID_PREFIX}${index + 1}-${n + 1}`,
      name,
      priceCents,
      windowDays: MERCADO_LIVRE_POLICY.windowDays,
      deadline: returnDeadline(order.purchasedAt, MERCADO_LIVRE_POLICY.windowDays),
      policySource: MERCADO_LIVRE_POLICY.source,
      policyConfidence: MERCADO_LIVRE_POLICY.confidence,
      policyNote: MERCADO_LIVRE_POLICY.note,
    })),
  }));
}

/** Seeds once per browser: only when nothing is stored and it has not been seeded before (deleting everything stays deleted). */
export function seedIfFirstVisit(): boolean {
  try {
    if (localStorage.getItem(SEEDED_KEY) || receiptStore.getSnapshot().length > 0) return false;
    localStorage.setItem(SEEDED_KEY, "1");
  } catch {
    return false;
  }
  receiptStore.write(recentPurchases());
  return true;
}

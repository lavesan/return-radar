import { addDays, todayIso, type CreateReceiptInput } from "@repo/shared";

const daysAgo = (today: string, days: number): string => addDays(today, -days) ?? today;

/** Stores Pricemend covers, so the examples exercise the real policy lookup. Purchase dates are relative to today. */
export function exampleReceipts(today = todayIso()): CreateReceiptInput[] {
  return [
    { store: "Best Buy", purchasedAt: daysAgo(today, 5), text: "Monitor 27 polegadas 229,99\nTeclado mecânico 89,90" },
    { store: "Target", purchasedAt: daysAgo(today, 9), text: "Fone de ouvido sem fio 49,99\nJogo de panelas 89,00" },
    { store: "Nike", purchasedAt: daysAgo(today, 20), text: "Tênis de corrida 129,95" },
    { store: "Nordstrom", purchasedAt: daysAgo(today, 7), text: "Casaco de lã 168,00" },
  ];
}

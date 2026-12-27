import { addDays, todayIso, type CreateReceiptInput } from "@repo/shared";

const daysAgo = (today: string, days: number): string => addDays(today, -days) ?? today;

/** Stores Pricemend covers, so the examples exercise the real policy lookup. Purchase dates are relative to today. */
export function exampleReceipts(today = todayIso()): CreateReceiptInput[] {
  return [
    { store: "Best Buy", purchasedAt: daysAgo(today, 5), text: "27-inch monitor 229,99\nMechanical keyboard 89,90" },
    { store: "Target", purchasedAt: daysAgo(today, 9), text: "Wireless headphones 49.99\nCookware set 89.00" },
    { store: "Nike", purchasedAt: daysAgo(today, 20), text: "Running shoes 129,95" },
    { store: "Nordstrom", purchasedAt: daysAgo(today, 7), text: "Wool coat 168,00" },
  ];
}

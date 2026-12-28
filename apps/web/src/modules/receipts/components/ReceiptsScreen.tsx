"use client";

import { formatDate, formatMoney } from "@repo/shared";
import { Receipt as ReceiptIcon } from "lucide-react";
import { Card, EmptyState, SkeletonRows } from "@repo/ui";
import { useReceipts } from "../hooks/useReceipts";

/** Every saved receipt, newest purchase first. */
export function ReceiptsScreen() {
  const receipts = useReceipts();
  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-semibold tracking-tight text-foreground">Receipts</h1>
      <Card flush>
        {receipts === null ? (
          <SkeletonRows rows={4} label="Loading receipts" />
        ) : receipts.length === 0 ? (
          <EmptyState icon={<ReceiptIcon size={22} />} title="No receipts saved" description="Use “Add receipt” to paste the text of a purchase." />
        ) : (
          <ul aria-label="Receipts">
            {receipts.map((receipt) => (
              <li key={receipt.id} className="flex items-center justify-between gap-4 border-b border-border px-5 py-3 last:border-b-0">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-foreground">{receipt.store}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(receipt.purchasedAt)} · {receipt.items.length} {receipt.items.length === 1 ? "item" : "items"}
                  </p>
                </div>
                <span className="font-mono text-[13px] tabular-nums text-foreground">
                  {formatMoney(receipt.items.reduce((sum, i) => sum + i.priceCents, 0), receipt.items[0]?.currency)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

"use client";

import { formatDate, formatMoney } from "@repo/shared";
import { Receipt as ReceiptIcon } from "lucide-react";
import { useMemo, useState } from "react";
import { Card, EmptyState, SkeletonRows } from "@repo/ui";
import { LoadMore } from "@/shared/components/LoadMore";
import { SearchField } from "@/shared/components/SearchField";
import { useDebouncedValue } from "@/shared/hooks/useDebouncedValue";
import { useInfiniteSlice } from "@/shared/hooks/useInfiniteSlice";
import { useReceipts } from "../hooks/useReceipts";
import { searchReceipts } from "../lib/search";

/** Every saved receipt, newest purchase first. */
export function ReceiptsScreen() {
  const receipts = useReceipts();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebouncedValue(query);
  const matches = useMemo(
    () => searchReceipts(receipts ?? [], debouncedQuery),
    [receipts, debouncedQuery],
  );
  const { visible, hasMore, showMore, sentinelRef, total } = useInfiniteSlice(
    matches,
    debouncedQuery,
  );
  return (
    <div className="flex flex-col gap-5">
      <h1 className="text-xl font-semibold tracking-tight text-foreground">Receipts</h1>
      <Card
        flush
        title="All receipts"
        actions={
          <SearchField
            label="Search receipts"
            placeholder="Search stores or items"
            value={query}
            onChange={setQuery}
          />
        }
      >
        {receipts === null ? (
          <SkeletonRows rows={4} label="Loading receipts" />
        ) : receipts.length === 0 ? (
          <EmptyState
            icon={<ReceiptIcon size={22} />}
            title="No receipts saved"
            description="Use “Add receipt” to paste the text of a purchase."
          />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<ReceiptIcon size={22} />}
            title={`No matches for “${debouncedQuery}”`}
            description="Try another word, or clear the search."
          />
        ) : (
          <>
            <ul aria-label="Receipts">
              {visible.map((receipt) => (
                <li
                  key={receipt.id}
                  className="flex items-center justify-between gap-4 border-b border-border px-5 py-3 last:border-b-0"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">{receipt.store}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(receipt.purchasedAt)} · {receipt.items.length}{" "}
                      {receipt.items.length === 1 ? "item" : "items"}
                    </p>
                  </div>
                  <span className="font-mono text-[13px] tabular-nums text-foreground">
                    {formatMoney(
                      receipt.items.reduce((sum, i) => sum + i.priceCents, 0),
                      receipt.items[0]?.currency,
                    )}
                  </span>
                </li>
              ))}
            </ul>
            {hasMore ? (
              <LoadMore
                sentinelRef={sentinelRef}
                onClick={showMore}
                shown={visible.length}
                total={total}
              />
            ) : null}
          </>
        )}
      </Card>
    </div>
  );
}

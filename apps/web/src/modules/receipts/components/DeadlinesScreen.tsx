"use client";

import { Inbox } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { Button, Card, EmptyState, SegmentedControl, SkeletonRows, useToast } from "@repo/ui";
import { useItems } from "../hooks/useReceipts";
import { useLoadExamples } from "../hooks/useLoadExamples";
import { useRemoveReceipt } from "../hooks/useRemoveReceipt";
import { filterItems, parseFilter, summarize, type DeadlineFilter } from "../lib/filters";
import type { ReceiptItem } from "../lib/types";
import { DeadlineKpis } from "./DeadlineKpis";
import { ItemPanel } from "./ItemPanel";
import { ItemRow } from "./ItemRow";

const OPTIONS: { value: DeadlineFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "7days", label: "Due in 7 days" },
  { value: "expired", label: "Expired" },
];

/** Home: KPI strip, filter (kept in the URL) and every item sorted by its return deadline. */
export function DeadlinesScreen() {
  const items = useItems();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [selected, setSelected] = useState<ReceiptItem | null>(null);
  const remove = useRemoveReceipt();
  const examples = useLoadExamples();
  const { showToast } = useToast();

  const filter = parseFilter(params.get("filter"));
  const loading = items === null;
  const list = useMemo(() => items ?? [], [items]);
  const summary = useMemo(() => (items ? summarize(items) : null), [items]);
  const visible = useMemo(() => filterItems(list, filter), [list, filter]);

  const setFilter = (value: DeadlineFilter) => router.replace(value === "all" ? pathname : `${pathname}?filter=${value}`);

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-foreground">Return deadlines</h1>
        <p className="mt-1 text-sm text-muted-foreground">The last day to return each item, from most urgent to least.</p>
      </div>

      <DeadlineKpis summary={summary} loading={loading} />

      <Card flush title="Items" actions={<SegmentedControl ariaLabel="Filter deadlines" value={filter} onChange={setFilter} options={OPTIONS} />}>
        {loading ? (
          <SkeletonRows rows={5} label="Loading items" />
        ) : visible.length === 0 ? (
          <EmptyState
            icon={<Inbox size={22} />}
            title={list.length === 0 ? "No receipts yet" : "Nothing in this filter"}
            description={
              list.length === 0
                ? "Paste the text of a purchase under “Add receipt”."
                : "Change the filter to see the other items."
            }
            action={
              list.length === 0 ? (
                <div className="flex flex-col items-center gap-2">
                  <Button variant="secondary" loading={examples.pending} onClick={() => void examples.load()}>
                    Load examples
                  </Button>
                  {examples.error ? (
                    <p role="alert" className="text-xs text-negative">
                      {examples.error}
                    </p>
                  ) : null}
                </div>
              ) : (
                <Button variant="secondary" onClick={() => setFilter("all")}>
                  View all
                </Button>
              )
            }
          />
        ) : (
          <ul aria-label="Items by deadline">
            {visible.map((item) => (
              <ItemRow key={item.id} item={item} onOpen={setSelected} />
            ))}
          </ul>
        )}
      </Card>

      <ItemPanel
        item={selected}
        onClose={() => setSelected(null)}
        onDeleteReceipt={(id) => {
          remove(id);
          setSelected(null);
          showToast({ tone: "neutral", message: "Receipt deleted." });
        }}
      />
    </div>
  );
}

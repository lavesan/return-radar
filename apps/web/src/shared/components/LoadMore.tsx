"use client";

import { Button } from "@repo/ui";

interface LoadMoreProps {
  sentinelRef: (node: HTMLElement | null) => void;
  onClick: () => void;
  shown: number;
  total: number;
}

/** The end of an infinite list: scrolling it into view loads the next page; the button is the keyboard / no-observer fallback. */
export function LoadMore({ sentinelRef, onClick, shown, total }: LoadMoreProps) {
  return (
    <div ref={sentinelRef} className="flex flex-col items-center gap-2 border-t border-border px-5 py-4 text-xs text-muted-foreground">
      <span aria-live="polite">
        Showing {shown} of {total}
      </span>
      <Button variant="ghost" size="sm" onClick={onClick}>
        Show more
      </Button>
    </div>
  );
}

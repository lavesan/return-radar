import { useCallback, useEffect, useRef, useState } from "react";

export const PAGE_SIZE = 10;

/**
 * Infinite scroll over data already in memory: shows `pageSize` rows and reveals `pageSize` more whenever the sentinel
 * scrolls into view. `resetKey` (e.g. filter + search text) sends it back to the first page. Without IntersectionObserver
 * (old browsers, tests) the sentinel's "Show more" button does the same job.
 */
export function useInfiniteSlice<T>(items: T[], resetKey: string, pageSize = PAGE_SIZE) {
  const [state, setState] = useState({ key: resetKey, count: pageSize });
  if (state.key !== resetKey) setState({ key: resetKey, count: pageSize }); // new filter/search: forget how far the user had scrolled
  const count = state.key === resetKey ? state.count : pageSize;
  const visible = items.slice(0, count);
  const hasMore = items.length > count;

  const showMore = useCallback(() => setState((s) => ({ key: resetKey, count: (s.key === resetKey ? s.count : pageSize) + pageSize })), [resetKey, pageSize]);

  const observer = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useCallback(
    (node: HTMLElement | null) => {
      observer.current?.disconnect();
      observer.current = null;
      if (!node || typeof IntersectionObserver === "undefined") return;
      observer.current = new IntersectionObserver((entries) => entries.some((e) => e.isIntersecting) && showMore(), { rootMargin: "200px" });
      observer.current.observe(node);
    },
    [showMore],
  );
  useEffect(() => () => observer.current?.disconnect(), []);

  return { visible, hasMore, showMore, sentinelRef, total: items.length };
}

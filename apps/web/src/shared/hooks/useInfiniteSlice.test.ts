import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useInfiniteSlice } from "./useInfiniteSlice";

const rows = Array.from({ length: 25 }, (_, i) => i);

describe("useInfiniteSlice", () => {
  it("shows 10, reveals 10 more each time, and says when there is nothing left", () => {
    const { result } = renderHook(() => useInfiniteSlice(rows, "k"));
    expect(result.current.visible).toHaveLength(10);
    expect(result.current.hasMore).toBe(true);
    act(() => result.current.showMore());
    expect(result.current.visible).toHaveLength(20);
    act(() => result.current.showMore());
    expect(result.current.visible).toHaveLength(25);
    expect(result.current.hasMore).toBe(false);
  });

  it("goes back to the first page when the reset key changes", () => {
    const { result, rerender } = renderHook(({ key }) => useInfiniteSlice(rows, key), { initialProps: { key: "a" } });
    act(() => result.current.showMore());
    expect(result.current.visible).toHaveLength(20);
    rerender({ key: "b" });
    expect(result.current.visible).toHaveLength(10);
  });

  it("does not bring back an old scroll depth when the original key returns (search, then clear)", () => {
    const { result, rerender } = renderHook(({ key }) => useInfiniteSlice(rows, key), { initialProps: { key: "all|" } });
    act(() => result.current.showMore());
    act(() => result.current.showMore());
    expect(result.current.visible).toHaveLength(25);
    rerender({ key: "all|mouse" });
    rerender({ key: "all|" });
    expect(result.current.visible).toHaveLength(10);
  });

  it("loads the next page when the sentinel scrolls into view", () => {
    let callback: IntersectionObserverCallback = () => {};
    globalThis.IntersectionObserver = class {
      constructor(cb: IntersectionObserverCallback) {
        callback = cb;
      }
      observe() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver;
    const { result } = renderHook(() => useInfiniteSlice(rows, "k"));
    act(() => result.current.sentinelRef(document.createElement("div")));
    act(() => callback([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver));
    expect(result.current.visible).toHaveLength(20);
    // @ts-expect-error cleanup of the stub
    delete globalThis.IntersectionObserver;
  });
});

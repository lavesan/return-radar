import { vi } from "vitest";

export const replace = vi.fn();
export const state = { pathname: "/", search: "" };

/** Factory for `vi.mock("next/navigation", ...)`: reads the URL from `state` so a test can start on `/?filter=expired`. */
export const navigationMock = () => ({
  useRouter: () => ({ replace, push: vi.fn() }),
  usePathname: () => state.pathname,
  useSearchParams: () => new URLSearchParams(state.search),
});

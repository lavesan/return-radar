# Testing

Every production-code change gets risk-based test validation: pick the smallest layer that protects the changed behavior, run it, then typecheck the affected workspace. **No test touches the network or spends API quota.**

## Layers

| Layer | Where | Tools |
|---|---|---|
| Pure logic (deadlines, parsing, formatting, schemas) | `packages/shared/src/*.test.ts` | Vitest |
| Server code: policy providers, rate limiter, env, `POST /api/policy` | `apps/web/src/server/**`, `apps/web/src/app/api/**` (`*.test.ts`) | Vitest; call the route's `POST` with a `Request`; inject a fake `fetch` into the Pricemend provider |
| Browser storage + hooks + screens | `apps/web/src/modules/receipts/**` (`*.test.ts(x)`) | Vitest, React Testing Library, `user-event`, MSW for `/api/policy`; `next/navigation` mocked via `src/test/navigation.ts` |
| Shared UI component | `packages/ui/src/<Name>/` | `<Name>.test.tsx` (RTL) **and** `<Name>.stories.tsx` (`play` + `LightAndDark`, run in a real browser) |
| Critical full-stack flow | `apps/e2e/tests/*.spec.ts` | Playwright against `next dev` started with an **empty** `PRICEMEND_API_KEY` (demo fixtures answer) |

## Commands

```bash
pnpm test:unit         # shared + web + ui (jsdom)
pnpm test:coverage     # same, with the 80% gate
pnpm test:stories      # ui stories in real Chromium
pnpm test:e2e          # Playwright (offline)
pnpm --filter web exec vitest run src/modules/receipts/components/DeadlinesScreen.test.tsx   # one file
```

Coverage: lines/functions/branches/statements ≥ **80%** in `web`, `shared` and `ui` — below it, add a test; never lower the threshold.

## Conventions

- **localStorage in tests:** Node 25 ships its own `localStorage` that shadows jsdom's; `src/test/setup.ts` replaces it with an in-memory `Storage` that is cleared after every test. Seed data with `seedReceipts()` from `src/test/fixtures.ts`.
- **Network:** MSW starts with `onUnhandledRequest: "error"` — a test that forgets to mock a request fails loudly instead of silently calling out.
- **Bug fixes:** write a regression test that reproduces the bug, see it fail for the right reason, then fix.
- **Never** delete/skip a failing test, weaken an assertion without confirming the requirement changed, or claim a command passed without running it.

## Choosing a layer

1. Pure rule (date math, parsing, money)? → unit test in `packages/shared`.
2. Server decision (which provider answers, budget, rate limit, error → fallback)? → server unit test with fakes.
3. What the user sees/does in one screen? → RTL test, MSW for the route.
4. A flow across pages/reloads (saved in the browser, URL filter)? → one Playwright test, only when a faster layer can't cover it.

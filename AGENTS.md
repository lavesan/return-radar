# AGENTS.md — Return Radar

> **Read this first.** It is the contract between this repo and any AI agent (Claude Code, Cursor, others) or person working in it. A stale AGENTS.md is worse than none — it steers the next agent toward wrong paths and invented conventions. **Update it in the same change** whenever the architecture below changes, and the same for every doc in `docs/` (a TTL, a route, a convention, a setup step): fix the doc in the same change and check sibling docs for the same claim.

## 1. What this project is

Return Radar is a **no-backend** tracker for **return deadlines**: paste the text of a receipt and it lists every item with its **last return day**, an urgency pill (days left) and a filterable list, soonest first. The jobs it must make effortless: (1) add a receipt in seconds by pasting text, (2) see at a glance what is about to expire, (3) know *where a deadline came from* (store's own statement / Pricemend / statutory fallback / demo) and how sure we are.

**There is no database and no separate API server.** Receipts live in the visitor's own `localStorage` (`modules/receipts/lib/receipt-store.ts`) — nothing is sent anywhere, so a public demo never exposes anyone's purchases. The only server code is one Next.js route, `POST /api/policy`, which looks up a store's return policy and is the **only** place the Pricemend key exists (`PRICEMEND_API_KEY`, server-only, never `NEXT_PUBLIC_`). Chain: store-documented policies (Mercado Livre, from a real order e-mail) → Pricemend (US/CA/UK/ES/IN/AU… — **not Brazil**) → 7-day statutory estimate. Without a key the demo fixtures answer. Hosted on Vercel's free tier.

## 2. Quick start

| I want to… | Run |
|---|---|
| Install + start everything | `pnpm install && pnpm dev` (→ http://localhost:5273; put `PRICEMEND_API_KEY` in `apps/web/.env.local` for real policies) |
| See / develop the components | `pnpm storybook` (light **and** dark side by side) |
| Typecheck · lint · build | `pnpm typecheck` · `pnpm lint` · `pnpm build` |
| Unit · e2e tests | `pnpm test:unit` · `pnpm test:e2e` (offline: the e2e server runs without a key) |
| Coverage (80% gate) · story interactions | `pnpm test:coverage` · `pnpm test:stories` |

## 3. Architecture

Turborepo monorepo, pnpm workspaces.

```
apps/
  web/           Next.js (App Router) — modular by feature (src/modules/receipts/); src/app/api/policy = the only server route; src/server/ = server-only code
  e2e/           Playwright, own workspace — see docs/testing.md
packages/
  ui/            Shared React components + Storybook (@repo/ui) — presentational only, no data fetching
  shared/        Pure domain logic + zod schemas used by the browser AND the server route (@repo/shared) — no React, unit-tested
  config/       Shared eslint / tsconfig / tailwind config — design tokens live in config/tailwind/tokens.css
docs/            conventions, testing, ui-components, design-system, design/ (references, direction, prototypes), tickets/
```

Ports: web **5273** (dev), **5283** (e2e). No auth, no database.

The reasoning behind every choice lives in the `new-project` skill this project was generated from — this file keeps only what an agent must get right *while making changes*.

## 4. Golden rules (the ones that break things if ignored)

1. **Reuse before you build.** Every repeating piece of UI is a component in `packages/ui`. Look there (and in `docs/ui-components.md`) before writing anything. **No raw `<input>`, `<textarea>`, `<select>`, `<button>`, `type="date"` in `apps/web` — no exceptions.**
2. **Tokens, never raw colors.** Use the semantic classes (`bg-background`, `text-foreground`, `border-border`, `text-positive`…), never a raw Tailwind color or a `dark:` variant. Missing token? Add it to `packages/config/tailwind/tokens.css` (light **and** dark) first.
3. **Design first.** New screen or pattern → read `docs/design-system.md`; if there's no design yet, propose it in Claude Design (a Design artifact, desktop + 393px, light + dark) **before** coding — process in design-system §8.
4. **Tests are mandatory** for every production-code change (§7). Never skip/delete a failing test to go green.
5. **Docs move with code.** Changing behavior a doc states as fact → fix the doc in the same change.
6. **Null checks:** `!value` / `!!value`, not `=== null` / `=== undefined` (one exception: tri-state fields — `docs/coding-conventions.md`).
7. **Never remove something the owner didn't explicitly name.** A suggestion, "legacy" or your own finding is a **warning in your reply**, not a deletion order. Before deleting, list every consumer and side effect.

8. **A deadline is never presented as certain unless the source says `confirmed`.** Mock, statutory and most Pricemend answers are `estimated` and the UI says so (`ItemPanel`). Never hard-code a store policy as if it were real — fixtures live only in `mock-policy.provider.ts` and are labelled demo; real store statements need a quote + source in `documented-store-policy.provider.ts`. *(Decision at scaffold, 2026-12-25.)*
9. **Date math is pure, UTC, `YYYY-MM-DD` strings** and lives in `packages/shared/src/deadline.ts`. Never use local-time `Date` arithmetic for a deadline — it shifts a day around midnight/DST.
10. **Money is integer cents** end to end (`priceCents`); format only at the edge with `formatMoney`.
11. **Receipt parsing is shared.** The preview and the saved items use the same `parseReceiptText`/`buildItemRows` from `@repo/shared`, so what the user sees before saving is what gets stored.
12. **The API key never reaches the browser, the repo or a log.** Server-only env, read in `src/server/env.ts`; `apps/web/.env.local` is git-ignored; the e2e suite asserts the route's response contains no key. *(Decision 2026-12-27, public demo on a free host.)*

## 5. Conventions — follow these, don't reinvent per file

- **Data & I/O:** components never call `fetch`/`localStorage` directly. Reads/writes go through the hooks in the module's `hooks/` (`useItems`, `useReceipts`, `useAddReceipt`, `useRemoveReceipt`) over the `receiptStore`; the policy lookup is `fetchPolicy` in `lib/add-receipt.ts`. Browser data is validated with zod on read (`parseStored`) — corrupt storage means an empty list, never a crash.
- **Forms:** react-hook-form + a zod schema via `zodResolver` — never hand-rolled validation.
- **Policy providers** (`src/server/policy/`): `BudgetedPolicyProvider(FallbackPolicyProvider(Pricemend over MCP → Pricemend over REST))`, or `…(MockPolicyProvider)` with no key. A failure degrades to `statutoryFallback()` in the route — adding a receipt never fails. The Pricemend trial allows 200 calls / 50 stores, so lookups are cached per instance, capped per day (`DAILY_UPSTREAM_BUDGET`) and rate-limited per caller. Only add a store to `documented-store-policy.provider.ts` with a real quote and its source.
- **MCP:** Pricemend is read through its MCP server first (`src/server/mcp/pricemend-mcp.ts`: `find_store` + `return_deadline` over Streamable HTTP), with the REST API as fallback. The app also serves its own MCP endpoint at `/api/mcp` (`return_deadline` tool, `src/server/mcp/return-radar-mcp.ts`) backed by the same provider.
- **Lists:** Deadlines and Receipts both have a search box (`SearchField` → `SearchInput`, debounced, matches item name + store, accents/case ignored: `lib/search.ts`) and infinite scroll over data already in memory (`useInfiniteSlice`: 10 rows, +10 when the `LoadMore` sentinel enters the viewport; it resets whenever the filter/search changes). **All money is USD**: `toUsdCents` converts at add time and again when reading older stored items.
- **MCP for agents working in this repo (not the app):** `.mcp.json` (Claude Code) and `.cursor/mcp.json` (Cursor) pre-configure the **Pricemend MCP server** (`https://pricemend.com/mcp`, tools `find_store`, `return_deadline`, `store_policy`…). **When you need a store's return policy or deadline, use those tools — never guess, scrape or call some other API.** The key is read from the `PRICEMEND_API_KEY` environment variable (export it in your shell; Claude Code and Cursor do not read `apps/web/.env.local`) and is never written in these files. Calls spend the same trial quota as the app (200 calls / 50 stores): ask for only what you need.
- **Module boundaries:** import from another module's `index.ts` barrel only, never reach into `modules/<other>/hooks/...`.
- **Backend resolvers stay thin** — business logic lives in the service.
- **Env vars:** validated once with zod at startup (`shared/lib/env.ts` on the frontend, `src/env.ts` on the backend). Add new vars there; never read `process.env`/`import.meta.env` ad hoc.
- **Responsive UI (required):** mobile-first, works at ~375px and desktop; navigation becomes a drawer/bottom bar below tablet; data tables become stacked cards on small screens — horizontal scroll alone is not enough.
- **UI state in the URL:** filters, tabs, sort, open/closed that must survive F5 live in the query string.
- **Loading/empty/error:** same-shape skeleton, icon + sentence + next action, error + retry — nothing pops in (`docs/design-system.md` §5).

Full list, with the reasoning behind each rule: `docs/coding-conventions.md`.

## 6. UI components — "I already have this, use it like this"

Read `docs/ui-components.md` first (catalog + copy-paste recipes). One component per repeating piece of UI, in `packages/ui` (`@repo/ui`):

| Need | Use |
|---|---|
| Dates / times | `DateTimePicker` (`onChange(value, state)` — `incomplete`/`invalid` must block submit, never count as empty) |
| Text / number / e-mail / password · multi-line · pick from a list · label + control | `Input` (`size`, `invalid`) · `Textarea` · `Select` · `Field` (`variant="caps"`, `hint`, `error`) |
| Search / filter / autocomplete · tick · on/off | `SearchInput` · `Checkbox` · `Switch` |
| Text button · icon-only button | `Button` (`primary\|secondary\|ghost\|danger\|dangerOutline\|link\|subtle\|plain`, `size`, `loading`, `icon`) · `IconButton` (`pressed`, `tooltip`) |
| Toggle pill (filter, tab, quick reason) · clickable row / section header / option | `Chip` · `ListButton` |
| Tabs · segmented switch · collapsible section | `Tabs` (`pills\|side\|underline`) · `SegmentedControl` · `Disclosure` |
| Filter bar with grouped filters | `FilterPanel` |
| Dialog · confirm · prompt · side/bottom panel | `Modal` (`placement` center\|right\|sheet) · `ConfirmDialog` · `PromptDialog` · `Drawer` |
| Hover/focus explanation · toast | `Tooltip` · `Toast` |
| Card · badge · KPI tile · signed delta | `Card` · `Badge` · `StatTile` (`variant="kpi"`) · `DeltaValue` |
| Mini charts / scores | `Sparkline` · `ScoreBar` · `ScoreRing` |
| Loading | `Skeleton` (+ rows/card variants) for blocks · `Loading` spinner only inside buttons/small things |
| Attach a file · theme switch | `FilePicker` · `ThemeToggle` |

- Anything reused, or clearly reusable, in >1 place goes in `packages/ui`, created **in the same change** with: `<Name>.tsx`, `<Name>.stories.tsx`, `<Name>.test.tsx` (RTL), an export in `src/index.ts`, and its row in `docs/ui-components.md` — no exceptions.
- **Every story file has (a) at least one `play` interaction (`storybook/test`) and (b) a `LightAndDark` story** (`ThemeComparison` + `expectLightAndDark` from `packages/ui/src/storybook/`). `component-conventions.test.ts` fails the build without them.
- Extend an existing component (new prop/variant) instead of building a near-duplicate. Pure rules (masks, validation, math) go in `*.helpers.ts` with their own test. One-off feature sections under `apps/web/src/modules/<feature>/components/` don't need a story, but their controls still come from `@repo/ui`.

## 7. Testing — mandatory for every production-code change

Full reference: `docs/testing.md`. **Core rule:** every production-code change gets risk-based test validation. Don't run the whole suite for every edit — pick the smallest layer that protects the changed behavior, run it, then typecheck the affected workspace.

| Change touches | Add/update | Run first |
|---|---|---|
| Pure logic (validators, formatters, business rules) | colocated `*.spec.ts(x)` unit test (in `packages/shared` if used by both sides) | that file |
| Server code (`src/server/**`, `src/app/api/**`) | colocated `*.test.ts`; call the route's `POST` with a `Request`; fake the upstream `fetch` | `pnpm --filter web test:unit` |
| Browser storage (`receiptStore`, `parseStored`) | `*.test.ts` against the in-memory `Storage` from `src/test/setup.ts` (Node 25's own `localStorage` shadows jsdom's) | `pnpm --filter web test:unit` |
| React component/form/hook | colocated `*.test.tsx`, RTL + `user-event`, MSW for network | `pnpm --filter web test:unit` |
| **Shared `packages/ui` component** | `<Name>.stories.tsx` (`play` + `LightAndDark`) **and** `<Name>.test.tsx` — both mandatory | `pnpm --filter ui test` |
| Critical full-stack workflow (login, one core flow) | `apps/e2e/tests/*.spec.ts` (Playwright) — only when a faster layer can't cover it | `pnpm --filter e2e test:e2e` |

- **Coverage:** every unit suite enforces ≥ 80% lines/functions/branches/statements (`pnpm test:coverage`). Below it → add a test, don't lower the threshold.
- **Bug fixes:** write a regression test that reproduces the bug, confirm it fails for the right reason, fix, confirm it passes.
- **Never:** delete/skip a failing test, weaken an assertion without confirming the requirement changed, or claim a command passed without running it. Report failures you didn't cause separately as pre-existing/unrelated/flaky.
- **No test touches the network or spends API quota.** Unit tests fake `fetch`/MSW; the e2e server starts with an empty `PRICEMEND_API_KEY`, so the demo fixtures answer.
- **Before calling a task done:** tests added/updated, targeted tests pass, affected-workspace typecheck + lint pass. If no test was needed (pure copy/styling), say why.

## 8. Before assuming something doesn't exist

- Look for an existing module/hook/component close to what you need — `apps/web/src/modules/`, `packages/ui/src/` and `packages/shared/src/` first.
- `apps/web/AGENTS.md` is written by `next dev` (Next's own agent rules for this Next version) — leave it in place and read it before touching routing/caching APIs.
- `DeadlinePill` (in `packages/ui`) is the signature element: tone comes from `urgencyOf` in `@repo/shared` (≤3d negative, ≤14d warning, else positive; expired = neutral "Venceu").

## 9. Related docs

- `docs/design-system.md` — **the UI/UX reference**: principles, tokens, screen anatomy, row/card patterns, loading/empty/error, mobile, the "new part with no design yet" process, UI PR checklist. Read before touching any screen.
- `docs/design/direction.md` · `docs/design/references.md` · `docs/design/prototypes/` — why the design looks the way it does: brief, palette/type/signature decisions, the research (Behance/Dribbble/product references) and the approved prototypes.
- `docs/ui-components.md` — catalog of every `packages/ui` component with "use it like this" recipes, the use/extend/create procedure and the light/dark Storybook rule. Update in the same change as any component.
- `docs/coding-conventions.md` — full conventions and why each exists.
- `docs/testing.md` — tools, where each test type belongs, how to run every layer, coverage policy.
- `docs/tickets/` — feature tickets created via the `/new-ticket` skill.

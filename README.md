# Return Radar

**Paste a receipt, see the last day to return each item.**

Return Radar is a small web app that answers a question every shopper eventually asks: *"Can I still send this back?"* You paste the text of a purchase, and the app lists every item with its **return deadline**, a countdown, and where that deadline came from. Return policies come from the [Pricemend](https://pricemend.com) API, including holiday extensions and stores that publish no deadline.

Live demo: https://return-radar-gamma.vercel.app

## What it does

- **Add a receipt by pasting its text.** The parser finds the store, the purchase date and each item with its price while you type, and shows a preview before you save. It understands US-style receipts (`12/20/2026`, `$1,299.00`) as well as written dates (`Dec 20, 2026`), ISO dates, and `R$`, `€`, `£` amounts.
- **A countdown list, most urgent first.** Each item shows its last return day and a pill with the days left (green, amber, or grey "Expired"). Four summary cards show open deadlines, items due in 7 days, the total value still returnable, and expired items.
- **Filter and search.** Filter by *All / Due in 7 days / Expired* (kept in the URL, so a refresh keeps it) and search items or stores by name, ignoring accents and case.
- **Infinite scrolling.** Lists show 10 rows and reveal 10 more as you reach the end, on both the Deadlines and Receipts pages.
- **Item details.** Opening an item shows the purchase date, return window, last day, and the **deadline source** with a confidence label. A holiday extension is explained in plain words (for example, "purchases Oct 30 to Dec 31 can be returned until Jan 15").
- **One currency.** Everything is shown in US dollars. Amounts in other currencies are converted when saved, at fixed reference rates.
- **Light and dark themes, responsive layout.** A sidebar on desktop, a bottom bar on mobile.
- **First visit shows a populated demo.** New visitors start with 15 sample items, so the screens are never empty. A real Mercado Livre order set shows the fallback behaviour, and sample purchases from Apple, Best Buy, Nike, Target and Nordstrom show real Pricemend answers.

## How it works

```
 Browser (React, Next.js)                              Server (one route)
┌──────────────────────────────────┐                ┌────────────────────────────┐
│ paste text ─► parser (shared)    │                │ POST /api/policy           │
│ preview items                    │  store + date  │  validate ─► rate limit    │
│ save ───────────────────────────────────────────► │  daily budget ─► cache     │
│                                  │ ◄───────────── │  Pricemend (MCP, then REST)│
│ receipts, items, policy cache    │  return policy │  else 7-day estimate       │
│ live in localStorage             │                └────────────────────────────┘
└──────────────────────────────────┘
```

**There is no database and no separate backend.**

- **Your data stays in your browser.** Receipts and items are stored in `localStorage` and validated with zod on every read; corrupt storage means an empty list, never a crash. Search, filtering and infinite scrolling all work on that local data, with no network calls.
- **One server route does the lookup.** When you save a receipt, the browser sends only the store name and purchase date to `POST /api/policy`. This route is the only place the Pricemend API key exists (server-only environment variable), so the key never reaches the browser.
- **Where a deadline comes from**, in order:
  1. **Pricemend** over its **MCP server** (`find_store` to resolve the store, then `return_deadline`).
  2. **Pricemend REST API**, if the MCP call fails.
  3. A **7-day statutory estimate** (Brazilian consumer law, art. 49) when the store is not covered or anything fails. It is always labelled "estimated", so adding a receipt never fails.

  Pricemend does not cover Brazil, so Mercado Livre items use the estimate. With no API key configured, built-in demo policies answer instead.
- **Honest confidence.** A deadline is shown as certain only when the source says `confirmed`. Estimates are labelled as estimates.
- **Frugal with a trial quota.** The trial key allows 200 calls and 50 stores, so lookups are cached on the server per instance, capped per day, and rate limited per caller. In the browser, a per-store policy cache (7 days) means pasting several receipts from the same store makes one lookup.

## Tech stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript (strict) · Tailwind CSS v4 · react-hook-form + zod · Vitest + Testing Library + MSW · Playwright · Storybook · Turborepo + pnpm.

## Project structure

```
apps/
  web/        Next.js app: UI screens by feature (src/modules/receipts), the policy route (src/app/api/policy), server code (src/server)
  e2e/        Playwright end-to-end tests
packages/
  shared/     Pure domain logic used by browser and server: receipt parser, date and deadline math (UTC, YYYY-MM-DD), money formatting and currency conversion, zod schemas
  ui/         Design system with Storybook: every reusable component, with stories (light and dark) and tests
  config/     Shared ESLint, TypeScript and Tailwind (design tokens) configuration
docs/         Conventions, testing, design system, UI component catalog
```

Notable decisions:

- Money is **integer cents** end to end; formatting happens only at the edge.
- Date math is **pure and UTC** on `YYYY-MM-DD` strings, so a deadline never shifts a day around midnight or daylight saving.
- The preview and the saved items use **the same parser**, so what you see before saving is what gets stored.
- The Pricemend client, policy providers (budget, fallback, mock) and rate limiter are small, separate, unit-tested pieces behind one interface.

## Run it locally

Requires Node 22+ and pnpm.

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local   # optional: set PRICEMEND_API_KEY for real policies
pnpm dev            # http://localhost:5273
pnpm storybook      # design system, light and dark side by side
```

Without a key, the app runs with built-in demo policies.

| Command | What it does |
|---|---|
| `pnpm typecheck` · `pnpm lint` · `pnpm build` | Static checks and production build |
| `pnpm test:unit` · `pnpm test:coverage` | Unit and component tests (80% coverage gate) |
| `pnpm test:e2e` | Playwright flows against a server running without a key |
| `pnpm test:stories` | Storybook interaction tests |

## Deploy

Hosted on Vercel's free tier. Import the repo, set **Root Directory** to `apps/web` (the included `vercel.json` handles install and build for the monorepo) and add `PRICEMEND_API_KEY` as an environment variable. Nothing else to provision.

## Working with AI agents in this repo

The repo ships configuration so Claude Code and Cursor work consistently:

- [`AGENTS.md`](AGENTS.md): the contract for contributors and agents (architecture, rules, conventions, testing).
- `.mcp.json` and `.cursor/mcp.json`: pre-configure the **Pricemend MCP server**, so an agent that needs a store's return policy asks Pricemend instead of guessing or calling another API. The key is read from the `PRICEMEND_API_KEY` environment variable and is never stored in the repo.

More: [design system](docs/design-system.md) · [UI components](docs/ui-components.md) · [testing](docs/testing.md) · [coding conventions](docs/coding-conventions.md).

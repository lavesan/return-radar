# Return Radar

Paste a receipt, see the **last day to return each item**. A no-backend Next.js app: your receipts live in **your browser's localStorage** (nothing is uploaded), and one server route (`/api/policy`) looks up each store's return policy.

Turborepo monorepo: `apps/web` (Next.js), `packages/shared` (pure domain logic), `packages/ui` (design system + Storybook), `apps/e2e` (Playwright).

```bash
pnpm install
cp apps/web/.env.example apps/web/.env.local   # optional: add PRICEMEND_API_KEY for real policies
pnpm dev            # http://localhost:5273
pnpm storybook      # components, light and dark
```

## Where the deadlines come from

1. **The store's own statement**, when we have a quote (Mercado Livre: "devolver até 30 dias após o recebimento").
2. **[Pricemend](https://pricemend.com)** API — US, Canada, UK, Spain, India, Australia… (not Brazil). Needs `PRICEMEND_API_KEY`, used **only on the server**.
3. **Statutory fallback** — 7 days (CDC art. 49), always flagged as an estimate.

Without a key the app uses built-in demo policies. Every item shows its source and confidence.

## Deploy (Vercel, free tier)

Import the repo, set **Root Directory** to `apps/web` (the included `vercel.json` handles install/build for the monorepo) and add `PRICEMEND_API_KEY` as an environment variable. No database, nothing else to provision.

Contributor/agent contract: [`AGENTS.md`](AGENTS.md). Design: [`docs/design-system.md`](docs/design-system.md).

## MCP

Return Radar talks to Pricemend through its **MCP server** (`https://pricemend.com/mcp`, tools `find_store` and `return_deadline`), and falls back to the REST API if MCP is unavailable. It also exposes its own MCP endpoint at `/api/mcp` with a `return_deadline` tool, so any MCP client (Claude, for example) can ask it for a return deadline.

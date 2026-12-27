# Coding conventions

Full reasoning behind the rules summarized in `AGENTS.md`. If you're an AI agent working in this repo: when a pattern here conflicts with what feels idiomatic in general, follow this doc — it means a person on this project chose it deliberately.

## Truthiness checks over explicit null/undefined comparison

Use:
```ts
if (!value) { ... }
if (!!value) { ... }
```
Not:
```ts
if (value === null) { ... }
if (value !== null) { ... }
if (value === undefined) { ... }
```

Why: most values in this codebase can be either `null` or `undefined` depending on where they came from (a Prisma optional field is `null`, an unset object property is `undefined`) — checking only one of the two is a common source of bugs that `!value`/`!!value` sidesteps entirely, since it's falsy-safe either way.

**Exception:** when `null` and `undefined` are deliberately used to mean two different things on the same field (a genuine tri-state — e.g. `null` means "explicitly cleared by the user" vs `undefined` means "never set"), use the explicit `=== null` / `=== undefined` check and leave a one-line comment saying why, so the next person (human or agent) doesn't "simplify" it back to `!value` and silently collapse the distinction.

Also avoid `== null` (loose equality) as a stand-in for "check both" — it works, but `!value`/`!!value` is what the rest of the codebase uses, and mixing styles is its own source of confusion.

## No `any`

Use `unknown` and narrow it, or use the generated types from `packages/types` / Prisma. If a type genuinely can't be known, that's usually a sign something upstream (a GraphQL type, a Prisma model) is missing a field, not a reason to reach for `any`.

## Components: named exports, one per file, organized and colocated

App code (anything outside `apps/web/src/app` or `apps/web/src/routes`) uses named exports, one component per file, filename matching the export. **Exception:** Next.js `page.tsx`/`layout.tsx` files require a default export — that's a framework constraint, not something to "fix".

Keep components readable and single-responsibility: if a component's JSX is deeply nested or it's juggling several unrelated pieces of state, extract a sub-component or a hook rather than letting one file keep growing. A component complex enough to need its own sub-parts gets its own folder (`ComponentName/ComponentName.tsx`, `ComponentName/useComponentName.ts`, plus its story/test — see below), colocated rather than scattered across shared folders.

**Reusability decides where a component lives — and that has a consequence.** A component used (or clearly reusable) in more than one place belongs in `packages/ui`, not duplicated locally. Every component in `packages/ui` requires both a `.stories.tsx` and a `.test.tsx` alongside it, always:

```
packages/ui/src/
├── Button/
│   ├── Button.tsx
│   ├── Button.stories.tsx    # visual states, variants, both themes
│   └── Button.test.tsx       # behavior: callbacks fire, state changes, a11y roles
```

The story and the test aren't redundant — the story answers "what does this look like in every state" (browsable, catches visual regressions and untested prop combinations), the test answers "does it actually work" (a prop callback firing, a controlled value updating) and is what keeps failing in CI if a refactor breaks behavior the story wouldn't visibly show. A component that's genuinely local to one call site doesn't need either — this rule triggers on reuse, not on every component in the codebase. **Form fields are never "local":** every `<input>`, `<textarea>`, `<select>` and date/time field goes through `Input`, `Textarea`, `Select` and `DateTimePicker` from `packages/ui` (see `docs/ui-components.md`). Each story also carries a `play` interaction and runs as a real-browser test (`pnpm test:stories`), and **every component has a `LightAndDark` story** (light and dark side by side via `ThemeComparison`, asserted by `expectLightAndDark`) — a component without one is not done. Shared controls: `Input`, `Textarea`, `Select`, `Field`, `SearchInput`, `Checkbox`, `Switch`, `Button`, `IconButton`, `Modal`, `DateTimePicker`.

## Data fetching stays in hooks

Never call `axios`/the API client directly inside a component body. Every request is its own hook (`useInvoices`, `useCreateInvoice`, etc.) under the owning module's `hooks/` folder, built on React Query. This is what keeps "add a new request" a one-file change — see the frontend section of the originating scaffold skill for the full pattern if you're adding the first hook in a new module.

## Forms

`react-hook-form` + a `zod` schema resolved via `@hookform/resolvers/zod`. The TS type for the form values is derived with `z.infer<typeof schema>`, never hand-written separately — schema and type must never be able to drift apart.

## Dark mode: semantic tokens, not raw colors or `dark:` variants

Every color on a component should come from a semantic token (`bg-background`, `text-foreground`, `text-muted-foreground`, `border-border`, etc.), defined once as CSS variables in `packages/ui/src/styles/tokens.css` and flipped by the `.dark` class on `<html>`. Don't write `dark:bg-gray-900` or a raw `bg-white` on a component — both mean the next design tweak has to be hunted down across every component instead of changed in one file. If a component needs a color that has no token yet, add the token first, then use it — don't reach for a one-off `dark:` class as a shortcut.

## Module boundaries

Each feature module (frontend `modules/<feature>/`, backend `src/<domain>/`) exposes only what's meant to be used elsewhere through its `index.ts` barrel (frontend) or by exporting only its service, never its resolver (backend). Reaching into another module's internal files directly is the one pattern to flag in review regardless of how small the change looks.

## Backend resolvers stay thin

A resolver's job is to receive args/context and call the service — validation, business rules, and DB queries live in the service. If a resolver method is more than a few lines, that logic almost certainly belongs in the service instead.

## Env vars

Every environment variable is declared once in a zod schema (`shared/lib/env.ts` on the frontend, `src/env.ts` on the backend) and parsed at startup. Nothing else reads `process.env`/`import.meta.env` directly — import the validated, typed object instead. Adding a var means adding it to the schema first; if it's missing there, the app should fail to start, not fail at the point of use.

## Responsive UI (required)

The product must be usable on phones as well as desktops (~375px and up). This is a standing requirement for every scaffolded project, not an optional polish pass.

Rules for agents and reviewers:

- Prefer **mobile-first** Tailwind: base styles for the narrowest viewport, then `sm:` / `md:` / `lg:` for wider layouts.
- Layout containers use fluid widths (`w-full`, `max-w-*`) — avoid fixed pixel widths that force horizontal scroll.
- Desktop nav must have a mobile equivalent (hamburger + drawer, bottom nav, or similar). Closing the drawer on navigate / overlay click is required.
- Primary data tables must ship a **card/stacked mobile layout** below the project's tablet breakpoint — `overflow-x-auto` alone is not enough for multi-column tables.
- Shared `packages/ui` components should be checked at a narrow Storybook viewport.
- If the project has a design prototype with explicit breakpoints, match those (document them here when they differ from Tailwind defaults).

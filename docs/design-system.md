# Design system — the UI/UX reference for everything new

**Read before creating or changing any screen, section, card or control in `apps/web`.** Nothing new is born in the "default" look. This file is the visual language and the page patterns; `docs/ui-components.md` is the component catalog (props, recipes, how to create one); `docs/design/direction.md` records *why* the palette/type/signature were chosen and `docs/design/references.md` the research behind them. Keep all four in sync in the same change.

## 1. Principles

- **One palette, by token.** Ink-green neutrals (near-black `#080e0e` dark, cool off-white light), **one** cyan accent (`#087a94` light / `#22c7e6` dark) for action/selection; positive/negative/warning **only** when they mean something. Always a token class (`bg-surface-elevated`, `text-muted-foreground`, `border-border`) — never a raw color or `dark:`. Tokens live in `packages/config/tailwind/tokens.css` and switch with the theme on their own.
- **Numbers in mono** (`font-mono tabular-nums`); text in Geist Sans (numbers/dates in Geist Mono). Signed values are colored **and** signed (`+12.4%`, `−$40.40`) — color is never the only signal.
- **Nothing pops in.** Loading = the **same shape** as the content (skeleton, same height). A new filter keeps the screen stable.
- **What matters up front, the rest one click away.** Summary in the list; full detail in a **side panel** (`Modal placement="right"`), never giant stacked cards.
- **Same features.** A redesign never removes information or an action.
- **Mobile for real (375–440px).** Every screen is designed for the phone too (§6).
- **Signature element:** **`DeadlinePill`** — a pill with a progress arc and the days left in mono (`25d`, `Hoje`, `Venceu`). Positive > 14d, warning ≤ 14d, negative ≤ 3d, neutral once expired. Rules in `@repo/shared` (`urgencyOf`), see `docs/design/direction.md`.

## 2. Tokens

| Token | Use |
|---|---|
| `background` / `surface` / `surface-elevated` | page / inner block / card |
| `foreground` / `muted-foreground` / `subtle-foreground` | primary / secondary / tertiary text |
| `border` / `border-strong` | lines / hover outline |
| `accent` (+`-muted`, `-foreground`) | action, selection, active tab, link |
| `positive` / `negative` / `warning` / `neutral` (+`-muted`) | gain/ok, loss/error, attention, neutral |
| `highlight` (+`-muted`) | optional secondary brand hue (assistant/AI, "new") |
| `series-1…6` | categorical chart colors |
| `--radius-card` · `--shadow-card/-pop/-accent` | card radius · elevation |

Micro-interactions (`tokens.css`): `ds-rise-in` (enter rising 4px), `ds-pop-in` (dialog), `ds-slide-in-right` (side panel), `ds-slide-in-up` (mobile sheet), `ds-shimmer` (skeleton). Card hover: lift 2px + `border-strong`, 150ms. `prefers-reduced-motion` switches all of it off.

## 3. Anatomy of a screen

```
Header       title (text-2xl font-semibold) + 1 muted line (+ actions on the right: Button primary/secondary)
KPIs         strip of StatTile variant="kpi" — 4 cards; a swipe carousel on mobile
Filters      ONE row of 32px controls (SegmentedControl sm, SearchInput sm, Select sm, Chip md)
Content      list/table in a card; or list + detail panel (desktop) / side panel (mobile)
Page end     collapsible sections: Disclosure variant="section"
```

- **Card:** `rounded-[var(--radius-card)] border border-border bg-surface-elevated shadow-[var(--shadow-card)]`; inner block `rounded-lg border border-border bg-surface p-3`.
- **Filters:** every control 32px high; state in the **URL** (query string), never only `useState`; "Clear filters" appears only when a filter is active.
- **Tabs:** `Tabs variant="pills"` (view switch), `"side"` (settings menu), `"underline"` (rare). Active tab in the URL.
- **Create something (short form):** primary button in the header opens `Modal placement="sheet"` (side panel on desktop, **bottom sheet on mobile**), buttons in `footer` (Cancel / Create).
- **Empty state:** `text-subtle-foreground` icon + one `text-muted-foreground` sentence + the next action, centered in the block.

## 4. Row and card patterns

<List the project's own recurring rows/cards here as they are designed — "Operation row", "Invoice card"… — each: which components compose it, which fields, which actions. Start with the signature element.>

- **Repeating lists:** CSS grid with `minmax` columns that shrink to a minimum — never fixed widths (their sum overflows a laptop).
- **Choosing among many rich items:** never a `Select` — a `Modal size="xl"` with search + chips, list on the left, detail on the right; one column + "Back to list" on mobile.

## 5. Loading, empty and error

- **First load of a block** → same-shape skeleton: `SkeletonRows`, `SkeletonCard`, `StatTile loading`, `Skeleton`. All with a `label`.
- **Filter change** → `placeholderData: keepPreviousData` (previous list stays, dimmed, `aria-busy`); periodic polling never flashes.
- **Spinner (`Loading`)** only for small things: inside a button (`loading`), "loading more…".
- **Error** → `text-negative` sentence + a retry `Button`; never an empty block.
- Select/option lists that depend on a query: fetch only what the label needs.

## 6. Mobile (mandatory, 375–440px)

- Bottom navigation (or hamburger drawer) below `lg`; the rest under "More".
- Horizontally scrolling strips (KPIs, tabs): `scroll-px-4`, `py-1` (the active outline isn't clipped), `scrollbar-none`.
- Icon square inside a flex row: `shrink-0`. Number badges: `whitespace-nowrap`; a header with a right-hand counter: `flex-wrap`.
- Multi-column tables become stacked cards below `sm`/`lg` — horizontal scroll alone is not enough.
- Touch targets ≥ 40px.

## 7. Controls — use the app's own

Never a raw `<input>`, `<select>`, `<textarea>`, `<button>` in `apps/web`. `Select` is the app's (popover list, Escape closes only the list). Dates: `DateTimePicker`. Dialogs: `Modal` / `ConfirmDialog` / `PromptDialog`. Catalog and recipes: `docs/ui-components.md`.

## 8. A new part with no design yet — the process

1. **Screenshot** of the current state (or a sketch).
2. **Proposal in Claude Design**, built by Claude Code itself: a **Design** artifact (`claude-artifacts` connector: `guide` with `intent: "design"` → `create_from_type`), private, using these tokens, the existing components (§3–§7) and the screenshot as reference. Exact layout (rows/columns, hierarchy, empty, loading), dark **and** light, desktop **and** 393px. Send the link before implementing.
3. **Implement only with `@repo/ui`** — extend a component (new prop/variant) instead of making a near-duplicate; text and data are the app's real ones (the mockup invents examples).
4. **Test as a user:** browser test in `apps/e2e` (desktop **and** 393px), unit for pure rules, story with `play` + `LightAndDark` for a component; check light/dark/mobile screenshots.
5. **Document in the same change:** this file (new pattern), `docs/ui-components.md` (component/variant), `docs/design/references.md` (new reference).

## 9. UI PR checklist

- [ ] Tokens only; no raw color, no `dark:`; numbers mono, signed and colored.
- [ ] `@repo/ui` controls; no raw element; the app's `Select`.
- [ ] Loading in the content's shape (same height/order); empty with icon + sentence; error with retry.
- [ ] State that matters (filter, tab, open/closed) in the URL.
- [ ] 393px: nothing clipped, squeezed or overflowing sideways.
- [ ] Browser test green + `pnpm build`.
- [ ] Docs updated (this file / `ui-components.md` / `direction.md`).

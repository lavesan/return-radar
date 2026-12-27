# Design direction — Return Radar

Decided in Phase 0 (2026-12-25) from `docs/design/references.md`. `packages/config/tailwind/tokens.css` and `packages/ui` implement exactly this — if one changes, change the other in the same change.

## Brief
- **Who / where / how often:** one person (the owner) who shops online and in stores, on phone and laptop, checking a few times a week and right after a purchase.
- **Jobs the app must make effortless:** (1) paste a receipt/order and get every item's *last return day*; (2) see at a glance what expires soon; (3) never miss a deadline.
- **Feeling:** calm, precise, trustworthy. Nothing flashy — it is a tool you glance at.
- **Density:** medium — roomy rows (40px), four KPIs, one list. Mobile is first-class.
- **Avoid:** gamification, illustrations, rainbow status colors, full-row red backgrounds, chart junk.

## Decisions
- **Palette:** ink-green neutral ramp (light `#f5f6f2` page / `#ffffff` cards / text `#10201c`; dark `#080e0e` page / `#0c1415` cards / text `#ecf4f1`), **one** accent cyan (`#087a94` light, `#22c7e6` dark, ≥ 4.5:1 text contrast on the page in both). Urgency reuses semantic tokens only: `positive` (> 14 days), `warning` (≤ 14 days), `negative` (≤ 3 days / last day / expired), `neutral` (no deadline known). `highlight` (violet) is reserved for "estimated" data (policy not confirmed).
- **Type:** Geist Sans (UI) + Geist Mono (every number, date and amount, `tabular-nums`); scale 12/13/14/16/20/28; weights 400/500/600.
- **Shape & depth:** card radius `0.75rem`; borders carry separation; soft layered shadow only on cards and popovers.
- **Spacing & control heights:** 4px base; controls 32px (dense filters) / 40px (default and mobile touch); card padding 12–16px.
- **Motion:** 120–200ms rise-in / pop-in / slide-in; skeleton shimmer; everything off under `prefers-reduced-motion`.
- **Signature element:** the **`DeadlinePill`** — a rounded pill with a thin progress arc and the number of days left in mono (`12d`, `Hoje`, `Venceu`), toned by urgency. It is the first thing the eye lands on in every row.
- **Iconography:** `lucide-react`, 16/20px, 1.5px stroke.

## Prototype
`docs/design/prototypes/` — HTML prototype of the approved screens. See the published link in the project's README once shared.

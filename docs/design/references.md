# Design references

Collected in Phase 0 on 2026-12-25 (Behance, Dribbble, product design systems). **Principles only — never copy a layout, logo or asset 1:1.** Add to this list whenever a new screen type is designed. Browsing was read-only (no logins, no downloads); Behance/Dribbble result lists were read as text and thumbnails, so entries from them cite the *project and designer* and the pattern we took from the category, not a pixel-level copy.

| # | Source | URL | Designer / product | What we take from it | Used in |
|---|---|---|---|---|---|
| 1 | Behance — "fintech dashboard ui" (most appreciated) | https://www.behance.net/search/projects?search=fintech%20dashboard%20ui&sort=appreciations | Keel — Fintech SaaS Dashboard (Maksym Trokoz) | KPI strip on top, dense table below, one accent, numbers as the hero | Dashboard KPIs + list |
| 2 | Behance — same search | same | Ledgerix Dashboard — SaaS CRM & UX UI (multiple owners) | Calm neutral surfaces, status as small colored pills instead of full-row colors | Deadline pill, list rows |
| 3 | Behance — same search | same | Maven Finance Management (Orbix Studio) | Mobile finance list: big amount, muted meta line, one tap to detail | Mobile list row |
| 4 | Behance — same search | same | Runo — AI-powered Fintech Platform (Maria Korniichuk) | Side-panel detail instead of a new page; AI/assistant surfaces get their own secondary hue | Item detail panel, `highlight` token |
| 5 | Behance — "receipt expense tracker app ui" | https://www.behance.net/search/projects?search=receipt%20expense%20tracker%20app%20ui&sort=appreciations | Otto AI Subscription Tracker | "Renews in N days" countdown as the primary signal of each row | Deadline pill (signature) |
| 6 | Behance — same search | same | AI-powered expense tracker mobile app | Add-expense by pasting text/receipt as a bottom sheet, not a full form page | Add-receipt sheet |
| 7 | Dribbble — "receipt scanner app" | https://dribbble.com/search/receipt-scanner-app | AI Receipt Scanner (Gapsy Studio) | Parsed receipt shown as an itemized list with per-item status right after scan | Receipt detail |
| 8 | Dribbble — same search | same | Receipt Scanner App Mobile iOS (Purrweb) | Single prominent primary action ("Add receipt"), everything else secondary | Header actions |
| 9 | Dribbble — "dashboard data table dark" | https://dribbble.com/search/dashboard-data-table-dark | Dark data-table shots (Muhsin, Zahra Rasool among results) | Dark mode = near-black with low-contrast borders, accent used sparingly | Dark tokens |
| 10 | Linear — "How we redesigned the Linear UI" | https://linear.app/now/how-we-redesigned-the-linear-ui | Karri Saarinen / Linear | Reduce visual noise, keep alignment, increase hierarchy and density of navigation; a redesign should feel like an evolution, not a rebuild | Sidebar/header chrome, density |
| 11 | Vercel Geist | https://vercel.com/geist/introduction | Vercel | High-contrast accessible colors, Geist Sans + Geist Mono pairing, component set incl. Empty State, Skeleton, Status Dot, Relative Time Card | Type pair, empty states, relative dates |
| 12 | Shopify Polaris | https://shopify.dev/docs/api/polaris | Shopify | Consistent admin patterns: index tables with filters, resource detail, empty states with a next action | List + filter bar |

## Takeaways by theme

- **Palette & depth:** warm-ink neutrals, one cyan accent, borders (not shadows) carry separation in dark mode (#9, #10).
- **Typography & numerals:** Geist Sans + Geist Mono; money and days always mono, tabular (#1, #11).
- **Density & tables:** dense but airy rows, 40px target, muted meta line under the title (#1, #3).
- **Cards / KPI tiles:** four KPI tiles, number first, one-line hint, tiny trailing visual (#1, #2).
- **Filters & forms:** paste-text sheet, one primary field, optional extras collapsed (#6, #8).
- **Empty / loading / error states:** icon + one sentence + the next action; skeleton in row shape (#11, #12).
- **Mobile layouts:** list rows become two-line cards; detail as a bottom sheet (#3, #4).
- **Motion:** short rise-in only; no decorative animation (#10).

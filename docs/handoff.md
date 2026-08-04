# Developer handoff — MiroTech Ops Intelligence

## Tokens
CSS variables live in `src/styles/tokens.css` and are mirrored in Tailwind `@theme` in `src/index.css`.

Prefer tokens over hard-coded hex except inside SVG brand marks and chart series that need explicit Recharts colors.

## Layout
- Marketing shell: sticky header, sample-data banner, footer disclaimer.
- Product shell: dark ink sidebar (desktop), horizontal chip nav (mobile), persistent sample anomaly toast on large screens.

## Components to treat as system primitives
- `MetricCard` — KPI with tone variants (`default` | `good` | `warn` | `risk`)
- `Panel` — white bordered content surface
- `ScreenHeader` — title + subtitle + optional action
- `BrandMark` — logo mark (`light` for dark backgrounds)

## Data
All demo metrics load from `src/data/sample-ops.json`. Keep the top-level `disclaimer` field and UI “SAMPLE DATA” labels whenever metrics appear.

## States
`/app/states` documents empty, loading, success, and error patterns. New list screens should reuse these copy patterns.

## Accessibility
- Maintain contrast on teal buttons (white text on `#0D9488`).
- Do not rely on color alone for anomaly status — include text labels.
- Charts should include tooltips with numeric values.

## Routing map
See `src/App.tsx` for marketing and `/app/*` product routes.

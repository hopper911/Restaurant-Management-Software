# MiroTech Ops Intelligence

Self-initiated portfolio concept by **Kiril Mironyuk** — a fictional B2B SaaS workspace for monitoring cloud spend, software subscriptions, AI API usage, and automation health.

> **Credibility rule:** All metrics are labeled **sample data**. This is not a commercial product and is not affiliated with North.Cloud or any employer.

## Live surfaces

| Surface | Path |
| --- | --- |
| Marketing homepage | `/` |
| Product overview | `/product` |
| Pricing | `/pricing` |
| Interactive product demo | `/app` |
| Case study | `/case-study/mirotech` |
| Sales & launch collateral | `/collateral` |

## Figma

Design source of truth: [MiroTech Ops Intelligence (Figma)](https://www.figma.com/design/83s82hQQsvrs4LSVfamIGN)

Includes:
- **01 Brand System** — color variables, guidelines, logo direction, type ramp
- **02 Product UX** — eight hi-fi screens, mobile anomaly notification, empty/loading/success/error states

Clickable prototype for portfolio review: the coded `/app` demo (same screens + sample data). Additional component-library and sales-collateral artboards can be extended in Figma when MCP quota allows; coded previews already live at `/collateral`.

## Stack

- Vite + React 18 + TypeScript
- Tailwind CSS v4
- Recharts
- React Router

## Develop

```bash
npm install
npm run dev
```

Build:

```bash
npm run build
npm run preview
```

## Docs

- [Brand system](docs/brand.md)
- [Developer handoff](docs/handoff.md)
- [Case study narrative](docs/case-study.md)

## Positioning

Growing companies use dozens of technology services but lack one clear view of cost, utilization, automation health, and optimization opportunities. MiroTech consolidates those signals into one understandable workspace with sourced recommendations and savings forecasts.

**Tagline:** See what your operations are *really* telling you.

**Brand:** Network-M logo · navy `#0A1628` · blue `#2563EB` · cyan `#22D3EE` · green `#7DDC65` · Manrope. SVG kit in `public/brand/`.

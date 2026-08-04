import { NavLink, Outlet } from 'react-router-dom'
import { SampleBanner } from './SampleBanner'
import { BrandMark } from './BrandMark'

const marketingLinks = [
  { to: '/', label: 'Home' },
  { to: '/product', label: 'Product' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/case-study/mirotech', label: 'Case study' },
]

export default function Layout() {
  return (
    <div className="min-h-screen">
      <SampleBanner />
      <header className="sticky top-0 z-40 border-b border-fog/60 bg-paper/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <NavLink to="/" className="flex items-center gap-3">
            <BrandMark />
            <div>
              <div className="font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-ink">
                MiroTech
              </div>
              <div className="text-[11px] uppercase tracking-[0.16em] text-muted">
                Ops Intelligence
              </div>
            </div>
          </NavLink>
          <nav className="hidden items-center gap-6 md:flex">
            {marketingLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `text-sm transition ${isActive ? 'font-semibold text-teal' : 'text-slate hover:text-ink'}`
                }
                end={link.to === '/'}
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <NavLink
              to="/app"
              className="rounded-[10px] bg-ink px-4 py-2 text-sm font-medium text-signal-soft transition hover:bg-ink-soft"
            >
              Open demo
            </NavLink>
          </div>
        </div>
      </header>
      <Outlet />
      <footer className="mt-20 border-t border-fog bg-ink text-cloud">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-5 py-10 md:flex-row md:items-end md:justify-between">
          <div>
            <BrandMark light />
            <p className="mt-3 max-w-md text-sm text-fog">
              Self-initiated portfolio concept by Kiril Mironyuk. Not a commercial product.
              Metrics shown are labeled sample data.
            </p>
          </div>
          <p className="font-mono text-xs text-muted">© 2026 MiroTech concept</p>
        </div>
      </footer>
    </div>
  )
}

import { NavLink, Outlet } from 'react-router-dom'
import { SampleBanner } from './SampleBanner'
import { LogoLockup } from './BrandMark'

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
          <NavLink to="/" aria-label="MiroTech home">
            <LogoLockup size={36} />
          </NavLink>
          <nav className="hidden items-center gap-6 md:flex">
            {marketingLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `text-sm transition ${isActive ? 'font-semibold text-blue' : 'text-slate hover:text-ink'}`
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
              className="rounded-[10px] bg-ink px-4 py-2 text-sm font-medium text-cyan transition hover:bg-ink-soft"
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
            <LogoLockup light size={36} />
            <p className="mt-4 max-w-md text-sm text-fog">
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

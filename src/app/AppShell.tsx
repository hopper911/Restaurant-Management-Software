import { NavLink, Outlet, Link } from 'react-router-dom'
import {
  Activity,
  Bot,
  Cloud,
  Gauge,
  KeyRound,
  LayoutDashboard,
  LineChart,
  Sparkles,
  Wallet,
} from 'lucide-react'
import { BrandMark } from '../components/BrandMark'
import data from '../data/sample-ops.json'

const nav = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/expenses', label: 'Expenses', icon: Wallet },
  { to: '/app/ai-usage', label: 'AI API usage', icon: Sparkles },
  { to: '/app/subscriptions', label: 'Subscriptions', icon: KeyRound },
  { to: '/app/automations', label: 'Automations', icon: Activity },
  { to: '/app/forecast', label: 'Forecast', icon: LineChart },
  { to: '/app/assistant', label: 'AI assistant', icon: Bot },
  { to: '/app/onboarding', label: 'Onboarding', icon: Cloud },
  { to: '/app/states', label: 'UI states', icon: Gauge },
]

export function AppShell() {
  return (
    <div className="min-h-screen bg-[#e9eef2] text-ink">
      <div className="mx-auto flex min-h-[calc(100vh-28px)] max-w-[1400px]">
        <aside className="hidden w-64 shrink-0 border-r border-fog bg-ink text-cloud md:flex md:flex-col">
          <div className="flex items-center gap-3 border-b border-white/10 px-5 py-5">
            <BrandMark light size={32} />
            <div>
              <p className="font-[family-name:var(--font-display)] text-sm font-bold text-white">
                MiroTech
              </p>
              <p className="text-[10px] uppercase tracking-[0.14em] text-signal">Ops Intelligence</p>
            </div>
          </div>
          <nav className="flex-1 space-y-1 p-3">
            {nav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-2 rounded-[10px] px-3 py-2 text-sm transition ${
                    isActive ? 'bg-white/10 text-signal' : 'text-fog hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                <item.icon size={16} />
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="border-t border-white/10 p-4 text-xs text-muted">
            <p>{data.company}</p>
            <p className="mt-1 text-fog">{data.period}</p>
            <Link to="/" className="mt-3 inline-block text-signal hover:underline">
              ← Marketing site
            </Link>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex items-center justify-between gap-3 border-b border-fog bg-white/80 px-4 py-3 backdrop-blur md:px-6">
            <div className="md:hidden">
              <BrandMark size={28} />
            </div>
            <div>
              <p className="text-xs text-muted">Workspace</p>
              <p className="text-sm font-semibold">{data.company}</p>
            </div>
            <Link
              to={`/app/recommendations/${data.recommendations[0].id}`}
              className="rounded-[10px] bg-teal px-3 py-2 text-xs font-semibold text-white"
            >
              {data.executive.openRecommendations} recommendations
            </Link>
          </header>
          <div className="flex gap-2 overflow-x-auto border-b border-fog bg-white px-3 py-2 md:hidden">
            {nav.slice(0, 6).map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `whitespace-nowrap rounded-full px-3 py-1 text-xs ${
                    isActive ? 'bg-ink text-signal' : 'bg-cloud text-slate'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
          <main className="flex-1 p-4 md:p-6">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Mobile anomaly notification mock */}
      <div className="pointer-events-none fixed bottom-4 right-4 z-50 hidden w-[280px] overflow-hidden rounded-[18px] border border-fog bg-ink p-4 text-cloud shadow-[var(--shadow-lift)] lg:block">
        <p className="text-[10px] uppercase tracking-[0.16em] text-amber">Mobile anomaly</p>
        <p className="mt-1 text-sm font-semibold text-white">AI spend +3.2× on Experiment X</p>
        <p className="mt-1 text-xs text-fog">Tap to open recommendation · sample alert</p>
      </div>
    </div>
  )
}

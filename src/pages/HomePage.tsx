import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import data from '../data/sample-ops.json'
import { BrandMark } from '../components/BrandMark'

const currency = (n: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n)

export function HomePage() {
  return (
    <main>
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              'linear-gradient(rgba(15,28,36,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(15,28,36,0.04) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
          }}
        />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-5 pb-20 pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pt-20">
          <div>
            <div className="animate-fade-up mb-6 flex items-center gap-3">
              <BrandMark size={48} />
              <div>
                <p className="font-[family-name:var(--font-display)] text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                  MiroTech
                </p>
                <p className="text-xs uppercase tracking-[0.2em] text-teal">Ops Intelligence</p>
              </div>
            </div>
            <h1 className="animate-fade-up-delay max-w-xl text-4xl font-bold text-ink sm:text-5xl lg:text-[3.4rem]">
              One workspace for spend, subscriptions, AI usage, and automation health.
            </h1>
            <p className="animate-fade-up-delay-2 mt-5 max-w-lg text-lg text-muted">
              Growing companies run dozens of services without a clear view of cost, utilization,
              or what to fix next. MiroTech brings the signal into one operational picture.
            </p>
            <div className="animate-fade-up-delay-2 mt-8 flex flex-wrap gap-3">
              <Link
                to="/app"
                className="rounded-[10px] bg-teal px-5 py-3 text-sm font-semibold text-white shadow-[var(--shadow-soft)] transition hover:bg-[#0f766e]"
              >
                Explore product demo
              </Link>
              <Link
                to="/case-study/mirotech"
                className="rounded-[10px] border border-fog bg-white/70 px-5 py-3 text-sm font-semibold text-ink transition hover:border-teal/40"
              >
                Read the case study
              </Link>
            </div>
          </div>

          <div className="animate-chart relative overflow-hidden rounded-[24px] border border-fog/80 bg-ink p-5 text-cloud shadow-[var(--shadow-lift)] sm:p-6">
            <div className="mb-4 flex items-start justify-between gap-3">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-signal">Executive view</p>
                <p className="mt-1 font-[family-name:var(--font-display)] text-2xl font-bold text-white">
                  {currency(data.executive.monthlySpend)}
                  <span className="ml-2 text-sm font-normal text-fog">this month</span>
                </p>
              </div>
              <div className="rounded-[10px] bg-white/5 px-3 py-2 text-right">
                <p className="text-[11px] text-fog">Projected savings</p>
                <p className="tabular text-lg text-signal">{currency(data.executive.projectedSavings)}</p>
              </div>
            </div>
            <div className="h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.spendTrend}>
                  <defs>
                    <linearGradient id="spendFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2DD4BF" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="#2DD4BF" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid stroke="rgba(197,212,222,0.12)" vertical={false} />
                  <XAxis dataKey="month" stroke="#5c7383" tickLine={false} axisLine={false} />
                  <YAxis hide />
                  <Tooltip
                    contentStyle={{
                      background: '#1a2d3a',
                      border: '1px solid #2a3f4d',
                      borderRadius: 10,
                      color: '#e8eef2',
                    }}
                    formatter={(value: number) => currency(value)}
                  />
                  <Area
                    type="monotone"
                    dataKey="spend"
                    stroke="#2DD4BF"
                    fill="url(#spendFill)"
                    strokeWidth={2.5}
                  />
                  <Area
                    type="monotone"
                    dataKey="optimized"
                    stroke="#F59E0B"
                    fill="transparent"
                    strokeWidth={2}
                    strokeDasharray="4 4"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-3 font-mono text-[11px] text-muted">
              Sample data · Helix Commerce (fictional) · Jul 2026
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-16">
        <h2 className="text-3xl font-bold text-ink">Built for the people who own the bill</h2>
        <p className="mt-3 max-w-2xl text-muted">
          Three roles, one shared truth — finance visibility, operational ownership, and technical
          actionability without exporting another spreadsheet.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {[
            {
              role: 'Founder / CFO',
              copy: 'Defensible savings forecasts, risk posture, and spend trends that survive board scrutiny.',
            },
            {
              role: 'Operations manager',
              copy: 'Subscription ownership, renewals, unused licenses, and workflow health in one queue.',
            },
            {
              role: 'Technical lead',
              copy: 'API anomalies, automation failures, and recommendations with evidence — ready to approve.',
            },
          ].map((item) => (
            <article
              key={item.role}
              className="rounded-[16px] border border-fog/80 bg-white/60 p-6 backdrop-blur-sm"
            >
              <h3 className="text-xl font-bold text-ink">{item.role}</h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">{item.copy}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-fog/70 bg-white/50">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-5 py-14 md:flex-row md:items-center">
          <div>
            <h2 className="text-3xl font-bold text-ink">See the product workspace</h2>
            <p className="mt-2 max-w-xl text-muted">
              Eight high-fidelity screens with realistic sample metrics, recommendation detail, and
              an AI assistant grounded in sourced answers.
            </p>
          </div>
          <Link
            to="/product"
            className="rounded-[10px] bg-ink px-5 py-3 text-sm font-semibold text-signal-soft transition hover:bg-ink-soft"
          >
            Product overview
          </Link>
        </div>
      </section>
    </main>
  )
}

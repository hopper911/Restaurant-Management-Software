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
import data from '../../data/sample-ops.json'
import { MetricCard, Panel, ScreenHeader, currency } from '../ui'

export function DashboardPage() {
  const e = data.executive
  return (
    <div className="animate-fade-up space-y-6">
      <ScreenHeader
        title="Executive dashboard"
        subtitle="Spend, savings, risk, and operational health at a glance."
        action={
          <span className="rounded-full bg-cloud px-3 py-1 font-mono text-[11px] text-muted">
            SAMPLE DATA
          </span>
        }
      />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard label="Monthly spend" value={currency(e.monthlySpend)} hint={data.period} />
        <MetricCard
          label="Projected savings"
          value={currency(e.projectedSavings)}
          hint={`${Math.round(e.savingsConfidence * 100)}% confidence`}
          tone="good"
        />
        <MetricCard label="Risk score" value={`${e.riskScore}/100`} hint="Lower is better" tone="warn" />
        <MetricCard label="Ops health" value={`${e.opsHealth}%`} hint={`${e.automationFailures} automation failures`} />
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="Spend vs optimized path">
          <div className="h-64 animate-chart">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data.spendTrend}>
                <CartesianGrid stroke="#e8eef2" vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickFormatter={(v) => `$${Math.round(v / 1000)}k`} width={48} tickLine={false} axisLine={false} />
                <Tooltip formatter={(v: number) => currency(v)} />
                <Area type="monotone" dataKey="spend" stroke="#2563EB" fill="#A5F3FC" strokeWidth={2} />
                <Area type="monotone" dataKey="optimized" stroke="#f59e0b" fill="transparent" strokeDasharray="4 4" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>
        <Panel title="Open recommendations">
          <ul className="space-y-3">
            {data.recommendations.map((rec) => (
              <li key={rec.id}>
                <Link
                  to={`/app/recommendations/${rec.id}`}
                  className="block rounded-[12px] border border-fog p-3 transition hover:border-blue/50"
                >
                  <p className="text-sm font-semibold text-ink">{rec.title}</p>
                  <p className="mt-1 text-xs text-muted">
                    {currency(rec.savings)}/mo · {rec.status} · {rec.owner}
                  </p>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  )
}

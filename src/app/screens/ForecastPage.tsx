import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import data from '../../data/sample-ops.json'
import { MetricCard, Panel, ScreenHeader, currency } from '../ui'

export function ForecastPage() {
  const e = data.executive
  return (
    <div className="animate-fade-up space-y-6">
      <ScreenHeader
        title="Savings forecast"
        subtitle="Current versus optimized spend with confidence notes."
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="Current path (Jul)" value={currency(e.monthlySpend)} />
        <MetricCard label="Optimized path" value={currency(e.optimizedSpend)} tone="good" />
        <MetricCard
          label="Confidence"
          value={`${Math.round(e.savingsConfidence * 100)}%`}
          hint="Based on 45-day utilization windows"
        />
      </div>
      <Panel title="Five-month projection">
        <div className="h-72 animate-chart">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data.forecast}>
              <CartesianGrid stroke="#e8eef2" vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} />
              <YAxis tickFormatter={(v) => `$${Math.round(v / 1000)}k`} width={48} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => currency(v)} />
              <Legend />
              <Line type="monotone" dataKey="current" stroke="#e11d48" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="optimized" stroke="#2563EB" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-3 text-xs text-muted">
          Confidence notes: staging rightsizing assumes weekday schedule windows; seat reclaim
          assumes owners confirm within 14 days. Sample forecast only.
        </p>
      </Panel>
    </div>
  )
}

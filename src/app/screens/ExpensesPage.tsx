import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import data from '../../data/sample-ops.json'
import { Panel, ScreenHeader, currency } from '../ui'

export function ExpensesPage() {
  return (
    <div className="animate-fade-up space-y-6">
      <ScreenHeader
        title="Cloud + software expenses"
        subtitle="Cost trends, vendors, teams, and budget variance."
      />
      <Panel title="Vendor spend by category">
        <div className="h-72 animate-chart">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.vendors}>
              <CartesianGrid stroke="#e8eef2" vertical={false} />
              <XAxis dataKey="name" tickLine={false} axisLine={false} interval={0} angle={-20} textAnchor="end" height={60} />
              <YAxis tickFormatter={(v) => `$${Math.round(v / 1000)}k`} width={48} tickLine={false} axisLine={false} />
              <Tooltip formatter={(v: number) => currency(v)} />
              <Bar dataKey="spend" fill="#0d9488" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
      <Panel title="Vendor inventory">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.08em] text-muted">
              <tr>
                <th className="pb-2 font-medium">Vendor</th>
                <th className="pb-2 font-medium">Category</th>
                <th className="pb-2 font-medium">Team</th>
                <th className="pb-2 font-medium">Spend</th>
                <th className="pb-2 font-medium">Trend</th>
              </tr>
            </thead>
            <tbody>
              {data.vendors.map((v) => (
                <tr key={v.name} className="border-t border-fog">
                  <td className="py-3 font-medium">{v.name}</td>
                  <td className="py-3 text-muted">{v.category}</td>
                  <td className="py-3 text-muted">{v.team}</td>
                  <td className="tabular py-3">{currency(v.spend)}</td>
                  <td className={`tabular py-3 ${v.trend > 10 ? 'text-risk' : v.trend < 0 ? 'text-ok' : 'text-muted'}`}>
                    {v.trend > 0 ? '+' : ''}
                    {v.trend}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}

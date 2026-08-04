import data from '../../data/sample-ops.json'
import { MetricCard, Panel, ScreenHeader, currency } from '../ui'

export function AiUsagePage() {
  const total = data.aiUsage.reduce((sum, row) => sum + row.cost, 0)
  return (
    <div className="animate-fade-up space-y-6">
      <ScreenHeader
        title="AI API usage"
        subtitle="Usage, model costs, teams, and anomalies."
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="AI spend (month)" value={currency(total)} />
        <MetricCard label="Models tracked" value={String(new Set(data.aiUsage.map((r) => r.model)).size)} />
        <MetricCard
          label="Anomalies"
          value={String(data.aiUsage.filter((r) => r.anomaly).length)}
          tone="risk"
          hint="Requires review"
        />
      </div>
      <Panel title="Usage by model / team">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.08em] text-muted">
              <tr>
                <th className="pb-2 font-medium">Model</th>
                <th className="pb-2 font-medium">Team</th>
                <th className="pb-2 font-medium">Tokens (M)</th>
                <th className="pb-2 font-medium">Cost</th>
                <th className="pb-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.aiUsage.map((row) => (
                <tr key={`${row.model}-${row.team}`} className="border-t border-fog">
                  <td className="py-3 font-medium">{row.model}</td>
                  <td className="py-3 text-muted">{row.team}</td>
                  <td className="tabular py-3">{row.tokens}</td>
                  <td className="tabular py-3">{currency(row.cost)}</td>
                  <td className="py-3">
                    {row.anomaly ? (
                      <span className="rounded-full bg-risk/10 px-2 py-1 text-xs font-semibold text-risk">
                        Anomaly
                      </span>
                    ) : (
                      <span className="rounded-full bg-ok/10 px-2 py-1 text-xs font-semibold text-ok">
                        Normal
                      </span>
                    )}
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

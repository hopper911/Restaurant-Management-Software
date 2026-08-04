import data from '../../data/sample-ops.json'
import { Panel, ScreenHeader, currency } from '../ui'

const statusStyle: Record<string, string> = {
  healthy: 'bg-ok/10 text-ok',
  underused: 'bg-amber/15 text-amber',
  unused: 'bg-risk/10 text-risk',
}

export function SubscriptionsPage() {
  return (
    <div className="animate-fade-up space-y-6">
      <ScreenHeader
        title="Subscription inventory"
        subtitle="Ownership, utilization, renewals, and unused licenses."
      />
      <Panel>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="text-xs uppercase tracking-[0.08em] text-muted">
              <tr>
                <th className="pb-2 font-medium">Subscription</th>
                <th className="pb-2 font-medium">Owner</th>
                <th className="pb-2 font-medium">Seats</th>
                <th className="pb-2 font-medium">Utilization</th>
                <th className="pb-2 font-medium">Renewal</th>
                <th className="pb-2 font-medium">Monthly</th>
                <th className="pb-2 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {data.subscriptions.map((s) => {
                const util = Math.round((s.used / s.seats) * 100)
                return (
                  <tr key={s.name} className="border-t border-fog">
                    <td className="py-3 font-medium">{s.name}</td>
                    <td className="py-3 text-muted">{s.owner}</td>
                    <td className="tabular py-3">
                      {s.used}/{s.seats}
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="h-2 w-24 overflow-hidden rounded-full bg-cloud">
                          <div
                            className="h-full rounded-full bg-teal"
                            style={{ width: `${util}%` }}
                          />
                        </div>
                        <span className="tabular text-xs text-muted">{util}%</span>
                      </div>
                    </td>
                    <td className="tabular py-3 text-muted">{s.renewal}</td>
                    <td className="tabular py-3">{currency(s.monthly)}</td>
                    <td className="py-3">
                      <span className={`rounded-full px-2 py-1 text-xs font-semibold ${statusStyle[s.status]}`}>
                        {s.status}
                      </span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </Panel>
    </div>
  )
}

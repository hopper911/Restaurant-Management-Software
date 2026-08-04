import data from '../../data/sample-ops.json'
import { MetricCard, Panel, ScreenHeader } from '../ui'

export function AutomationsPage() {
  const failures = data.automations.reduce((sum, a) => sum + a.failures, 0)
  return (
    <div className="animate-fade-up space-y-6">
      <ScreenHeader
        title="Automation health"
        subtitle="Failures, runtime, volume, and business impact."
      />
      <div className="grid gap-3 sm:grid-cols-3">
        <MetricCard label="Workflows" value={String(data.automations.length)} />
        <MetricCard label="Failures (7d)" value={String(failures)} tone={failures ? 'warn' : 'good'} />
        <MetricCard
          label="At-risk impact"
          value={data.automations.filter((a) => a.health !== 'ok').map((a) => a.impact).join(' · ') || 'None'}
        />
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {data.automations.map((a) => (
          <Panel key={a.name}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-semibold text-ink">{a.name}</h3>
                <p className="mt-1 text-xs text-muted">Impact: {a.impact}</p>
              </div>
              <span
                className={`rounded-full px-2 py-1 text-xs font-semibold ${
                  a.health === 'ok' ? 'bg-ok/10 text-ok' : 'bg-amber/15 text-amber'
                }`}
              >
                {a.health}
              </span>
            </div>
            <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-[10px] bg-paper p-2">
                <dt className="text-[10px] uppercase text-muted">Failures</dt>
                <dd className="tabular text-sm font-semibold">{a.failures}</dd>
              </div>
              <div className="rounded-[10px] bg-paper p-2">
                <dt className="text-[10px] uppercase text-muted">Runtime</dt>
                <dd className="tabular text-sm font-semibold">{a.runtimeMin}m</dd>
              </div>
              <div className="rounded-[10px] bg-paper p-2">
                <dt className="text-[10px] uppercase text-muted">Volume</dt>
                <dd className="tabular text-sm font-semibold">{a.volume}</dd>
              </div>
            </dl>
          </Panel>
        ))}
      </div>
    </div>
  )
}

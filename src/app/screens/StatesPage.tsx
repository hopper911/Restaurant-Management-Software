import { Panel, ScreenHeader } from '../ui'

export function StatesPage() {
  return (
    <div className="animate-fade-up space-y-6">
      <ScreenHeader
        title="Empty, loading, success, error"
        subtitle="Production-ready state patterns for the Ops Intelligence system."
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Panel title="Empty">
          <div className="flex min-h-40 flex-col items-center justify-center rounded-[12px] border border-dashed border-fog bg-paper text-center">
            <p className="font-semibold text-ink">No connectors yet</p>
            <p className="mt-1 max-w-xs text-sm text-muted">
              Import cloud billing or SaaS subscriptions to populate this view.
            </p>
            <button type="button" className="mt-4 rounded-[10px] bg-ink px-3 py-2 text-xs font-semibold text-signal">
              Start onboarding
            </button>
          </div>
        </Panel>
        <Panel title="Loading">
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-12 animate-[pulse-soft_1.4s_ease-in-out_infinite] rounded-[10px] bg-cloud"
                style={{ animationDelay: `${i * 0.12}s` }}
              />
            ))}
          </div>
        </Panel>
        <Panel title="Success">
          <div className="rounded-[12px] border border-ok/30 bg-ok/5 p-4">
            <p className="font-semibold text-ok">Recommendation approved</p>
            <p className="mt-1 text-sm text-muted">
              Seat reclaim queued. Owners notified. Tracking $7.4k/mo sample savings.
            </p>
          </div>
        </Panel>
        <Panel title="Error">
          <div className="rounded-[12px] border border-risk/30 bg-risk/5 p-4">
            <p className="font-semibold text-risk">Connector failed</p>
            <p className="mt-1 text-sm text-muted">
              AWS cost export timed out. Retry with refreshed read-only credentials.
            </p>
            <button type="button" className="mt-3 text-sm font-semibold text-risk underline">
              Retry connection
            </button>
          </div>
        </Panel>
      </div>
    </div>
  )
}

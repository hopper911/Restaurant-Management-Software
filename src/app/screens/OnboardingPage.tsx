import data from '../../data/sample-ops.json'
import { Panel, ScreenHeader } from '../ui'

export function OnboardingPage() {
  return (
    <div className="animate-fade-up mx-auto max-w-2xl space-y-6">
      <ScreenHeader
        title="Onboarding"
        subtitle="Connect sources, map owners, invite the people who act on recommendations."
      />
      <Panel>
        <ol className="space-y-4">
          {data.onboarding.map((step, i) => (
            <li key={step} className="flex gap-4 rounded-[12px] border border-fog p-4">
              <span className="tabular flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-ink text-sm text-signal">
                {i + 1}
              </span>
              <div>
                <p className="font-semibold text-ink">{step}</p>
                <p className="mt-1 text-xs text-muted">Read-only where possible · sample flow</p>
              </div>
            </li>
          ))}
        </ol>
        <button
          type="button"
          className="mt-6 w-full rounded-[10px] bg-teal py-3 text-sm font-semibold text-white"
        >
          Continue setup
        </button>
      </Panel>
    </div>
  )
}

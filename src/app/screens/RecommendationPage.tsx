import { Link, useParams } from 'react-router-dom'
import data from '../../data/sample-ops.json'
import { Panel, ScreenHeader, currency } from '../ui'

export function RecommendationPage() {
  const { id } = useParams()
  const rec = data.recommendations.find((r) => r.id === id) ?? data.recommendations[0]

  return (
    <div className="animate-fade-up mx-auto max-w-3xl space-y-6">
      <ScreenHeader
        title="Recommendation detail"
        subtitle="Issue, evidence, savings estimate, risk, and approval."
      />
      <Panel>
        <p className="text-xs uppercase tracking-[0.12em] text-teal">{rec.status} · {rec.owner}</p>
        <h2 className="mt-2 text-2xl font-bold text-ink">{rec.title}</h2>
        <p className="mt-3 text-muted">{rec.issue}</p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-[12px] bg-paper p-4">
            <p className="text-xs text-muted">Estimated savings</p>
            <p className="tabular mt-1 text-3xl font-bold text-teal">{currency(rec.savings)}/mo</p>
          </div>
          <div className="rounded-[12px] bg-paper p-4">
            <p className="text-xs text-muted">Risk</p>
            <p className="mt-1 text-sm text-ink">{rec.risk}</p>
          </div>
        </div>
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-ink">Evidence</h3>
          <p className="mt-2 text-sm text-muted">{rec.evidence}</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <button
            type="button"
            className="rounded-[10px] bg-teal px-4 py-2 text-sm font-semibold text-white"
          >
            Approve recommendation
          </button>
          <button
            type="button"
            className="rounded-[10px] border border-fog px-4 py-2 text-sm font-semibold text-ink"
          >
            Request more evidence
          </button>
          <Link to="/app/assistant" className="rounded-[10px] border border-fog px-4 py-2 text-sm font-semibold text-ink">
            Ask assistant
          </Link>
        </div>
      </Panel>
      <div className="flex gap-3 text-sm">
        {data.recommendations.map((r) => (
          <Link
            key={r.id}
            to={`/app/recommendations/${r.id}`}
            className={`rounded-full px-3 py-1 ${r.id === rec.id ? 'bg-ink text-signal' : 'bg-cloud text-slate'}`}
          >
            {r.id}
          </Link>
        ))}
      </div>
    </div>
  )
}

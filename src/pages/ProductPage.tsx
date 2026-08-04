import { Link } from 'react-router-dom'

const screens = [
  { name: 'Executive dashboard', purpose: 'Spend, savings, risk, and operational health at a glance.' },
  { name: 'Cloud + software expenses', purpose: 'Cost trends, vendors, teams, and budget variance.' },
  { name: 'AI API usage', purpose: 'Usage, model costs, teams, and anomalies.' },
  { name: 'Subscription inventory', purpose: 'Ownership, utilization, renewals, and unused licenses.' },
  { name: 'Automation health', purpose: 'Failures, runtime, volume, and business impact.' },
  { name: 'Recommendation detail', purpose: 'Issue, evidence, savings estimate, risk, and approval.' },
  { name: 'Savings forecast', purpose: 'Current versus optimized spend with confidence notes.' },
  { name: 'AI assistant', purpose: 'Plain-language questions with sourced answers and next steps.' },
]

export function ProductPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-14">
      <p className="text-xs uppercase tracking-[0.18em] text-blue">Product</p>
      <h1 className="mt-3 max-w-3xl text-4xl font-bold text-ink sm:text-5xl">
        Ops Intelligence turns fragmented tech spend into an actionable workspace.
      </h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Connect billing, SaaS, AI APIs, and automations. Surface waste, anomalies, and savings with
        evidence — then route approvals to the right owner.
      </p>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link
          to="/app"
          className="rounded-[10px] bg-blue px-5 py-3 text-sm font-semibold text-white hover:bg-blue-deep"
        >
          Launch interactive demo
        </Link>
        <Link
          to="/app/onboarding"
          className="rounded-[10px] border border-fog bg-white px-5 py-3 text-sm font-semibold text-ink"
        >
          View onboarding
        </Link>
      </div>

      <ol className="mt-14 grid gap-4 md:grid-cols-2">
        {screens.map((screen, i) => (
          <li
            key={screen.name}
            className="flex gap-4 rounded-[16px] border border-fog/80 bg-white/70 p-5"
          >
            <span className="tabular text-sm text-blue">{String(i + 1).padStart(2, '0')}</span>
            <div>
              <h2 className="text-lg font-bold text-ink">{screen.name}</h2>
              <p className="mt-1 text-sm text-muted">{screen.purpose}</p>
            </div>
          </li>
        ))}
      </ol>

      <section className="mt-16 rounded-[24px] bg-ink p-8 text-cloud sm:p-10">
        <h2 className="text-2xl font-bold text-white">States that feel production-ready</h2>
        <p className="mt-3 max-w-2xl text-fog">
          Empty, loading, success, and error patterns are part of the product system — plus a
          mobile anomaly notification for after-hours spend spikes.
        </p>
        <Link
          to="/app/states"
          className="mt-6 inline-flex rounded-[10px] bg-signal px-4 py-2 text-sm font-semibold text-ink"
        >
          Inspect UI states
        </Link>
      </section>
    </main>
  )
}

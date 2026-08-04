import { Link } from 'react-router-dom'

const tiers = [
  {
    name: 'Signal',
    price: '$49',
    period: 'per seat / mo',
    blurb: 'For founding teams consolidating SaaS and cloud visibility.',
    features: ['Up to 5 connectors', 'Executive dashboard', 'Weekly savings digest', 'Email support'],
  },
  {
    name: 'Command',
    price: '$129',
    period: 'per seat / mo',
    blurb: 'For ops and finance teams running recommendations and approvals.',
    features: [
      'Unlimited connectors',
      'AI API + automation health',
      'Recommendation workflow',
      'Role-based access',
      'Slack alerts',
    ],
    featured: true,
  },
  {
    name: 'Fleet',
    price: 'Custom',
    period: 'annual',
    blurb: 'For multi-entity companies that need SSO, audit trails, and dedicated success.',
    features: ['SSO / SCIM', 'Audit exports', 'Custom data retention', 'Dedicated CSM', 'SLA'],
  },
]

export function PricingPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-14">
      <p className="text-xs uppercase tracking-[0.18em] text-blue">Pricing</p>
      <h1 className="mt-3 text-4xl font-bold text-ink sm:text-5xl">Simple seats. Clear outcomes.</h1>
      <p className="mt-4 max-w-2xl text-lg text-muted">
        Sample pricing for this portfolio concept. Figures illustrate packaging — not a live offer.
      </p>

      <div className="mt-12 grid gap-6 lg:grid-cols-3">
        {tiers.map((tier) => (
          <article
            key={tier.name}
            className={`rounded-[20px] border p-6 ${
              tier.featured
                ? 'border-blue bg-ink text-cloud shadow-[var(--shadow-lift)]'
                : 'border-fog bg-white/70'
            }`}
          >
            <h2 className={`text-2xl font-bold ${tier.featured ? 'text-white' : 'text-ink'}`}>
              {tier.name}
            </h2>
            <p className={`mt-2 text-sm ${tier.featured ? 'text-fog' : 'text-muted'}`}>{tier.blurb}</p>
            <p className="mt-6 font-[family-name:var(--font-display)] text-4xl font-bold">
              {tier.price}
            </p>
            <p className={`text-sm ${tier.featured ? 'text-signal' : 'text-muted'}`}>{tier.period}</p>
            <ul className="mt-6 space-y-2 text-sm">
              {tier.features.map((f) => (
                <li key={f} className="flex gap-2">
                  <span className={tier.featured ? 'text-signal' : 'text-blue'}>✓</span>
                  {f}
                </li>
              ))}
            </ul>
            <Link
              to="/app"
              className={`mt-8 block rounded-[10px] px-4 py-3 text-center text-sm font-semibold ${
                tier.featured
                  ? 'bg-signal text-ink hover:bg-signal-soft'
                  : 'bg-ink text-signal-soft hover:bg-ink-soft'
              }`}
            >
              Open demo
            </Link>
          </article>
        ))}
      </div>
    </main>
  )
}

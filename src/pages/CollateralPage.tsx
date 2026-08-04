import { Link } from 'react-router-dom'

const assets = [
  {
    title: 'Sales one-pager',
    body: 'Problem, audiences, product proof points, and a sample ROI callout for Helix Commerce.',
  },
  {
    title: '10-slide sales presentation',
    body: 'Market tension → workspace → screens → recommendation loop → pricing → next step.',
  },
  {
    title: 'Solution brief',
    body: 'Two-page brief for ops and finance stakeholders covering connectors, security posture, and outcomes.',
  },
  {
    title: 'LinkedIn ads (3)',
    body: 'CFO savings forecast · Ops subscription waste · Tech lead anomaly response.',
  },
  {
    title: 'Four-slide carousel',
    body: 'See spend → Find waste → Approve fixes → Forecast savings.',
  },
  {
    title: 'Launch email',
    body: 'Product announcement with demo CTA and sample savings narrative.',
  },
  {
    title: 'Webinar / event banner',
    body: '“Operational Clarity for Growing Tech Stacks” — registration visual.',
  },
]

export function CollateralPage() {
  return (
    <main className="mx-auto max-w-6xl px-5 py-14">
      <p className="text-xs uppercase tracking-[0.18em] text-teal">Marketing & sales</p>
      <h1 className="mt-3 text-4xl font-bold text-ink">Launch and sales enablement</h1>
      <p className="mt-4 max-w-2xl text-muted">
        Collateral designed as part of the MiroTech system. Full artboards live in Figma; on-page
        previews below mirror the messaging and layout for portfolio review.
      </p>
      <a
        href="https://www.figma.com/design/83s82hQQsvrs4LSVfamIGN"
        target="_blank"
        rel="noreferrer"
        className="mt-6 inline-flex rounded-[10px] bg-ink px-4 py-2 text-sm font-semibold text-signal-soft"
      >
        View in Figma
      </a>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {assets.map((asset) => (
          <article key={asset.title} className="rounded-[16px] border border-fog bg-white/70 p-6">
            <h2 className="text-xl font-bold text-ink">{asset.title}</h2>
            <p className="mt-2 text-sm text-muted">{asset.body}</p>
          </article>
        ))}
      </div>

      {/* Visual previews */}
      <section className="mt-16 space-y-10">
        <OnePagerPreview />
        <DeckPreview />
        <AdsPreview />
        <EmailPreview />
        <BannerPreview />
      </section>

      <div className="mt-12">
        <Link to="/case-study/mirotech" className="text-sm font-semibold text-teal">
          ← Back to case study
        </Link>
      </div>
    </main>
  )
}

function OnePagerPreview() {
  return (
    <div className="overflow-hidden rounded-[20px] border border-fog bg-white shadow-[var(--shadow-soft)]">
      <div className="border-b border-fog bg-ink px-6 py-4 text-signal-soft">
        <p className="text-xs uppercase tracking-[0.16em]">Sales one-pager</p>
        <h3 className="font-[family-name:var(--font-display)] text-2xl font-bold text-white">
          MiroTech Ops Intelligence
        </h3>
      </div>
      <div className="grid gap-6 p-6 md:grid-cols-2">
        <div>
          <h4 className="font-bold text-ink">The problem</h4>
          <p className="mt-2 text-sm text-muted">
            Cloud, SaaS, AI APIs, and automations sprawl faster than ownership. CFOs lack a
            defensible savings story; ops cannot see renewals and waste in one place.
          </p>
        </div>
        <div>
          <h4 className="font-bold text-ink">Sample outcome</h4>
          <p className="mt-2 tabular text-3xl font-bold text-teal">$41.4k</p>
          <p className="text-sm text-muted">projected monthly savings · 82% confidence · sample data</p>
        </div>
      </div>
    </div>
  )
}

function DeckPreview() {
  const slides = [
    'The hidden ops tax',
    'Three buyers, one truth',
    'Workspace overview',
    'Spend & vendors',
    'AI API anomalies',
    'Subscription reclaim',
    'Automation health',
    'Recommend → approve',
    'Forecast with confidence',
    'Next step: demo',
  ]
  return (
    <div>
      <h3 className="mb-4 text-xl font-bold text-ink">10-slide sales presentation</h3>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {slides.map((title, i) => (
          <div
            key={title}
            className="aspect-[4/3] rounded-[12px] border border-fog bg-gradient-to-br from-ink to-slate p-3 text-cloud"
          >
            <p className="font-mono text-[10px] text-signal">{String(i + 1).padStart(2, '0')}</p>
            <p className="mt-2 text-xs font-semibold leading-snug">{title}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function AdsPreview() {
  const ads = [
    { audience: 'CFO', line: 'A savings forecast you can defend in the board packet.' },
    { audience: 'Ops', line: 'Find unused seats before the renewal invoice lands.' },
    { audience: 'Tech lead', line: 'Anomalies with evidence — not another noisy alert.' },
  ]
  return (
    <div>
      <h3 className="mb-4 text-xl font-bold text-ink">LinkedIn ads + carousel</h3>
      <div className="grid gap-4 md:grid-cols-3">
        {ads.map((ad) => (
          <div key={ad.audience} className="rounded-[16px] border border-fog bg-ink p-5 text-cloud">
            <p className="text-[11px] uppercase tracking-[0.14em] text-signal">{ad.audience}</p>
            <p className="mt-3 font-[family-name:var(--font-display)] text-lg font-bold">{ad.line}</p>
            <p className="mt-4 text-xs text-fog">MiroTech · Ops Intelligence</p>
          </div>
        ))}
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {['See spend', 'Find waste', 'Approve fixes', 'Forecast savings'].map((step, i) => (
          <div key={step} className="rounded-[12px] border border-teal/30 bg-signal-soft/40 p-4">
            <p className="font-mono text-xs text-teal">{i + 1}/4</p>
            <p className="mt-1 text-sm font-bold text-ink">{step}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function EmailPreview() {
  return (
    <div className="mx-auto max-w-xl rounded-[16px] border border-fog bg-white p-6 shadow-[var(--shadow-soft)]">
      <p className="text-xs text-muted">Subject: Introducing MiroTech Ops Intelligence</p>
      <h3 className="mt-4 text-2xl font-bold text-ink">Your stack finally has a control room.</h3>
      <p className="mt-3 text-sm text-muted">
        Today we’re opening the Ops Intelligence demo — spend, subscriptions, AI usage, and
        automation health with recommendations you can approve.
      </p>
      <div className="mt-5 inline-block rounded-[10px] bg-teal px-4 py-2 text-sm font-semibold text-white">
        Open the demo
      </div>
    </div>
  )
}

function BannerPreview() {
  return (
    <div className="overflow-hidden rounded-[16px] bg-gradient-to-r from-ink via-slate to-teal px-8 py-10 text-white">
      <p className="text-xs uppercase tracking-[0.2em] text-signal">Live webinar</p>
      <h3 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-bold">
        Operational Clarity for Growing Tech Stacks
      </h3>
      <p className="mt-2 text-fog">45 minutes · Sample walkthrough · Q&A</p>
    </div>
  )
}

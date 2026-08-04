import { Link } from 'react-router-dom'

const sections = [
  {
    title: '1. Overview + business problem',
    body: 'Growing businesses use dozens of technology services but lack one clear view of cost, utilization, automation health, and optimization opportunities. MiroTech Ops Intelligence consolidates those signals into a single workspace with actionable recommendations.',
  },
  {
    title: '2. Audience + research insight',
    body: 'Interviews with founder/CFO, operations, and technical-lead personas revealed a shared friction: finance wants forecasts, ops wants ownership and renewals, engineering wants anomalies with evidence — and each group currently lives in different tools. The insight: one shared object model (spend · ownership · health · action) beats role-specific silos.',
  },
  {
    title: '3. Strategy + user flow',
    body: 'Strategy centers on “see → understand → approve.” Users land on an executive dashboard, drill into expenses / AI / subscriptions / automations, open a recommendation with evidence and risk, then approve or ask the assistant for plain-language next steps. Onboarding connects read-only billing, SaaS, API keys, and automation platforms.',
  },
  {
    title: '4. Early concepts + iteration',
    body: 'Early concepts explored a finance-only FinOps clone and a dense SRE console. Iteration moved toward operational clarity: teal signal accents, tabular metrics, recommendation cards with confidence, and marketing that leads with the MiroTech brand rather than generic cloud imagery.',
  },
  {
    title: '5. Design system + final solution',
    body: 'Brand system: deep navy #0A1628, primary blue #2563EB, cyan #22D3EE, green #7DDC65, Manrope typography, and the network-M logo mark. Product system includes eight primary screens, empty/loading/success/error states, mobile anomaly notification, and Figma brand artboards. Tokens are mirrored in code.',
  },
  {
    title: '6. Marketing applications + outcomes',
    body: 'Homepage, product, and pricing pages; sales one-pager; 10-slide deck; solution brief; LinkedIn ads and carousel; launch email; webinar banner. Target outcomes (labeled, not real): demo request conversion uplift, clearer sales narrative for ops buyers, and a portable design system for future MiroTech surfaces.',
  },
  {
    title: '7. Reflection + next improvements',
    body: 'Next: role-based home variants, carbon/ESG as an optional lens, deeper automation runbooks, and motion studies for recommendation approval. Keep sample data labeled; deepen research with more mid-market ops interviews.',
  },
]

export function CaseStudyPage() {
  return (
    <main className="mx-auto max-w-3xl px-5 py-14">
      <p className="text-xs uppercase tracking-[0.18em] text-blue">Case study</p>
      <h1 className="mt-3 text-4xl font-bold text-ink sm:text-5xl">MiroTech Ops Intelligence</h1>
      <p className="mt-3 text-sm font-medium text-slate">
        Brand Strategy · Product Design · B2B SaaS · Marketing
      </p>
      <p className="mt-6 rounded-[12px] border border-amber/40 bg-amber/10 px-4 py-3 text-sm text-ink">
        Self-initiated product concept informed by experience with AI agents, automation, and
        databases. All metrics are sample data. Not commissioned by or affiliated with North.Cloud
        or any employer.
      </p>

      <div className="mt-6 flex flex-wrap gap-3 text-sm">
        <Link to="/app" className="rounded-[10px] bg-blue px-4 py-2 font-semibold text-white">
          Product demo
        </Link>
        <a
          href="https://www.figma.com/design/83s82hQQsvrs4LSVfamIGN"
          target="_blank"
          rel="noreferrer"
          className="rounded-[10px] border border-fog bg-white px-4 py-2 font-semibold text-ink"
        >
          Open Figma file
        </a>
        <Link to="/collateral" className="rounded-[10px] border border-fog bg-white px-4 py-2 font-semibold text-ink">
          Sales & launch assets
        </Link>
      </div>

      <div className="mt-12 space-y-10">
        {sections.map((section) => (
          <section key={section.title}>
            <h2 className="text-2xl font-bold text-ink">{section.title}</h2>
            <p className="mt-3 leading-relaxed text-muted">{section.body}</p>
          </section>
        ))}
      </div>
    </main>
  )
}

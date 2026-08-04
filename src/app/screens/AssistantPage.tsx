import { useState } from 'react'
import data from '../../data/sample-ops.json'
import { Panel, ScreenHeader } from '../ui'

export function AssistantPage() {
  const [active, setActive] = useState(0)
  const item = data.assistantExamples[active]

  return (
    <div className="animate-fade-up mx-auto max-w-3xl space-y-6">
      <ScreenHeader
        title="AI assistant"
        subtitle="Plain-language questions with sourced answers and next steps."
      />
      <Panel>
        <div className="flex flex-wrap gap-2">
          {data.assistantExamples.map((ex, i) => (
            <button
              key={ex.q}
              type="button"
              onClick={() => setActive(i)}
              className={`rounded-full px-3 py-1.5 text-left text-xs font-medium ${
                i === active ? 'bg-ink text-signal' : 'bg-cloud text-slate'
              }`}
            >
              Example {i + 1}
            </button>
          ))}
        </div>
        <div className="mt-6 rounded-[14px] bg-paper p-4">
          <p className="text-xs uppercase tracking-[0.12em] text-muted">You</p>
          <p className="mt-2 font-medium text-ink">{item.q}</p>
        </div>
        <div className="mt-4 rounded-[14px] border border-blue/30 bg-signal-soft/20 p-4">
          <p className="text-xs uppercase tracking-[0.12em] text-blue">MiroTech assistant</p>
          <p className="mt-2 text-sm leading-relaxed text-ink">{item.a}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {item.sources.map((s) => (
              <span key={s} className="rounded-full bg-white px-2 py-1 text-[11px] text-muted">
                Source: {s}
              </span>
            ))}
          </div>
        </div>
        <p className="mt-4 font-mono text-[11px] text-muted">
          Answers cite workspace data only · sample dialogue
        </p>
      </Panel>
    </div>
  )
}

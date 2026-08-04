import type { ReactNode } from 'react'

export function ScreenHeader({
  title,
  subtitle,
  action,
}: {
  title: string
  subtitle?: string
  action?: ReactNode
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-bold text-ink md:text-3xl">{title}</h1>
        {subtitle ? <p className="mt-1 text-sm text-muted">{subtitle}</p> : null}
      </div>
      {action}
    </div>
  )
}

export function MetricCard({
  label,
  value,
  hint,
  tone = 'default',
}: {
  label: string
  value: string
  hint?: string
  tone?: 'default' | 'good' | 'warn' | 'risk'
}) {
  const tones = {
    default: 'border-fog bg-white',
    good: 'border-ok/30 bg-ok/5',
    warn: 'border-amber/40 bg-amber/10',
    risk: 'border-risk/30 bg-risk/5',
  }
  return (
    <div className={`rounded-[14px] border p-4 ${tones[tone]}`}>
      <p className="text-xs uppercase tracking-[0.12em] text-muted">{label}</p>
      <p className="tabular mt-2 text-2xl font-semibold text-ink">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  )
}

export function Panel({
  title,
  children,
  className = '',
}: {
  title?: string
  children: ReactNode
  className?: string
}) {
  return (
    <section className={`rounded-[16px] border border-fog bg-white p-4 md:p-5 ${className}`}>
      {title ? <h2 className="mb-4 text-sm font-semibold text-ink">{title}</h2> : null}
      {children}
    </section>
  )
}

export const currency = (n: number) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(n)

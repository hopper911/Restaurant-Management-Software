/** MiroTech network-M mark — nodes + connections, blue → cyan → green */
export function BrandMark({
  size = 40,
  variant = 'default',
}: {
  size?: number
  /** default = mark only; app = mark in navy rounded square */
  variant?: 'default' | 'app' | 'light'
}) {
  const mark = (
    <svg
      width={variant === 'app' ? size * 0.62 : size}
      height={variant === 'app' ? size * 0.62 : size}
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden
    >
      <defs>
        <linearGradient id="mt-stroke-left" x1="4" y1="6" x2="24" y2="42" gradientUnits="userSpaceOnUse">
          <stop stopColor="#1E40AF" />
          <stop offset="0.55" stopColor="#2563EB" />
          <stop offset="1" stopColor="#22D3EE" />
        </linearGradient>
        <linearGradient id="mt-stroke-right" x1="24" y1="42" x2="44" y2="4" gradientUnits="userSpaceOnUse">
          <stop stopColor="#22D3EE" />
          <stop offset="0.55" stopColor="#22D3EE" />
          <stop offset="1" stopColor="#7DDC65" />
        </linearGradient>
      </defs>
      {/* Connections */}
      <path
        d="M8 8 V40 M8 8 L24 40"
        stroke="url(#mt-stroke-left)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M24 40 L36 12 L42 4"
        stroke="url(#mt-stroke-right)"
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Nodes — left column */}
      <circle cx="8" cy="8" r="3.4" fill="#1E3A8A" />
      <circle cx="8" cy="24" r="3.4" fill="#2563EB" />
      <circle cx="8" cy="40" r="3.4" fill="#3B82F6" />
      {/* Bottom center */}
      <circle cx="24" cy="40" r="3.6" fill="#22D3EE" />
      {/* Right peak + tall green tip */}
      <circle cx="36" cy="12" r="3.4" fill="#22D3EE" />
      <circle cx="42" cy="4" r="3.6" fill="#7DDC65" />
    </svg>
  )

  if (variant === 'app') {
    return (
      <span
        className="inline-flex items-center justify-center rounded-[22%] bg-ink"
        style={{ width: size, height: size }}
        aria-hidden
      >
        {mark}
      </span>
    )
  }

  return mark
}

export function LogoLockup({
  stacked = false,
  light = false,
  size = 40,
}: {
  stacked?: boolean
  light?: boolean
  size?: number
}) {
  const text = light ? 'text-white' : 'text-ink'
  const sub = light ? 'text-cyan' : 'text-blue'

  if (stacked) {
    return (
      <div className="flex flex-col items-center gap-2 text-center">
        <BrandMark size={size} />
        <div>
          <div
            className={`font-[family-name:var(--font-display)] text-xl font-bold uppercase tracking-[0.08em] ${text}`}
          >
            MiroTech
          </div>
          <div className={`text-[10px] font-medium uppercase tracking-[0.28em] ${sub}`}>
            Ops Intelligence
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-3">
      <BrandMark size={size} />
      <div>
        <div
          className={`font-[family-name:var(--font-display)] text-lg font-bold uppercase tracking-[0.06em] leading-none ${text}`}
        >
          MiroTech
        </div>
        <div className={`mt-1 text-[10px] font-medium uppercase tracking-[0.28em] ${sub}`}>
          Ops Intelligence
        </div>
      </div>
    </div>
  )
}

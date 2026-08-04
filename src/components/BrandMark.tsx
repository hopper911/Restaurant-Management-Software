export function BrandMark({ light = false, size = 36 }: { light?: boolean; size?: number }) {
  const ink = light ? '#99F6E4' : '#0F1C24'
  const signal = '#2DD4BF'
  const amber = '#F59E0B'
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
      <rect width="32" height="32" rx="8" fill={light ? '#0F1C24' : ink} />
      <path
        d="M8 22V10l4 7.5L16 10l4 7.5L24 10v12h-2.5V14.2L18 20.5h-4L10.5 14.2V22H8z"
        fill={signal}
      />
      <circle cx="24" cy="8" r="3" fill={amber} />
    </svg>
  )
}

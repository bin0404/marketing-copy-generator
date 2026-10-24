import { useSvgId } from '../../shared/motion'
import type { LogoProps } from '../registry'

export default function Logo05({ variant = 'lockup', size = 40, tile = true, onDark = false, animated = false }: LogoProps) {
  const id = useSvgId('m05')
  const wave = tile || onDark ? '#E6F2EF' : '#0B3A3E'
  const mark = (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="云笔工坊AI 标志">
      <defs>
        <clipPath id={id}>
          <rect width="48" height="48" rx="12" />
        </clipPath>
      </defs>
      {tile && <rect width="48" height="48" rx="12" fill="#062B2F" />}
      <g clipPath={`url(#${id})`} fill="none" strokeLinecap="round" strokeWidth="2.8">
        <path className={animated ? 'c05-drift-a' : undefined} d="M10.5 19.5q3-2.6 6 0t6 0t6 0t6 0" stroke={wave} />
        <path className={animated ? 'c05-drift-b' : undefined} d="M10.5 26.5q3-2.6 6 0t6 0t6 0" stroke={wave} />
        <path className={animated ? 'c05-drift-c' : undefined} d="M10.5 33.5q3-2.6 6 0t6 0" stroke="#2FB3A3" />
      </g>
      <circle className={animated ? 'c05-moon' : undefined} cx="37.5" cy="13" r="3.4" fill="#F2C46D" />
    </svg>
  )
  if (variant === 'mark') return mark
  const word = onDark ? '#F2FAF8' : '#10201F'
  const accent = onDark ? '#2FB3A3' : '#0E6E6A'
  return (
    <div className="flex items-center" style={{ gap: size * 0.3 }}>
      {mark}
      <div className="flex items-center whitespace-nowrap" style={{ gap: size * 0.16, color: word }}>
        <span style={{ fontFamily: 'var(--font-serif-sc)', fontWeight: 700, fontSize: size * 0.56, letterSpacing: '0.04em' }}>
          云笔工坊
        </span>
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontWeight: 700,
            fontSize: size * 0.3,
            lineHeight: 1,
            padding: `${size * 0.06}px ${size * 0.1}px`,
            border: `${Math.max(1, size * 0.035)}px solid ${accent}`,
            borderRadius: size * 0.08,
            color: accent,
            letterSpacing: '0.04em',
          }}
        >
          AI
        </span>
      </div>
    </div>
  )
}

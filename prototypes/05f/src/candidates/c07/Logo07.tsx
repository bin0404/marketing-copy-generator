import { useSvgId } from '../../shared/motion'
import type { LogoProps } from '../registry'
import { SPROUT07 } from './theme07'

/**
 * The sprout mark. `bloom` unfolds the leaves once (600ms); `pulse` loops two rings
 * from the signal dot (1.6s). At rest — or with motion off — the sprout is fully open.
 */
export function Sprout07({
  size = 40,
  tile = true,
  onDark = false,
  bloom = false,
  pulse = false,
  className = '',
}: {
  size?: number
  tile?: boolean
  onDark?: boolean
  bloom?: boolean
  pulse?: boolean
  className?: string
}) {
  const id = useSvgId('m07')
  const dark = tile || onDark
  const stem = dark ? '#E7EFE4' : '#0A0C0B'
  const leaf = dark ? '#B8FF3C' : '#3F7A12'
  const { dot } = SPROUT07
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      role="img"
      aria-label="云笔工坊AI 标志"
      className={`shrink-0 overflow-visible ${className}`}
    >
      <defs>
        <radialGradient id={id}>
          <stop offset="0" stopColor="#B8FF3C" stopOpacity=".5" />
          <stop offset="1" stopColor="#B8FF3C" stopOpacity="0" />
        </radialGradient>
      </defs>
      {tile && <rect x=".5" y=".5" width="47" height="47" rx="11.5" fill="#101411" stroke="#2C3530" />}
      {dark && <circle cx={dot.cx} cy={dot.cy} r="8" fill={`url(#${id})`} />}
      {size >= 32 && (
        <g fill="none" stroke={leaf} strokeWidth="1.6" strokeLinecap="round" opacity=".45">
          <path d={SPROUT07.waveL} />
          <path d={SPROUT07.waveR} />
        </g>
      )}
      <path d={SPROUT07.stem} stroke={stem} strokeWidth="2.6" strokeLinecap="round" />
      <path d={SPROUT07.base} stroke={stem} strokeWidth="2.6" strokeLinecap="round" />
      <path d={SPROUT07.leafL} fill={leaf} className={bloom ? 'c07-leaf-l' : undefined} />
      <path d={SPROUT07.leafR} fill={leaf} className={bloom ? 'c07-leaf-r' : undefined} />
      {pulse && (
        <g fill="none" stroke={leaf} strokeWidth="1.2">
          <circle className="c07-pulse" cx={dot.cx} cy={dot.cy} r="6" />
          <circle className="c07-pulse" cx={dot.cx} cy={dot.cy} r="6" style={{ animationDelay: '0.8s' }} />
        </g>
      )}
      <circle cx={dot.cx} cy={dot.cy} r={dot.r} fill={leaf} />
    </svg>
  )
}

/** 信号花园 mark: a sprout of signal arcs. Lockup: 云笔工坊 with a dot-matrix AI. */
export default function Logo07({ variant = 'lockup', size = 40, tile = true, onDark = false, animated = false }: LogoProps) {
  const mark = <Sprout07 size={size} tile={tile} onDark={onDark} bloom={animated} pulse={animated} />
  if (variant === 'mark') return mark
  return (
    <div className="flex items-center" style={{ gap: size * 0.28 }}>
      {mark}
      <div className="flex items-baseline whitespace-nowrap" style={{ gap: size * 0.14, color: onDark ? '#E7EFE4' : '#0A0C0B' }}>
        <span style={{ fontFamily: 'var(--font-sans-sc)', fontWeight: 700, fontSize: size * 0.5, letterSpacing: '0.04em', lineHeight: 1 }}>
          云笔工坊
        </span>
        <span
          style={{
            fontFamily: 'var(--font-doto)',
            fontWeight: 800,
            fontSize: size * 0.58,
            color: onDark ? '#B8FF3C' : '#3F7A12',
            lineHeight: 1,
          }}
        >
          AI
        </span>
      </div>
    </div>
  )
}

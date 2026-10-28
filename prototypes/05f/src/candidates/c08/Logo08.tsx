import { useSvgId } from '../../shared/motion'
import type { LogoProps } from '../registry'
import { MARK08 } from './theme08'
import './c08.css'

/**
 * The postmark mark. `stamp` presses it in once (380ms with a slight rebound); `orbit`
 * sends the satellite round the hairline orbit (12s a lap). At rest the mark is upright.
 */
export function Postmark08({
  size = 40,
  tile = true,
  onDark = false,
  stamp = false,
  orbit = false,
  className = '',
}: {
  size?: number
  tile?: boolean
  onDark?: boolean
  stamp?: boolean
  orbit?: boolean
  className?: string
}) {
  const id = useSvgId('m08')
  const dark = tile || onDark
  const gold = dark ? '#D6AB52' : '#9A7224'
  const sat = dark ? '#EED9A6' : '#222B6B'
  const { orbit: o, ring, inner } = MARK08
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
        <radialGradient id={id} cx="0.5" cy="0.42" r="0.62">
          <stop offset="0" stopColor="#2B3580" />
          <stop offset="1" stopColor="#12173A" />
        </radialGradient>
      </defs>
      {tile && <rect x=".5" y=".5" width="47" height="47" rx="11.5" fill={`url(#${id})`} stroke="#3A4590" />}
      <g transform={tile ? 'translate(24 24) scale(.8) translate(-24 -24)' : undefined}>
        <g className={stamp ? 'c08-mark-in' : undefined}>
          <circle cx={o.cx} cy={o.cy} r={o.r} fill="none" stroke={gold} strokeWidth=".8" opacity=".7" />
          <circle cx={ring.cx} cy={ring.cy} r={ring.r} fill="none" stroke={gold} strokeWidth="1.9" />
          {size >= 28 && <circle cx={inner.cx} cy={inner.cy} r={inner.r} fill="none" stroke={gold} strokeWidth=".7" strokeDasharray="1.4 1.6" />}
          <path d={MARK08.moon} fill={gold} />
        </g>
        <g className={orbit ? 'c08-mark-orbit' : undefined}>
          <circle cx={MARK08.sat.cx} cy={MARK08.sat.cy} r={MARK08.sat.r} fill={sat} />
        </g>
      </g>
    </svg>
  )
}

/** 月面邮局 mark: a postmark holding a crescent. Lockup: 云笔工坊 in Light with an Unbounded AI. */
export default function Logo08({ variant = 'lockup', size = 40, tile = true, onDark = false, animated = false }: LogoProps) {
  const mark = <Postmark08 size={size} tile={tile} onDark={onDark} stamp={animated} orbit={animated} />
  if (variant === 'mark') return mark
  return (
    <div className="flex items-center" style={{ gap: size * 0.3 }}>
      {mark}
      <div className="flex items-baseline whitespace-nowrap" style={{ gap: size * 0.16, color: onDark ? '#F4EEE2' : '#12173A' }}>
        <span style={{ fontFamily: 'var(--font-sans-sc)', fontWeight: 300, fontSize: size * 0.48, letterSpacing: '0.16em', lineHeight: 1 }}>
          云笔工坊
        </span>
        <span
          style={{
            fontFamily: 'var(--font-unbounded)',
            fontWeight: 600,
            fontSize: size * 0.4,
            letterSpacing: '0.04em',
            color: onDark ? '#D6AB52' : '#9A7224',
            lineHeight: 1,
          }}
        >
          AI
        </span>
      </div>
    </div>
  )
}

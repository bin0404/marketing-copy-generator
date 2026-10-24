import type { CSSProperties } from 'react'
import { useSvgId } from '../../shared/motion'
import type { LogoProps } from '../registry'
import { RING06, STAR06 } from './theme06'

/** Four-point star glyph that inherits `currentColor`. */
export function Star4({ size = 12, className = '', style }: { size?: number; className?: string; style?: CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className={`shrink-0 ${className}`} style={style} aria-hidden="true">
      <path d={STAR06} fill="currentColor" />
    </svg>
  )
}

/**
 * Hand-drawn loop stretched over its positioned parent. `draw` replays the pen stroke
 * (dashoffset 1 → 0); the resting style is always the finished loop.
 */
export function Ring06({
  draw = false,
  delay = 0,
  color = '#EE6A42',
  width = 2,
  className = '',
  style,
}: {
  draw?: boolean
  delay?: number
  color?: string
  width?: number
  className?: string
  style?: CSSProperties
}) {
  return (
    <svg className={`c06-ring ${className}`} style={style} viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true">
      <path
        d={RING06}
        fill="none"
        stroke={color}
        strokeWidth={width}
        strokeLinecap="round"
        pathLength={1}
        className={draw ? 'c06-draw' : undefined}
        style={draw ? { animationDelay: `${delay}ms` } : undefined}
      />
    </svg>
  )
}

/** 纸上星轨 mark: a slightly off-centre four-point star trailing a tapered pen-stroke orbit. */
export default function Logo06({ variant = 'lockup', size = 40, tile = true, onDark = false, animated = false }: LogoProps) {
  const id = useSvgId('m06')
  const trail = tile || onDark ? '#F5EEE3' : '#2A2420'
  const mark = (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="云笔工坊AI 标志" className="shrink-0">
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48">
          <rect className={animated ? 'c06-logo-wipe' : undefined} x="4" y="8" width="32" height="34" fill="#fff" />
        </mask>
      </defs>
      {tile && <rect width="48" height="48" rx="12" fill="#2A2420" />}
      <path d="M8.6 37.6C12.4 25 21.6 16.6 30.8 13.9L31.6 17.1C23.4 19.6 15.2 26.6 8.6 37.6Z" fill={trail} mask={`url(#${id})`} />
      <g className={animated ? 'c06-logo-star' : undefined}>
        <path transform="translate(26.5 6) scale(0.667)" d={STAR06} fill="#EE6A42" />
      </g>
      {/* CSS transforms replace the SVG transform attribute, so animate a wrapper group. */}
      <g className={animated ? 'c06-twinkle' : undefined}>
        <path transform="translate(38.6 25.4) scale(0.25)" d={STAR06} fill={trail} opacity=".75" />
      </g>
    </svg>
  )
  if (variant === 'mark') return mark
  return (
    <div className="flex items-center" style={{ gap: size * 0.3 }}>
      {mark}
      <div className="flex items-baseline whitespace-nowrap" style={{ gap: size * 0.12, color: onDark ? '#F5EEE3' : '#2A2420' }}>
        <span style={{ fontFamily: 'var(--font-xiaowei)', fontSize: size * 0.6, letterSpacing: '0.06em', lineHeight: 1 }}>云笔工坊</span>
        <span
          style={{
            fontFamily: 'var(--font-bodoni)',
            fontStyle: 'italic',
            fontWeight: 600,
            fontSize: size * 0.56,
            color: '#EE6A42',
            lineHeight: 1,
          }}
        >
          AI
        </span>
      </div>
    </div>
  )
}

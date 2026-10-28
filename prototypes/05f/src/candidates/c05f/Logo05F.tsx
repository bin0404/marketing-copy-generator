import { useSvgId } from '../../shared/motion'
import { STAR06 } from '../c06/theme06'

/* 05 tokens, with exact fallbacks so the mark also renders outside the .c05 root (favicon). */
const ABYSS = 'var(--abyss, #062b2f)'
const FOAM = 'var(--foam, #e6f2ef)'
const SAND = 'var(--sand, #f2c46d)'
const INK = 'var(--ink, #10201f)'
const TIDE = 'var(--tide, #0e6e6a)'

/**
 * 06's 纸上星轨 mark (same paths, mask and rounded tile) recoloured with 05's tokens:
 * abyss tile like the rail, foam pen trail, sand star. Logo06 hardcodes its colours, so
 * this local copy keeps the original file untouched.
 *
 * Motion is 06's own logo sequence (3.2s trail wipe + star landing, 2.4s twinkle):
 * `loop` plays it continuously like Logo06's `animated`, `hover` plays it while hovered.
 * Its resting pose is the finished mark, so motion-off shows a complete static logo.
 */
export default function Logo05F({
  variant = 'lockup',
  size = 30,
  motion = 'hover',
}: {
  variant?: 'mark' | 'lockup'
  size?: number
  motion?: 'hover' | 'loop' | 'none'
}) {
  const id = useSvgId('m05f')
  const mark = (
    <svg width={size} height={size} viewBox="0 0 48 48" role="img" aria-label="云笔工坊AI 标志" className="shrink-0">
      <defs>
        <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="48" height="48">
          <rect className="c05f-logo-wipe" x="4" y="8" width="32" height="34" fill="#fff" />
        </mask>
      </defs>
      <rect width="48" height="48" rx="12" fill={ABYSS} />
      <path d="M8.6 37.6C12.4 25 21.6 16.6 30.8 13.9L31.6 17.1C23.4 19.6 15.2 26.6 8.6 37.6Z" fill={FOAM} mask={`url(#${id})`} />
      <g className="c05f-logo-star">
        <path transform="translate(26.5 6) scale(0.667)" d={STAR06} fill={SAND} />
      </g>
      {/* CSS transforms replace the SVG transform attribute, so animate a wrapper group. */}
      <g className="c05f-logo-twinkle">
        <path transform="translate(38.6 25.4) scale(0.25)" d={STAR06} fill={FOAM} opacity=".75" />
      </g>
    </svg>
  )
  return (
    <span className="c05f-logo inline-flex items-center" data-anim={motion} style={{ gap: size * 0.3 }}>
      {mark}
      {variant === 'lockup' && (
        <span className="flex items-baseline whitespace-nowrap" style={{ gap: size * 0.12, color: INK }}>
          <span style={{ fontFamily: 'var(--font-xiaowei)', fontSize: size * 0.6, letterSpacing: '0.06em', lineHeight: 1 }}>云笔工坊</span>
          <span
            style={{
              fontFamily: 'var(--font-bodoni)',
              fontStyle: 'italic',
              fontWeight: 600,
              fontSize: size * 0.56,
              color: TIDE,
              lineHeight: 1,
            }}
          >
            AI
          </span>
        </span>
      )}
    </span>
  )
}

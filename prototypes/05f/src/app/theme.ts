import type { CSSProperties } from 'react'
import type { Candidate, CandidateId } from '../candidates/registry'

export type PageTheme = Candidate['page']

/** Display-face weight per candidate (06's ZCOOL XiaoWei ships a single weight; 08 uses the Light cut). */
export const displayWeight: Record<CandidateId, number> = { '05': 700, '06': 400, '07': 700, '08': 300 }

/** Neutral gallery wall for the overview, so no single candidate dominates. */
export const neutralPage: PageTheme = {
  bg: '#ECE9E3',
  panel: '#F7F5F1',
  ink: '#1C1B19',
  sub: '#6E6A62',
  line: '#DAD5CB',
  accent: '#1C1B19',
  dark: false,
  display: 'var(--font-serif-sc)',
}

/** Exposes a page theme as CSS variables consumed by the presentation components. */
export function themeVars(p: PageTheme): CSSProperties {
  return {
    '--pg-bg': p.bg,
    '--pg-panel': p.panel,
    '--pg-ink': p.ink,
    '--pg-sub': p.sub,
    '--pg-line': p.line,
    '--pg-accent': p.accent,
    '--pg-on-accent': onColor(p.accent),
    '--pg-display': p.display,
    background: p.bg,
    color: p.ink,
    colorScheme: p.dark ? 'dark' : 'light',
  } as CSSProperties
}

function luminance(hex: string) {
  const n = parseInt(hex.slice(1, 7), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Picks whichever of near-black / white has the higher contrast on `hex`. */
export function onColor(hex: string) {
  const l = luminance(hex)
  const dark = '#1C1B19'
  return (l + 0.05) / (luminance(dark) + 0.05) >= 1.05 / (l + 0.05) ? dark : '#FFFFFF'
}

/** Lightest and darkest palette entries — used for logo-on-ground specimens. */
export function paletteExtremes(palette: { hex: string }[]) {
  const sorted = [...palette].sort((a, b) => luminance(a.hex) - luminance(b.hex))
  return { darkest: sorted[0].hex, lightest: sorted[sorted.length - 1].hex }
}

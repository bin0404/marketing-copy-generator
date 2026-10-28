import type { ArtPalette } from '../../shared/ProductArt'

/**
 * Signal Garden tokens for SVG paint; c07.css mirrors them as custom properties.
 * On the basalt panel, sub reads at 6.7:1 and faint at 4.6:1; signal is reserved for change.
 */
export const C07 = {
  bg: '#0A0C0B',
  panel: '#141815',
  well: '#0F1210',
  raise: '#1B201C',
  line: '#262D28',
  line2: '#35403A',
  ink: '#E7EFE4',
  sub: '#94A297',
  faint: '#76847A',
  signal: '#B8FF3C',
  moss: '#5E8C3E',
  amber: '#FFB443',
  off: '#242B26',
} as const

/** Calendar heat ramp, graphite → signal. Levels 0–2 carry light text, 3–4 dark text (≥ 7:1). */
export const heat07 = ['#1A201C', '#253B22', '#3F6A2E', '#7DB534', '#B8FF3C']

/** Product art under console light: graphite set, signal label, amber tea. */
export const art07: ArtPalette = {
  bg: '#1A201C',
  bg2: '#111512',
  box: '#2B3A2E',
  boxEdge: '#18211B',
  label: '#B8FF3C',
  tea: '#E3A23E',
  glass: '#DCE8D8',
  flower: '#FFB443',
  leaf: '#5E8C3E',
  light: '#F4FFE6',
  ink: '#050706',
}

/**
 * Sprout mark in a 48 × 48 box: the stem is an antenna, the two leaves are waves
 * leaving it, and the dot on top is the signal being sent.
 */
export const SPROUT07 = {
  base: 'M18.5 41.5H29.5',
  stem: 'M24 41.5V18',
  leafL: 'M24 35C15.5 35 11 29 11 21C17.5 22.5 22.5 27 24 35Z',
  leafR: 'M24 27C32.5 27 37 21 37 13C30.5 14.5 25.5 19 24 27Z',
  waveL: 'M7.5 33C4 27.5 4 20.5 7.5 15',
  waveR: 'M40.5 25C44 19.5 44 12.5 40.5 7',
  dot: { cx: 24, cy: 11.5, r: 3.4 },
}

/** Day (1–31) → x inside a plot box; shared by the oscilloscope and its mini versions. */
export function dayX(day: number, x0: number, w: number) {
  return x0 + ((day - 1) / 30) * w
}

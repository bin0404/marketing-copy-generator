import type { ArtPalette } from '../../shared/ProductArt'

/**
 * Lunar Post tokens for SVG paint; c08.css mirrors them as custom properties.
 * On the night ground sub reads at 7.6:1 and faint at 5.6:1 (4.8:1 on panels); on letter
 * paper, paper-sub reads at 5.3:1 and gold-deep at 4.6:1. Gold marks delivery and the
 * primary action; star blue carries secondary data.
 */
export const C08 = {
  bg: '#12173A',
  deep: '#0C1030',
  panel: '#1A2155',
  raise: '#222B6B',
  line: '#2C3573',
  line2: '#3A4590',
  star: '#4251B0',
  starInk: '#8F9AE6',
  ink: '#F4EEE2',
  sub: '#A9A9C9',
  faint: '#8C8FBA',
  gold: '#D6AB52',
  gold2: '#EED9A6',
  goldDeep: '#8A6420',
  paper: '#F4EEE2',
  paperInk: '#1B2150',
  paperSub: '#5B5F86',
} as const

/** Moon-disc calendar ramp, indigo → gold. Levels 0–2 carry light text, 3–4 dark text (≥ 5.6:1). */
export const heat08 = ['#1E2560', '#2C3A88', '#4655B8', '#B58E47', '#EED9A6']

/** Product art in moonlight: a deep indigo gift box with a gold foil band. */
export const art08: ArtPalette = {
  bg: '#3A4596',
  bg2: '#1E2560',
  box: '#161C4C',
  boxEdge: '#2A347F',
  label: '#D6AB52',
  tea: '#D99A3A',
  glass: '#E4E2F2',
  flower: '#EED9A6',
  leaf: '#7F9C86',
  light: '#FFF6DF',
  ink: '#070A22',
}

/**
 * Postmark mark in a 48 × 48 box: the orbit hairline, a postmark ring, and a crescent
 * whose V-shaped notch is the envelope flap (disc at 24, 25.5 r 11; the V meets at 24, 27).
 */
export const MARK08 = {
  orbit: { cx: 24, cy: 24, r: 22.6 },
  ring: { cx: 24, cy: 24, r: 18.4 },
  inner: { cx: 24, cy: 24, r: 15.6 },
  moon: 'M15.65 18.33L24 27L32.35 18.33A11 11 0 1 1 15.65 18.33Z',
  /** Satellite riding the orbit at 45°. */
  sat: { cx: 40, cy: 8, r: 2.3 },
}

/** Point on an ellipse at `deg`, measured clockwise from 12 o'clock. */
export function orbitPt(cx: number, cy: number, rx: number, ry: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180
  return [cx + rx * Math.sin(a), cy - ry * Math.cos(a)]
}

/** Unit tangent (direction of travel) at `deg`. */
export function orbitTangent(rx: number, ry: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180
  const x = rx * Math.cos(a)
  const y = ry * Math.sin(a)
  const n = Math.hypot(x, y)
  return [x / n, y / n]
}

/** Clockwise arc from 12 o'clock to `deg` (< 360) as SVG path data. */
export function orbitArc(cx: number, cy: number, rx: number, ry: number, deg: number) {
  const [x, y] = orbitPt(cx, cy, rx, ry, deg)
  return `M${cx} ${cy - ry}A${rx} ${ry} 0 ${deg > 180 ? 1 : 0} 1 ${x.toFixed(2)} ${y.toFixed(2)}`
}

/** The whole ellipse, clockwise from 12 o'clock, as a path (so pathLength works everywhere). */
export function orbitPath(cx: number, cy: number, rx: number, ry: number) {
  return `M${cx} ${cy - ry}A${rx} ${ry} 0 1 1 ${cx} ${cy + ry}A${rx} ${ry} 0 1 1 ${cx} ${cy - ry}Z`
}

/** Share of the clockwise arc 0 → `end` travelled when reaching `deg`; syncs a constant-speed courier. */
export function arcShare(rx: number, ry: number, deg: number, end: number) {
  const length = (to: number) => {
    let s = 0
    let [px, py] = orbitPt(0, 0, rx, ry, 0)
    for (let d = 1; d <= to; d++) {
      const [x, y] = orbitPt(0, 0, rx, ry, d)
      s += Math.hypot(x - px, y - py)
      px = x
      py = y
    }
    return s
  }
  return length(deg) / length(end)
}

import type { CSSProperties } from 'react'
import type { ArtPalette } from '../../shared/ProductArt'

/**
 * Paper Orbit tokens for SVG fills and strokes; c06.css mirrors them as custom properties.
 * Values follow the candidate spec. faint is about 2.6:1 on sheet paper, so it suits
 * large or decorative marks; small text reads in mute (5.5:1) or char.
 */
export const C06 = {
  paper: '#F5EEE3',
  kraft: '#E7D7BD',
  sheet: '#FBF7F0',
  card: '#FFFDF8',
  note: '#FBE3D1',
  char: '#2A2420',
  mute: '#6F6257',
  faint: '#A8998A',
  line: '#DCCDB6',
  coral: '#EE6A42',
  coralDeep: '#B2432A',
  apricot: '#F6B58E',
  mist: '#5D7489',
} as const

/** Four-point star with concave sides, drawn in a 24 × 24 box. */
export const STAR06 = 'M12 0C12.9 7.6 16.4 11.1 24 12C16.4 12.9 12.9 16.4 12 24C11.1 16.4 7.6 12.9 0 12C7.6 11.1 11.1 7.6 12 0Z'

/** Product illustration palette: warm paper ground, coral gift box, amber tea. */
export const art06: ArtPalette = {
  bg: '#F3E6D3',
  bg2: '#EAD5B8',
  box: '#EE6A42',
  boxEdge: '#B2432A',
  label: '#FBF7F0',
  tea: '#D99A4E',
  glass: '#FFFDF8',
  flower: '#F2B33D',
  leaf: '#7C8C5A',
  light: '#FFFFFF',
  ink: '#2A2420',
}

/** Calendar heat ramp, paper → deep coral. Level 4 carries white text (5.6:1). */
export const heat06 = ['#F3E9DA', '#F6D2B8', '#F4AE86', '#EE6A42', '#B2432A']

/**
 * Paper tilt as CSS variables. `.c06-slip` rotates only its paper layer
 * (::before), so text and controls inside stay level.
 */
export function tilt(deg: number, paper?: string): CSSProperties {
  return { '--tilt': `${deg}deg`, ...(paper ? { '--slip': paper } : {}) } as CSSProperties
}

/** Hand-drawn loop around (cx, cy): one uneven lap plus a short overshoot. */
export function loopPath(cx: number, cy: number, rx: number, ry: number) {
  const p = (x: number, y: number) => `${(cx + x * rx).toFixed(1)} ${(cy + y * ry).toFixed(1)}`
  return (
    `M${p(-0.62, -0.86)}C${p(-0.1, -1.08)} ${p(0.98, -1.02)} ${p(1.02, -0.1)}` +
    `C${p(1.06, 0.72)} ${p(0.3, 1.06)} ${p(-0.2, 1.02)}` +
    `C${p(-0.86, 0.98)} ${p(-1.1, 0.42)} ${p(-1.02, -0.12)}` +
    `C${p(-0.94, -0.66)} ${p(-0.3, -1.1)} ${p(0.34, -0.98)}`
  )
}

/**
 * Fixed-box counterpart of loopPath: the same uneven lap with overshoot, drawn in a 100 × 40 box.
 * Ring06 stretches it over its parent (preserveAspectRatio="none").
 */
export const RING06 =
  'M16 8.5C34 2.5 70 1.5 88 7.5C99 11.5 99.5 25 87 31.5C70 39 28 39.5 12.5 33C1.5 28.5 1 16 10 11C19 6 40 3.5 57 4'

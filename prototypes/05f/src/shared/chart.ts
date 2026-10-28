export type Pt = [number, number]

/** Text width estimate for SVG labels (CJK counts double). */
export function textWidth(s: string, fontSize: number) {
  let n = 0
  for (const ch of s) n += ch.charCodeAt(0) > 255 ? 1 : 0.58
  return n * fontSize
}

/** Open sine-like wave line: humps of `period` across `width`, amplitude `amp`. */
export function waveLine(width: number, period: number, amp: number) {
  const half = period / 2
  let d = `M0 0 q${half / 2} ${-amp} ${half} 0`
  for (let x = half; x < width - 0.01; x += half) d += ` t${half} 0`
  return d
}

/** Closed wave shape filled down to `depth` (for water/tide fills). */
export function wavePath(width: number, period: number, amp: number, depth: number) {
  return `${waveLine(width, period, amp)} L${width} ${depth} L0 ${depth} Z`
}

export function scale(d0: number, d1: number, r0: number, r1: number) {
  return (v: number) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0)
}

export function linePath(pts: Pt[]) {
  return pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')
}

/** Catmull-Rom spline converted to cubic Béziers — smooth but passes through every point. */
export function smoothPath(pts: Pt[], tension = 0.5) {
  if (pts.length < 2) return ''
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] ?? pts[i]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2] ?? p2
    const c1x = p1[0] + ((p2[0] - p0[0]) / 6) * tension * 2
    const c1y = p1[1] + ((p2[1] - p0[1]) / 6) * tension * 2
    const c2x = p2[0] - ((p3[0] - p1[0]) / 6) * tension * 2
    const c2y = p2[1] - ((p3[1] - p1[1]) / 6) * tension * 2
    d += ` C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return d
}

export function areaPath(pts: Pt[], baseY: number, smooth = true) {
  if (!pts.length) return ''
  const top = smooth ? smoothPath(pts) : linePath(pts)
  const last = pts[pts.length - 1]
  const first = pts[0]
  return `${top} L${last[0].toFixed(1)} ${baseY} L${first[0].toFixed(1)} ${baseY} Z`
}

/** Map a daily series onto a chart box. */
export function seriesPoints(values: number[], box: { x: number; y: number; w: number; h: number }, max: number, slots = values.length) {
  const sx = scale(0, Math.max(1, slots - 1), box.x, box.x + box.w)
  const sy = scale(0, max, box.y + box.h, box.y)
  return values.map((v, i) => [sx(i), sy(v)] as Pt)
}

/** Deterministic pseudo-random numbers so decorative particles render identically every time. */
export function seeded(seed: number) {
  let s = seed % 2147483647
  if (s <= 0) s += 2147483646
  return () => {
    s = (s * 16807) % 2147483647
    return (s - 1) / 2147483646
  }
}

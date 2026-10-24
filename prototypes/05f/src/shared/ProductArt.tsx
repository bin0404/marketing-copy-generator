import { useId } from 'react'
import type { ArtScene } from './content'

/** Palette for the local product illustration; each candidate supplies its own. */
export type ArtPalette = {
  bg: string
  bg2: string
  box: string
  boxEdge: string
  label: string
  tea: string
  glass: string
  flower: string
  leaf: string
  light: string
  ink: string
}

function Blossom({ x, y, s = 1, fill, core }: { x: number; y: number; s?: number; fill: string; core: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx="0" cy="-2.3" r="2.3" fill={fill} />
      <circle cx="2.3" cy="0" r="2.3" fill={fill} />
      <circle cx="0" cy="2.3" r="2.3" fill={fill} />
      <circle cx="-2.3" cy="0" r="2.3" fill={fill} />
      <circle r="1.1" fill={core} />
    </g>
  )
}

function Cluster({ x, y, s = 1, p }: { x: number; y: number; s?: number; p: ArtPalette }) {
  const pts = [
    [0, 0],
    [7, -4],
    [-6, -5],
    [3, 7],
    [-7, 5],
    [10, 4],
  ]
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {pts.map(([dx, dy], i) => (
        <Blossom key={i} x={dx} y={dy} s={i % 2 ? 0.85 : 1} fill={p.flower} core={p.tea} />
      ))}
    </g>
  )
}

function Bottle({ x, y, s = 1, p, id }: { x: number; y: number; s?: number; p: ArtPalette; id: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx="25" cy="104" rx="34" ry="5" fill={p.ink} opacity=".14" />
      <rect x="9" y="0" width="32" height="14" rx="3" fill={p.boxEdge} />
      <rect x="0" y="12" width="50" height="92" rx="12" fill={p.glass} opacity=".9" />
      <rect x="4" y="34" width="42" height="66" rx="9" fill={`url(#${id}-tea)`} />
      <rect x="4" y="52" width="42" height="24" fill={p.label} />
      <circle cx="16" cy="64" r="6" fill="none" stroke={p.boxEdge} strokeWidth="1.4" />
      <rect x="26" y="60" width="15" height="2.4" rx="1.2" fill={p.boxEdge} opacity=".7" />
      <rect x="26" y="65.5" width="10" height="2.4" rx="1.2" fill={p.boxEdge} opacity=".45" />
      <rect x="8" y="18" width="5" height="70" rx="2.5" fill={p.light} opacity=".45" />
    </g>
  )
}

export default function ProductArt({
  scene,
  p,
  className,
  label,
}: {
  scene: ArtScene
  p: ArtPalette
  className?: string
  label?: string
}) {
  const id = `art${useId().replace(/[^a-zA-Z0-9]/g, '')}`
  return (
    <svg
      viewBox="0 0 300 300"
      preserveAspectRatio="xMidYMid slice"
      className={className}
      role="img"
      aria-label={label ?? '桂花乌龙冷泡茶示意图'}
      style={{ display: 'block', width: '100%', height: '100%' }}
    >
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.bg} />
          <stop offset="1" stopColor={p.bg2} />
        </linearGradient>
        <linearGradient id={`${id}-tea`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={p.tea} stopOpacity=".75" />
          <stop offset="1" stopColor={p.tea} />
        </linearGradient>
      </defs>
      <rect width="300" height="300" fill={`url(#${id}-bg)`} />

      {scene === 'box' && (
        <g>
          <rect y="214" width="300" height="86" fill={p.bg2} />
          <ellipse cx="150" cy="236" rx="104" ry="10" fill={p.ink} opacity=".14" />
          <rect x="66" y="118" width="168" height="116" rx="5" fill={p.box} />
          <rect x="58" y="102" width="184" height="28" rx="4" fill={p.boxEdge} />
          <rect x="66" y="156" width="168" height="40" fill={p.label} />
          <circle cx="94" cy="176" r="12" fill="none" stroke={p.box} strokeWidth="2" />
          <Blossom x={94} y={176} s={1.2} fill={p.flower} core={p.tea} />
          <rect x="116" y="168" width="78" height="5" rx="2.5" fill={p.box} />
          <rect x="116" y="179" width="52" height="4" rx="2" fill={p.box} opacity=".5" />
          <path d="M150 102v-14c0-6 10-6 10 0" fill="none" stroke={p.label} strokeWidth="3" />
          <path d="M150 102v-14c0-6-10-6-10 0" fill="none" stroke={p.label} strokeWidth="3" />
          <g opacity=".95">
            <path d="M30 238l18-30 18 30z" fill={p.glass} />
            <path d="M48 208v-18" stroke={p.leaf} strokeWidth="1.2" />
            <rect x="43" y="182" width="10" height="9" rx="1.5" fill={p.label} />
          </g>
          <Cluster x={250} y={232} s={1.1} p={p} />
          <Cluster x={212} y={246} s={0.8} p={p} />
          <Blossom x={28} y={256} fill={p.flower} core={p.tea} />
          <path d="M0 0L120 0L40 300L0 300z" fill={p.light} opacity=".08" />
        </g>
      )}

      {scene === 'desk' && (
        <g>
          {[0, 1, 2, 3].map((i) => (
            <path key={i} d={`M${30 + i * 42} 0h22l-80 210h-22z`} fill={p.light} opacity=".2" />
          ))}
          <rect y="196" width="300" height="104" fill={p.bg2} />
          <rect y="196" width="300" height="3" fill={p.ink} opacity=".08" />
          <rect x="168" y="112" width="116" height="80" rx="5" fill={p.boxEdge} />
          <rect x="175" y="119" width="102" height="66" rx="2" fill={p.ink} opacity=".5" />
          <path d="M158 192h136l8 12H150z" fill={p.box} />
          <Bottle x={84} y={98} p={p} id={id} />
          <Cluster x={40} y={226} s={0.8} p={p} />
          <Blossom x={150} y={238} fill={p.flower} core={p.tea} />
        </g>
      )}

      {scene === 'ice' && (
        <g>
          <circle cx="232" cy="64" r="40" fill={p.light} opacity=".18" />
          <path d="M96 92h108l-14 168h-80z" fill={p.glass} opacity=".55" />
          <path d="M101 132h98l-11 124h-76z" fill={`url(#${id}-tea)`} />
          <ellipse cx="150" cy="132" rx="49" ry="6" fill={p.flower} opacity=".55" />
          <g fill={p.light} opacity=".6" stroke={p.light} strokeOpacity=".9">
            <rect x="112" y="104" width="34" height="34" rx="7" transform="rotate(-14 129 121)" />
            <rect x="148" y="112" width="36" height="36" rx="7" transform="rotate(18 166 130)" />
            <rect x="124" y="150" width="30" height="30" rx="6" transform="rotate(8 139 165)" opacity=".7" />
          </g>
          <Blossom x={170} y={130} fill={p.flower} core={p.tea} />
          <Blossom x={134} y={134} s={0.8} fill={p.flower} core={p.tea} />
          {[
            [108, 190],
            [116, 214],
            [186, 176],
            [182, 222],
            [112, 236],
          ].map(([cx, cy], i) => (
            <circle key={i} cx={cx} cy={cy} r={i % 2 ? 2.2 : 3} fill={p.light} opacity=".8" />
          ))}
          {[
            [132, 70, 4],
            [164, 56, 3],
            [186, 78, 2.5],
            [114, 82, 2.5],
          ].map(([cx, cy, r], i) => (
            <circle key={i} cx={cx} cy={cy} r={r} fill={p.glass} opacity=".9" />
          ))}
          <ellipse cx="150" cy="264" rx="66" ry="7" fill={p.ink} opacity=".15" />
        </g>
      )}

      {scene === 'flower' && (
        <g>
          <path d="M-10 250C60 220 110 150 190 120S280 70 320 40" fill="none" stroke={p.leaf} strokeWidth="3.5" />
          <path d="M90 196c-10-30 4-52 24-60" fill="none" stroke={p.leaf} strokeWidth="2.5" />
          {[
            [60, 214, -30],
            [124, 160, -50],
            [210, 108, -20],
            [268, 66, -40],
            [104, 140, 30],
          ].map(([cx, cy, r], i) => (
            <ellipse
              key={i}
              cx={cx}
              cy={cy}
              rx="22"
              ry="8"
              fill={p.leaf}
              opacity={i % 2 ? 0.75 : 0.95}
              transform={`rotate(${r} ${cx} ${cy})`}
            />
          ))}
          <Cluster x={92} y={200} s={1.2} p={p} />
          <Cluster x={158} y={140} s={1.3} p={p} />
          <Cluster x={236} y={96} s={1.1} p={p} />
          <Cluster x={118} y={128} s={0.9} p={p} />
          <Bottle x={196} y={176} s={0.95} p={p} id={id} />
        </g>
      )}
    </svg>
  )
}

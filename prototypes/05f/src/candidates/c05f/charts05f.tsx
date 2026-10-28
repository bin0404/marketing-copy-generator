import { useState } from 'react'
import { linePath, smoothPath } from '../../shared/chart'
import { fmtInt } from '../../shared/content'
import { useSvgId } from '../../shared/motion'
import { events05F, md, weekdayCN, yuan, type DayAgg, type Group05F } from './sales05f'

type Pt = [number, number]
export type Metric05F = 'amount' | 'qty' | 'orders'
export const metricMeta05F: Record<Metric05F, { label: string; unit: string }> = {
  amount: { label: '销售额', unit: '元' },
  qty: { label: '销量', unit: '件' },
  orders: { label: '订单量', unit: '单' },
}

const TENSION = 0.35
const STEPS = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]
/** Four even ticks whose top covers `v`. */
export function niceAxis(v: number) {
  const raw = Math.max(v, 1) / 4
  const p = Math.pow(10, Math.floor(Math.log10(raw)))
  const step = (STEPS.find((s) => s * p >= raw) ?? 10) * p
  return { max: step * 4, ticks: [0, 1, 2, 3, 4].map((i) => i * step) }
}
export const fmtAxis = (v: number, metric: Metric05F) =>
  metric === 'amount' ? (v >= 10000 ? `${+(v / 10000).toFixed(1)}万` : v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : `${Math.round(v)}`) : fmtInt(v)
export const fmtMetric = (v: number, metric: Metric05F) => (metric === 'amount' ? yuan(v) : `${fmtInt(v)} ${metricMeta05F[metric].unit}`)

const isEntered = (d: DayAgg) => d.status === 'recorded' || d.status === 'zero'

/** Splits a series at missing days so lines never bridge un-entered dates. */
function runs(values: (number | null)[], x: (i: number) => number, y: (v: number) => number) {
  const out: Pt[][] = []
  let cur: Pt[] = []
  values.forEach((v, i) => {
    if (v === null) {
      if (cur.length) out.push(cur)
      cur = []
    } else cur.push([x(i), y(v)])
  })
  if (cur.length) out.push(cur)
  return out
}

/**
 * Daily trend for the filtered records. Missing days are hatched columns with a broken
 * line; entered ¥0 days sit on the baseline as hollow sand rings — never conflated.
 */
export function TrendChart05F({
  days,
  prevDays,
  metric,
  type,
  width,
  height,
  selected,
  onSelect,
  compact = false,
  animKey,
}: {
  days: DayAgg[]
  prevDays?: DayAgg[]
  metric: Metric05F
  type: 'line' | 'bar'
  width: number
  height: number
  selected: string | null
  onSelect: (date: string) => void
  compact?: boolean
  animKey: string
}) {
  const id = useSvgId('tr')
  const [hover, setHover] = useState<number | null>(null)
  const pad = { l: 40, r: 10, t: compact ? 10 : 24, b: 22 }
  const W = width - pad.l - pad.r
  const H = height - pad.t - pad.b
  const n = Math.max(1, days.length)
  const slot = W / n
  const x = (i: number) => pad.l + slot * (i + 0.5)
  const vals = days.map((d) => (isEntered(d) ? d[metric] : null))
  const pvals = prevDays && prevDays.length === days.length ? prevDays.map((d) => (isEntered(d) ? d[metric] : null)) : null
  const peak = Math.max(1, ...vals.map((v) => v ?? 0), ...(pvals ?? []).map((v) => v ?? 0))
  const axis = niceAxis(peak)
  const base = pad.t + H
  const y = (v: number) => base - (v / axis.max) * H
  const lines = runs(vals, x, y)
  const prevLines = pvals ? runs(pvals, x, y) : []
  // ~36px per "10/22" label, so ticks never collide however narrow the card is
  const every = Math.max(Math.ceil(n / (compact ? 8 : 12)), Math.ceil(36 / slot))
  const selIdx = selected ? days.findIndex((d) => d.date === selected) : -1
  const focus = hover ?? selIdx
  const bw = Math.min(16, slot * 0.62)
  const label = `${metricMeta05F[metric].label}趋势，${days.length ? `${md(days[0].date)} 至 ${md(days[days.length - 1].date)}` : '无数据'}`

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img" aria-label={label} className="block select-none">
      <defs>
        <pattern id={`${id}h`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="2" height="6" fill="#8AA3A0" opacity="0.24" />
        </pattern>
        <linearGradient id={`${id}g`} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#2FB3A3" stopOpacity="0.24" />
          <stop offset="1" stopColor="#2FB3A3" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* holiday bands and event flags from the same mock dataset */}
      {events05F.map((e) => {
        const i0 = days.findIndex((d) => d.date >= e.date)
        if (i0 < 0) return null
        if (!e.end && days[i0].date !== e.date) return null
        let i1 = i0
        if (e.end) days.forEach((d, i) => d.date <= e.end! && (i1 = i))
        if (e.end && days[i0].date > e.end) return null
        if (e.end)
          return (
            <g key={e.label}>
              <rect x={x(i0) - slot / 2} y={pad.t} width={(i1 - i0 + 1) * slot} height={H} fill="#F2C46D" opacity="0.13" />
              {!compact && (
                <text x={x(i0) - slot / 2 + 4} y={pad.t - 8} className="c05-svg-label" fill="#9a7425">
                  {e.label}
                </text>
              )}
            </g>
          )
        return (
          <g key={e.label}>
            <line x1={x(i0)} x2={x(i0)} y1={pad.t} y2={base} stroke="#D49B3A" strokeDasharray="2 3" opacity="0.7" />
            <path d={`M${x(i0)} ${pad.t - 8} l3.5 3.5 -3.5 3.5 -3.5 -3.5Z`} fill="#D49B3A" />
            {!compact && (
              <text x={x(i0) + 6} y={pad.t - 1.5} className="c05-svg-label" fill="#9a7425">
                {e.label}
              </text>
            )}
          </g>
        )
      })}

      {axis.ticks.map((t) => (
        <g key={t}>
          <line x1={pad.l} x2={width - pad.r} y1={y(t)} y2={y(t)} stroke="#E2EEEB" strokeDasharray={t ? '3 4' : undefined} />
          <text x={pad.l - 6} y={y(t) + 3.5} textAnchor="end" className="c05-axis">
            {fmtAxis(t, metric)}
          </text>
        </g>
      ))}

      {days.map((d, i) =>
        d.status === 'missing' ? <rect key={`m${d.date}`} x={x(i) - slot / 2 + 1} y={pad.t} width={slot - 2} height={H} fill={`url(#${id}h)`} rx="2" /> : null,
      )}

      {focus >= 0 && <line x1={x(focus)} x2={x(focus)} y1={pad.t} y2={base} stroke="#062B2F" strokeOpacity="0.28" />}

      {prevLines.map((pts, k) =>
        pts.length > 1 ? <path key={`p${k}`} d={linePath(pts)} fill="none" stroke="#8AA3A0" strokeWidth="1.3" strokeDasharray="4 4" /> : null,
      )}

      {type === 'line' ? (
        <g key={`l${animKey}`}>
          {lines.map((pts, k) =>
            pts.length > 1 ? (
              <g key={k}>
                <path
                  d={`${smoothPath(pts, TENSION)} L${pts[pts.length - 1][0].toFixed(1)} ${base} L${pts[0][0].toFixed(1)} ${base} Z`}
                  fill={`url(#${id}g)`}
                  className="p02-fade"
                />
                <path d={smoothPath(pts, TENSION)} fill="none" stroke="#0E6E6A" strokeWidth="2" pathLength={1} className="p02-draw" />
              </g>
            ) : null,
          )}
          {days.map((d, i) => {
            const v = vals[i]
            if (v === null) return null
            const on = i === focus
            if (v === 0) return <circle key={d.date} cx={x(i)} cy={base} r={on ? 4.6 : 3.8} fill="#fff" stroke="#D49B3A" strokeWidth="1.8" />
            if (!on && n > 40) return null
            return <circle key={d.date} cx={x(i)} cy={y(v)} r={on ? 4.5 : 2.4} fill={on ? '#062B2F' : '#fff'} stroke="#0E6E6A" strokeWidth={on ? 2 : 1.4} />
          })}
        </g>
      ) : (
        <g key={`b${animKey}`}>
          {days.map((d, i) => {
            const v = vals[i]
            if (v === null) return null
            const on = i === focus
            if (v === 0) return <rect key={d.date} x={x(i) - bw / 2} y={base - 3} width={bw} height={3} rx="1.5" fill="#D49B3A" />
            return (
              <rect
                key={d.date}
                x={x(i) - bw / 2}
                y={y(v)}
                width={bw}
                height={base - y(v)}
                rx="2.5"
                fill={on ? '#062B2F' : '#0E6E6A'}
                opacity={on ? 1 : 0.86}
                className="p02-grow"
                style={{ animationDelay: `${Math.min(i * 14, 420)}ms` }}
              />
            )
          })}
        </g>
      )}

      {days.map((d, i) =>
        i === n - 1 || (i % every === 0 && n - 1 - i >= every) ? (
          <text key={`x${d.date}`} x={x(i)} y={height - 6} textAnchor="middle" className="c05-axis">
            {md(d.date)}
          </text>
        ) : null,
      )}

      {/* hit targets — click a day to open its details */}
      {days.map((d, i) => (
        <rect
          key={`h${d.date}`}
          x={x(i) - slot / 2}
          y={pad.t}
          width={slot}
          height={H}
          fill="transparent"
          className={d.status === 'future' ? '' : 'cursor-pointer'}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(null)}
          onClick={() => d.status !== 'future' && onSelect(d.date)}
        />
      ))}

      {focus >= 0 && days[focus] && <Tip05F d={days[focus]} prev={pvals ? pvals[focus] : undefined} x={x(focus)} y={pad.t + 4} metric={metric} width={width} />}
    </svg>
  )
}

function Tip05F({ d, prev, x, y, metric, width }: { d: DayAgg; prev?: number | null; x: number; y: number; metric: Metric05F; width: number }) {
  const w = 136
  const h = prev !== undefined ? 50 : 36
  const tx = x + 10 + w > width - 4 ? Math.max(44, x - w - 10) : x + 10
  const value =
    d.status === 'missing'
      ? '未录入（不计为 0）'
      : d.status === 'future'
        ? '未到日期'
        : d.status === 'zero'
          ? `${fmtMetric(0, metric)} · 实际为 0`
          : fmtMetric(d[metric], metric)
  return (
    <g pointerEvents="none">
      <rect x={tx} y={y} width={w} height={h} rx="6" fill="#062B2F" opacity="0.94" />
      <text x={tx + 10} y={y + 15} fill="#9DB8B3" fontSize="10.5" fontFamily="var(--font-mono)">
        {md(d.date)} {weekdayCN(d.date)}
      </text>
      <text x={tx + 10} y={y + 30} fill="#fff" fontSize="12" fontFamily="var(--font-mono)" fontWeight="600">
        {value}
      </text>
      {prev !== undefined && (
        <text x={tx + 10} y={y + 44} fill="#9DB8B3" fontSize="10.5" fontFamily="var(--font-mono)">
          上期 {prev === null ? '未录入' : fmtMetric(prev, metric)}
        </text>
      )}
    </g>
  )
}

/** Inline sparkline for KPI cards; gaps at missing days. */
export function Spark05F({ values, width = 84, height = 30, color = '#0E6E6A' }: { values: (number | null)[]; width?: number; height?: number; color?: string }) {
  const max = Math.max(1, ...values.map((v) => v ?? 0))
  const n = Math.max(2, values.length)
  const x = (i: number) => 2 + (i / (n - 1)) * (width - 4)
  const y = (v: number) => height - 3 - (v / max) * (height - 6)
  const parts = runs(values, x, y)
  return (
    <svg width={width} height={height} aria-hidden="true" className="block">
      <line x1="0" x2={width} y1={height - 2.5} y2={height - 2.5} stroke="#E2EEEB" />
      {parts.map((pts, k) =>
        pts.length > 1 ? <path key={k} d={linePath(pts)} fill="none" stroke={color} strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" /> : null,
      )}
    </svg>
  )
}

/** Category share ring. */
export function Donut05F({ groups, size = 132, stroke = 16 }: { groups: Group05F[]; size?: number; stroke?: number }) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const total = groups.reduce((a, g) => a + g.amount, 0)
  const live = groups.filter((g) => g.amount > 0)
  const gap = live.length > 1 ? 2 : 0
  const segs = live.reduce<{ g: Group05F; len: number; at: number }[]>((acc, g) => {
    const at = acc.length ? acc[acc.length - 1].at + acc[acc.length - 1].len : 0
    return [...acc, { g, len: (g.amount / total) * c, at }]
  }, [])
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E2EEEB" strokeWidth={stroke} />
      {total > 0 &&
        segs.map(({ g, len, at }) => (
          <circle
            key={g.id}
            cx={size / 2}
            cy={size / 2}
            r={r}
            fill="none"
            stroke={g.color}
            strokeWidth={stroke}
            strokeDasharray={`${Math.max(0, len - gap)} ${c}`}
            strokeDashoffset={-at}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        ))}
    </svg>
  )
}

/** Horizontal comparison bars (current vs previous period); rows are buttons that refine filters. */
export function CompareBars05F({
  rows,
  onPick,
  activeId,
  showPrev,
  dense = false,
}: {
  rows: (Group05F & { sub?: string })[]
  onPick?: (id: string) => void
  activeId?: string
  showPrev: boolean
  dense?: boolean
}) {
  const max = Math.max(1, ...rows.map((r) => Math.max(r.amount, showPrev ? (r.prev ?? 0) : 0)))
  return (
    <ul className="flex flex-col gap-0.5">
      {rows.map((r, i) => {
        const delta = showPrev && r.prev ? r.amount / r.prev - 1 : null
        return (
          <li key={r.id}>
            <button
              type="button"
              onClick={() => onPick?.(r.id)}
              data-on={activeId === r.id}
              aria-pressed={activeId === r.id}
              className={`p02-row grid w-full grid-cols-[150px_1fr_80px_56px] items-center gap-3 rounded-[7px] px-2 text-left ${dense ? 'py-[3px]' : 'py-[6px]'}`}
            >
              <span className="min-w-0">
                <span className="block truncate text-[12.5px] text-[var(--ink)]">{r.name}</span>
                {r.sub && <span className="block truncate text-[10.5px] leading-tight text-[var(--faint)]">{r.sub}</span>}
              </span>
              <span className="relative block h-[20px]">
                <span
                  className="p02-bar absolute left-0 top-[3px] h-[10px] rounded-[3px]"
                  style={{ width: `${(r.amount / max) * 100}%`, background: r.color, animationDelay: `${i * 50}ms` }}
                />
                {showPrev && r.prev !== null && (
                  <span className="absolute left-0 top-[16px] h-[3px] rounded-full bg-[#B8CCC8]" style={{ width: `${(r.prev / max) * 100}%` }} />
                )}
              </span>
              <span className="mono text-right text-[12px] font-semibold text-[var(--ink)]">{yuan(r.amount)}</span>
              <span
                className={`mono text-right text-[11px] ${delta === null ? 'text-[var(--faint)]' : delta >= 0 ? 'text-[var(--tide)]' : 'text-[#B5573A]'}`}
              >
                {delta === null ? `${(r.share * 100).toFixed(1)}%` : `${delta >= 0 ? '+' : '−'}${Math.abs(delta * 100).toFixed(1)}%`}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/** Average daily sales per weekday (entered days only). */
export function WeekBars05F({ data, width, height }: { data: { label: string; value: number | null; days: number }[]; width: number; height: number }) {
  const id = useSvgId('wk')
  const pad = { t: 18, b: 20 }
  const max = Math.max(1, ...data.map((d) => d.value ?? 0))
  const slot = width / 7
  const bw = Math.min(26, slot * 0.56)
  const H = height - pad.t - pad.b
  return (
    <svg width={width} height={height} role="img" aria-label="周内日均销售额" className="block">
      <defs>
        <pattern id={id} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="2" height="6" fill="#8AA3A0" opacity="0.25" />
        </pattern>
      </defs>
      <line x1="0" x2={width} y1={pad.t + H} y2={pad.t + H} stroke="#CFE0DC" />
      {data.map((d, i) => {
        const cx = slot * (i + 0.5)
        const h = d.value ? (d.value / max) * H : 0
        return (
          <g key={d.label}>
            {d.value === null ? (
              <rect x={cx - bw / 2} y={pad.t} width={bw} height={H} fill={`url(#${id})`} rx="3" />
            ) : (
              <>
                <rect x={cx - bw / 2} y={pad.t + H - h} width={bw} height={Math.max(h, 1)} rx="3" fill={i >= 5 ? '#D49B3A' : '#2FB3A3'} className="p02-grow" />
                <text x={cx} y={pad.t + H - h - 5} textAnchor="middle" className="c05-axis-ink">
                  {fmtAxis(Math.round(d.value), 'amount')}
                </text>
              </>
            )}
            <text x={cx} y={height - 5} textAnchor="middle" className="c05-axis">
              {d.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

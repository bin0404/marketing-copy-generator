import Icon from '../../shared/Icon'
import { areaPath, linePath, smoothPath, type Pt } from '../../shared/chart'
import { useSvgId } from '../../shared/motion'
import {
  analysis,
  calendarWeeks,
  chartMax,
  dailyOrders,
  dailySales,
  dailyVisitors,
  dataSources,
  fmtInt,
  fmtK,
  fmtSigned,
  forecast,
  forecastSeries,
  kpiCompare,
  kpis,
  lastSales,
  levelLegend,
  month,
  noteLift,
  platformSales,
  salesEvents,
  todayNote,
  weekdays,
  type CalendarCell,
  type EventKind,
} from '../../shared/content'
import Shell07 from './Shell07'
import { Meter07, Mod07 } from './Workbench07'
import { relabelPlatforms07 } from './platforms07'
import { C07, dayX, heat07 } from './theme07'

const kpiSeries: Record<string, number[]> = {
  sales: dailySales,
  orders: dailyOrders,
  aov: dailySales.map((v, i) => v / dailyOrders[i]),
  cvr: dailyOrders.map((v, i) => v / dailyVisitors[i]),
}

function Spark07({ values, w = 96, h = 28 }: { values: number[]; w?: number; h?: number }) {
  const min = Math.min(...values)
  const max = Math.max(...values)
  const pts: Pt[] = values.map((v, i) => [2 + (i / (values.length - 1)) * (w - 6), h - 3 - ((v - min) / (max - min || 1)) * (h - 6)])
  const [lx, ly] = pts[pts.length - 1]
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="shrink-0" aria-hidden="true">
      <path d={linePath(pts)} fill="none" stroke={C07.moss} strokeWidth="1.4" strokeLinejoin="round" pathLength={1} className="c07-trace" />
      <circle cx={lx} cy={ly} r="2.4" fill={C07.signal} />
    </svg>
  )
}

function Kpi07({ k, i }: { k: (typeof kpis)[number]; i: number }) {
  return (
    <div className="c07-mod flex flex-col px-4 py-3.5">
      <div className="flex items-center gap-2">
        <span className="mono text-[10.5px] tracking-[0.08em] text-[var(--faint)]">
          K0{i + 1} · {k.en}
        </span>
        <span className="ml-auto text-[12.5px] text-[var(--sub)]">{k.label}</span>
      </div>
      <div className="mt-3 flex items-baseline gap-1.5">
        {k.unit === '¥' && <span className="mono text-[16px] text-[var(--sub)]">¥</span>}
        <span className="doto text-[36px]">{k.value}</span>
        {k.unit === '%' && <span className="mono text-[16px] text-[var(--sub)]">%</span>}
      </div>
      <div className="mt-auto flex items-end justify-between">
        <div className="flex items-center gap-2">
          <span className="c07-delta" data-up={k.up}>
            {k.up ? '▲' : '▼'} {k.delta}
          </span>
          <span className="text-[11px] text-[var(--faint)]">较上月</span>
        </div>
        <Spark07 values={kpiSeries[k.id]} />
      </div>
    </div>
  )
}

function Forecast07() {
  return (
    <div className="c07-mod flex flex-col px-4 py-3.5">
      <div className="flex items-center gap-2">
        <span className="mono text-[10.5px] tracking-[0.08em] text-[var(--faint)]">K05 · FORECAST</span>
        <span className="ml-auto text-[12.5px] text-[var(--sub)]">月末预测 / 目标</span>
      </div>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="doto text-[36px] text-[var(--amber)]">{(forecast.pct * 100).toFixed(1)}</span>
        <span className="mono text-[16px] text-[var(--sub)]">%</span>
      </div>
      <div className="mt-auto">
        <div className="mono mb-1.5 flex justify-between text-[11px]">
          <span>¥{fmtInt(forecast.value)}</span>
          <span className="text-[var(--faint)]">/ ¥{fmtInt(forecast.target)}</span>
        </div>
        <Meter07 value={forecast.pct * 100} segs={30} tone="amber" className="!h-[6px]" />
      </div>
    </div>
  )
}

/**
 * Oscilloscope of daily revenue: this month traced in signal, last month in dashed moss,
 * the forecast in dashed amber. `compact` drops annotations for the motion board.
 */
export function Scope07({ w, h, compact = false }: { w: number; h: number; compact?: boolean }) {
  const id = useSvgId('sc07')
  const box = compact ? { x: 40, y: 10, w: w - 48, h: h - 30 } : { x: 46, y: 28, w: w - 62, h: h - 52 }
  const X = (d: number) => dayX(d, box.x, box.w)
  const Y = (v: number) => box.y + box.h - (v / chartMax) * box.h
  const base = box.y + box.h
  const actual: Pt[] = dailySales.map((v, i) => [X(i + 1), Y(v)])
  const prev: Pt[] = lastSales.map((v, i) => [X(i + 1), Y(v)])
  const fc: Pt[] = forecastSeries.map((v, i) => [X(month.today + i), Y(v)])
  const holiday = salesEvents.find((e) => e.kind === 'holiday')
  const marks = salesEvents.filter((e) => e.kind !== 'holiday' && e.kind !== 'today')
  const today = actual[actual.length - 1]
  const end = fc[fc.length - 1]
  const noteDay = actual[13]
  const peakDay = actual[20]
  const labels = compact ? [1, 10, 20, 31] : [1, 5, 10, 15, 20, 22, 25, 31]
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="block" role="img" aria-label="10 月每日销售额：本月实际、上月同期与月末预测">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={C07.signal} stopOpacity=".2" />
          <stop offset="1" stopColor={C07.signal} stopOpacity="0" />
        </linearGradient>
      </defs>
      {holiday && (
        <g>
          <rect x={X(holiday.day)} y={box.y} width={X(holiday.end ?? holiday.day) - X(holiday.day)} height={box.h} fill="rgba(231,239,228,0.035)" />
          {!compact && (
            <text x={X(holiday.day) + 4} y={box.y - 10} className="c07-svg-sc" fill={C07.faint}>
              {holiday.label}
            </text>
          )}
        </g>
      )}
      {[0, 0.25, 0.5, 0.75, 1].map((f) => {
        const y = base - f * box.h
        return (
          <g key={f}>
            <line x1={box.x} x2={box.x + box.w} y1={y} y2={y} stroke={f === 0 ? C07.line2 : C07.line} strokeDasharray={f === 0 ? undefined : '2 4'} />
            {(!compact || f === 0.5 || f === 1) && (
              <text x={box.x - 8} y={y + 3.5} textAnchor="end" className="c07-svg" fill={C07.faint}>
                {f === 0 ? '0' : fmtK(chartMax * f)}
              </text>
            )}
          </g>
        )
      })}
      {Array.from({ length: month.days }, (_, i) => {
        const d = i + 1
        const x = X(d)
        const major = labels.includes(d)
        return (
          <g key={d}>
            <line x1={x} x2={x} y1={base} y2={base + (major ? 5 : 3)} stroke={major ? C07.line2 : C07.line} />
            {major && (
              <text
                x={x}
                y={base + 16}
                textAnchor={d === 1 ? 'start' : d === month.days ? 'end' : 'middle'}
                className="c07-svg"
                fill={d === month.today ? C07.signal : C07.faint}
              >
                {d === 1 ? '10/1' : d}
              </text>
            )}
          </g>
        )
      })}
      {marks.map((e) => {
        const x = X(e.day)
        const color = e.kind === 'plan' ? C07.amber : C07.sub
        const last = e.day === month.days
        return (
          <g key={e.label}>
            <line x1={x} x2={x} y1={box.y - (compact ? 0 : 4)} y2={base} stroke={color} strokeOpacity=".5" strokeDasharray="3 3" />
            {!compact && (
              <text x={last ? x - 4 : x + 4} y={box.y - 10} textAnchor={last ? 'end' : 'start'} className="c07-svg-sc" fill={color}>
                {e.label}
              </text>
            )}
          </g>
        )
      })}
      <line x1={today[0]} x2={today[0]} y1={box.y} y2={base} stroke={C07.signal} strokeOpacity=".4" />
      <path d={smoothPath(prev)} fill="none" stroke={C07.moss} strokeWidth="1.4" strokeDasharray="3 4" />
      <path d={areaPath(actual, base)} fill={`url(#${id})`} className="c07-fade" style={{ animationDelay: '0.5s' }} />
      <path d={smoothPath(fc)} fill="none" stroke={C07.amber} strokeWidth="1.6" strokeDasharray="6 5" className="c07-fade" style={{ animationDelay: '1s' }} />
      <path d={smoothPath(actual)} fill="none" stroke={C07.signal} strokeWidth="7" strokeOpacity=".1" strokeLinecap="round" pathLength={1} className="c07-trace" />
      <path
        d={smoothPath(actual)}
        fill="none"
        stroke={C07.signal}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        className="c07-trace"
      />
      {!compact && (
        <g className="c07-fade" style={{ animationDelay: '1.1s' }}>
          <circle cx={noteDay[0]} cy={noteDay[1]} r="3.5" fill={C07.panel} stroke={C07.signal} strokeWidth="1.6" />
          <text x={noteDay[0] + 8} y={noteDay[1] - 8} className="c07-svg" fill={C07.signal}>
            ×{noteLift.sales.toFixed(1)} · ¥{fmtInt(dailySales[13])}
          </text>
          <circle cx={peakDay[0]} cy={peakDay[1]} r="3.5" fill={C07.panel} stroke={C07.signal} strokeWidth="1.6" />
          <text x={peakDay[0] - 8} y={peakDay[1] - 8} textAnchor="end" className="c07-svg" fill={C07.ink}>
            峰值 ¥{fmtInt(dailySales[20])}
          </text>
          <circle cx={end[0]} cy={end[1]} r="3.5" fill={C07.panel} stroke={C07.amber} strokeWidth="1.6" />
          <text x={end[0] - 9} y={end[1] + 4} textAnchor="end" className="c07-svg" fill={C07.amber}>
            {fmtK(forecastSeries[forecastSeries.length - 1])}
          </text>
        </g>
      )}
      <circle cx={today[0]} cy={today[1]} r="8" fill="none" stroke={C07.signal} className="c07-pulse" />
      <circle cx={today[0]} cy={today[1]} r="4" fill={C07.signal} />
      {!compact && (
        <g transform={`translate(${today[0] + 12} ${today[1] + 14})`}>
          <rect width="112" height="40" rx="4" fill={C07.well} stroke={C07.line2} />
          <text x="10" y="16" className="c07-svg" fill={C07.faint}>
            TODAY · 10/{month.today}
          </text>
          <text x="10" y="31" className="c07-svg" fill={C07.ink}>
            ¥{fmtInt(dailySales[21])} · {dailyOrders[21]} 单
          </text>
        </g>
      )}
    </svg>
  )
}

function Platforms07() {
  const max = 45000
  const top = Math.max(...platformSales.map((p) => p.growth))
  return (
    <div className="flex h-full flex-col px-[14px] py-3">
      {platformSales.map((p, i) => {
        const lead = p.growth === top
        return (
          <div key={p.name} className="border-b border-dashed border-[var(--line)] py-[9px] last:border-b-0">
            <div className="flex items-baseline gap-2">
              <span className="mono text-[10.5px] text-[var(--faint)]">P0{i + 1}</span>
              <span className="text-[13px]">{relabelPlatforms07(p.name)}</span>
              <span className="mono text-[11px] text-[var(--faint)]">
                {Math.round(p.share * 100)}% · 上月 {Math.round(p.lastShare * 100)}%
              </span>
              <span className="mono ml-auto text-[13px]">¥{fmtInt(p.now)}</span>
              <span className="c07-delta" data-up={p.growth >= 0}>
                {fmtSigned(p.growth)}
              </span>
            </div>
            <div className="relative mt-[7px] h-[10px] rounded-[2px] bg-[var(--well)]">
              <div
                className="c07-grow-x absolute inset-y-0 left-0 rounded-[2px]"
                style={{ width: `${(p.now / max) * 100}%`, background: lead ? C07.signal : 'rgba(148,162,151,0.55)', animationDelay: `${i * 90}ms` }}
              />
            </div>
            <div className="relative mt-[3px] h-[3px] rounded-[2px] bg-[var(--well)]">
              <div className="absolute inset-y-0 left-0 rounded-[2px] bg-[var(--moss)]" style={{ width: `${(p.last / max) * 100}%` }} />
            </div>
          </div>
        )
      })}
      <div className="mono mt-auto flex items-center gap-4 text-[10.5px] text-[var(--faint)]">
        <span className="flex items-center gap-1.5">
          <i className="block h-[6px] w-3 rounded-[1px] bg-[var(--signal)]" />
          本月 · 增速最高
        </span>
        <span className="flex items-center gap-1.5">
          <i className="block h-[3px] w-3 rounded-[1px] bg-[var(--moss)]" />
          上月同期
        </span>
        <span className="ml-auto">刻度 0–45k</span>
      </div>
    </div>
  )
}

const eventColor: Record<EventKind, string> = {
  holiday: C07.faint,
  content: C07.sub,
  campaign: C07.signal,
  today: C07.signal,
  plan: C07.amber,
}

function HeatCell07({ c }: { c: CalendarCell }) {
  if (!c.inMonth) return <div className="rounded-[3px] border border-[var(--line)] opacity-40" />
  const dark = c.level !== undefined && c.level >= 3
  const value = c.sales !== undefined ? fmtK(c.sales) : c.forecast !== undefined ? `≈${fmtK(c.forecast)}` : ''
  return (
    <div
      className="relative flex flex-col justify-between rounded-[3px] px-1.5 py-1"
      title={c.event?.label}
      style={{
        background: c.level !== undefined ? heat07[c.level] : 'transparent',
        color: dark ? C07.bg : C07.ink,
        border: c.future ? '1px dashed rgba(255,180,67,0.4)' : undefined,
        boxShadow: c.today ? `0 0 0 1.5px ${C07.signal}, 0 0 0 4px rgba(184,255,60,0.15)` : undefined,
      }}
    >
      <div className="mono flex items-center justify-between text-[10.5px] leading-[14px]">
        <span>{c.day}</span>
        {c.event && <i className="block size-[5px] rounded-full" style={{ background: dark ? C07.bg : eventColor[c.event.kind] }} />}
      </div>
      <div className="mono text-[10px] leading-[13px]" style={{ color: c.future ? C07.amber : undefined }}>
        {value}
      </div>
    </div>
  )
}

function Heat07() {
  const cells = calendarWeeks().flat()
  return (
    <div className="flex h-full flex-col px-[14px] py-3">
      <div className="grid grid-cols-7 gap-[6px]">
        {weekdays.map((d) => (
          <span key={d} className="mono text-center text-[10.5px] text-[var(--faint)]">
            周{d}
          </span>
        ))}
      </div>
      <div className="mt-1.5 grid min-h-0 flex-1 grid-cols-7 grid-rows-5 gap-[6px]">
        {cells.map((c) => (
          <HeatCell07 key={c.key} c={c} />
        ))}
      </div>
      <div className="mt-2.5 flex items-center gap-2 text-[10.5px]">
        <span className="text-[var(--faint)]">日销售额</span>
        {levelLegend.map((l, i) => (
          <span key={l} className="mono flex items-center gap-1 text-[var(--sub)]">
            <i className="block size-[10px] rounded-[2px]" style={{ background: heat07[i] }} />
            {l}
          </span>
        ))}
        <span className="ml-auto flex items-center gap-1 text-[var(--amber)]">
          <i className="block size-[10px] rounded-[2px] border border-dashed border-[var(--amber)]" />
          预测
        </span>
      </div>
    </div>
  )
}

function Insights07() {
  return (
    <ol className="flex flex-col gap-3 px-[14px] py-3">
      {analysis.insights.map((n, i) => (
        <li key={n.title} className="c07-rise" style={{ animationDelay: `${300 + i * 120}ms` }}>
          <div className="flex items-baseline gap-2">
            <span className="mono text-[10.5px] tracking-[0.06em] text-[var(--moss)]">INS-0{i + 1}</span>
            <span className="min-w-0 flex-1 truncate text-[13px] font-medium">{n.title}</span>
            <span className="doto text-[20px] text-[var(--signal)]">{n.metric}</span>
          </div>
          <p className="mt-1.5 text-[12px] leading-[18px] text-[var(--sub)]">{relabelPlatforms07(n.body)}</p>
        </li>
      ))}
    </ol>
  )
}

function Next07() {
  return (
    <div className="flex h-full flex-col px-[14px] py-3">
      <div className="text-[13px] font-medium">{analysis.recommendation}</div>
      <ol className="mt-2 flex flex-col gap-1.5">
        {analysis.actions.map((a, i) => (
          <li key={a} className="flex gap-2 text-[12px] leading-[18px] text-[var(--sub)]">
            <span className="mono shrink-0 text-[10.5px] text-[var(--amber)]">ACT-0{i + 1}</span>
            <span>{a}</span>
          </li>
        ))}
      </ol>
      <div className="mt-auto">
        <div className="mono mb-1.5 flex justify-between text-[10.5px] tracking-[0.06em] text-[var(--faint)]">
          <span>DATA SOURCES</span>
          <span>{analysis.basis}</span>
        </div>
        <ul className="c07-well divide-y divide-[var(--line)]">
          {dataSources.map((d) => (
            <li key={d.name} className="flex h-[30px] items-center gap-2.5 px-2.5 text-[12px]">
              <span className="c07-led" data-tone={d.status === '自动同步' ? undefined : d.time === '昨天' ? 'amber' : 'moss'} />
              <span className="w-[64px]">{relabelPlatforms07(d.name)}</span>
              <span className="text-[var(--sub)]">{d.status}</span>
              <span className="mono ml-auto text-[11px] text-[var(--faint)]">{d.time}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default function Analytics07() {
  return (
    <Shell07
      active="analytics"
      crumbs={['营销分析', month.label]}
      actions={
        <>
          <span className="c07-seg w-[168px]">
            <span>7 日</span>
            <span data-on="true">本月</span>
            <span>季度</span>
          </span>
          <span className="c07-btn">
            <Icon name="download" size={15} />
            导出报表
          </span>
        </>
      }
      status={
        <>
          <span className="flex shrink-0 items-center gap-2 text-[var(--sub)]">
            <span className="c07-led" />
            DATA OK
          </span>
          <span className="min-w-0 truncate">{analysis.summary}</span>
          <span className="ml-auto shrink-0">{todayNote}</span>
          <span className="shrink-0 text-[var(--sub)]">更新 {analysis.updatedAt}</span>
        </>
      }
    >
      <div className="c07-rack grid h-full grid-rows-[132px_340px_minmax(0,1fr)]">
        <div className="c07-rack grid grid-cols-5">
          {kpis.map((k, i) => (
            <Kpi07 key={k.id} k={k} i={i} />
          ))}
          <Forecast07 />
        </div>
        <div className="c07-rack grid grid-cols-[minmax(0,1fr)_440px]">
          <Mod07
            code="A02"
            title="销售趋势 · 示波器"
            meta={
              <span className="flex items-center gap-3 text-[10.5px]">
                <span className="flex items-center gap-1.5 text-[var(--ink)]">
                  <i className="block h-[2px] w-3.5 bg-[var(--signal)]" />
                  本月
                </span>
                <span className="flex items-center gap-1.5">
                  <i className="block w-3.5 border-t border-dashed border-[var(--moss)]" />
                  上月同期
                </span>
                <span className="flex items-center gap-1.5">
                  <i className="block w-3.5 border-t-2 border-dashed border-[var(--amber)]" />
                  预测
                </span>
              </span>
            }
          >
            <div className="c07-grid h-full p-[14px]">
              <Scope07 w={911} h={276} />
            </div>
          </Mod07>
          <Mod07 code="A03" title="平台销售" meta={kpiCompare}>
            <Platforms07 />
          </Mod07>
        </div>
        <div className="c07-rack grid grid-cols-[520px_minmax(0,1fr)_440px]">
          <Mod07 code="A04" title="销售热力" meta={month.label}>
            <Heat07 />
          </Mod07>
          <Mod07 code="A05" title="洞察日志" meta={`更新 ${analysis.updatedAt}`}>
            <Insights07 />
          </Mod07>
          <Mod07
            code="A06"
            title="下一步 · 数据源"
            meta={
              <>
                <span className="c07-led c07-breathe" />
                SYNC
              </>
            }
          >
            <Next07 />
          </Mod07>
        </div>
      </div>
    </Shell07>
  )
}

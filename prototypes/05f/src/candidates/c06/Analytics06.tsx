import Icon from '../../shared/Icon'
import { areaPath, seriesPoints, smoothPath } from '../../shared/chart'
import { useSvgId } from '../../shared/motion'
import {
  analysis,
  brand,
  calendarWeeks,
  chartMax,
  dailySales,
  dataSources,
  entryDraft,
  fmtInt,
  fmtK,
  fmtSigned,
  forecast,
  forecastSales,
  forecastSeries,
  kpiCompare,
  kpis,
  lastSales,
  levelLegend,
  month,
  platformSales,
  salesEvents,
  todayNote,
  totals,
  weekdays,
  type CalendarCell,
  type EventKind,
} from '../../shared/content'
import { Ring06, Star4 } from './Logo06'
import Shell06 from './Shell06'
import { Head06, Paper06 } from './Workbench06'
import { C06, heat06, STAR06 } from './theme06'

export default function Analytics06() {
  return (
    <Shell06
      active="analytics"
      crumbs={[brand.shop, '10 月复盘']}
      actions={
        <>
          <span className="c06-ghost">
            <Icon name="calendar" size={15} />
            {month.label}
            <Icon name="chevronDown" size={13} />
          </span>
          <span className="c06-ghost">
            <Icon name="filter" size={15} />
            全部渠道
          </span>
          <span className="c06-outline ml-1">
            <Icon name="download" size={15} />
            导出报告
          </span>
        </>
      }
    >
      <div className="relative flex h-full gap-6 px-7 pb-5 pt-5">
        <CalendarColumn06 />
        <main className="flex min-w-0 flex-1 flex-col gap-4">
          <div className="flex h-[38px] shrink-0 items-end gap-3">
            <h1 className="hand text-[28px] leading-none">十月 · 销售手账</h1>
            <span className="pb-0.5 text-[12px] text-[var(--mute)]">{todayNote}</span>
            <span className="c06-status mb-0.5 ml-auto">
              <span className="c06-dot" />
              {analysis.basis}
            </span>
          </div>
          <KpiRow06 />
          <TrendCard06 />
          <div className="flex min-h-0 flex-1 gap-4">
            <PlatformStrips06 />
            <Receipt06 />
          </div>
        </main>
        <InsightColumn06 />
      </div>
    </Shell06>
  )
}

/* ---- Calendar column ------------------------------------------------------------------ */

export function CalendarCell06({ c, h = 38 }: { c: CalendarCell; h?: number }) {
  if (!c.inMonth) {
    return (
      <div className="px-1 pt-0.5 text-[10px] text-[#cdbfae]" style={{ height: h }}>
        <span className="num">{c.day}</span>
      </div>
    )
  }
  if (c.future) {
    return (
      <div
        className="relative flex flex-col rounded-[3px] border border-dashed border-[rgba(238,106,66,.5)] px-1 pt-0.5"
        style={{ height: h }}
        title={`10/${c.day} 预测 ¥${fmtInt(c.forecast ?? 0)}`}
      >
        <span className="num text-[11px] leading-none text-[var(--mute)]">{c.day}</span>
        <span className="num mt-auto pb-0.5 text-[9.5px] leading-none text-[var(--coral-deep)]">{c.forecast ? fmtK(c.forecast) : ''}</span>
        {c.event && <Star4 size={9} className="absolute right-0.5 top-0.5 text-[var(--coral)]" />}
      </div>
    )
  }
  const lv = c.level ?? 0
  const dark = lv >= 4
  return (
    <div
      className="relative flex flex-col rounded-[3px] px-1 pt-0.5"
      style={{ height: h, background: heat06[lv], color: dark ? '#fff' : C06.char }}
      title={`10/${c.day} ¥${fmtInt(c.sales ?? 0)}`}
    >
      <span className="num text-[11px] leading-none">{c.day}</span>
      <span className="num mt-auto pb-0.5 text-[9.5px] leading-none opacity-80">{c.sales ? fmtK(c.sales) : ''}</span>
      {c.event && c.event.kind !== 'today' && (
        <Star4 size={9} className="absolute right-0.5 top-0.5" style={{ color: dark ? '#fff' : C06.coral }} />
      )}
      {c.holiday && <span className="absolute right-1 top-1 size-[4px] rounded-full bg-[var(--mist)] opacity-70" />}
      {c.today && <Ring06 color={C06.char} width={1.6} style={{ left: '-14%', top: '-12%', width: '128%', height: '124%' }} />}
    </div>
  )
}

const KIND06: Record<EventKind, { color: string; label: string }> = {
  holiday: { color: C06.mist, label: '假期' },
  content: { color: C06.coral, label: '内容' },
  campaign: { color: C06.coralDeep, label: '活动' },
  today: { color: C06.char, label: '今天' },
  plan: { color: C06.faint, label: '计划' },
}

function CalendarColumn06() {
  const weeks = calendarWeeks()
  return (
    <aside className="flex w-[318px] shrink-0 flex-col gap-4">
      <Paper06
        tone="sheet"
        tilt={-0.6}
        tape={[
          { x: -12, y: 10, w: 46, r: -40 },
          { x: 284, y: 10, w: 46, r: 40 },
        ]}
        bodyClassName="px-4 pb-3.5 pt-5"
      >
        <div className="flex items-end justify-between">
          <div className="flex items-baseline gap-2">
            <span className="num text-[34px] leading-none text-[var(--coral)]">10</span>
            <span className="hand text-[17px] leading-none">十月销售日历</span>
          </div>
          <span className="num text-[12px] text-[var(--mute)]">{month.year}</span>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-[5px] text-center text-[10.5px] text-[var(--faint)]">
          {weekdays.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>
        <div className="mt-1.5 grid grid-cols-7 gap-[5px]">
          {weeks.flat().map((c) => (
            <CalendarCell06 key={c.key} c={c} />
          ))}
        </div>
        <div className="mt-3 flex items-center gap-1.5 text-[10px] text-[var(--mute)]">
          {heat06.map((h, i) => (
            <span key={h} className="flex items-center gap-1">
              <span className="size-[9px] rounded-[2px]" style={{ background: h }} />
              {i === 0 || i === heat06.length - 1 ? levelLegend[i] : null}
            </span>
          ))}
          <span className="ml-auto flex items-center gap-1">
            <span className="size-[9px] rounded-[2px] border border-dashed border-[var(--coral)]" />
            预测
          </span>
        </div>
      </Paper06>

      <Paper06 tilt={0.6} bodyClassName="px-4 pb-3.5 pt-4">
        <Head06 title="大事记" meta={`${salesEvents.length} 个节点`} />
        <ul className="mt-2.5 space-y-1">
          {salesEvents.map((e) => {
            const k = KIND06[e.kind]
            return (
              <li key={e.day} className="flex items-center gap-2.5 text-[12px]">
                <span className="num w-[52px] shrink-0 text-[13px] text-[var(--mute)]">
                  10/{e.day}
                  {e.end ? `–${e.end}` : ''}
                </span>
                <Star4 size={9} style={{ color: k.color }} />
                <span className={e.kind === 'plan' ? 'text-[var(--mute)]' : undefined}>{e.label}</span>
                <span className="ml-auto text-[10.5px]" style={{ color: k.color }}>
                  {k.label}
                </span>
              </li>
            )
          })}
        </ul>
      </Paper06>

      <Paper06 tone="note" tilt={-0.9} tape={{ x: 128, y: -9, w: 60, r: -3 }} bodyClassName="px-4 pb-3.5 pt-4">
        <Head06 title="手动记一笔" meta="未接入的渠道可手动补录" />
        <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
          <Field06 k="平台" v={entryDraft.platform} select />
          <Field06 k="日期" v={entryDraft.date} />
          <Field06 k="销售额" v={`¥${entryDraft.sales}`} />
          <Field06 k="订单" v={entryDraft.orders} />
        </div>
        <div className="mt-3 flex items-center gap-2">
          <span className="c06-outline !h-[30px] flex-1 justify-center">
            <Icon name="plus" size={13} />
            记入日历
          </span>
          <span className="c06-ghost !h-[30px]">
            <Icon name="upload" size={14} />
            导入 CSV
          </span>
        </div>
        <div className="mt-3 flex items-center justify-between border-t border-dashed border-[rgba(122,107,94,.35)] pt-2.5 text-[11px] text-[var(--mute)]">
          {dataSources.map((d) => (
            <span key={d.name} className="flex items-center gap-1" title={`${d.name} · ${d.status}`}>
              <span className="c06-dot" style={{ background: d.status === '自动同步' ? C06.coral : C06.mist }} />
              <span className="text-[var(--char)]">{d.name}</span>
              <span className="num">{d.time}</span>
            </span>
          ))}
        </div>
      </Paper06>
    </aside>
  )
}

function Field06({ k, v, select = false }: { k: string; v: string; select?: boolean }) {
  return (
    <div className="c06-field">
      <span className="text-[11px] text-[var(--mute)]">{k}</span>
      <span className="flex items-center gap-1 text-[13px]">
        {v}
        {select && <Icon name="chevronDown" size={12} />}
      </span>
    </div>
  )
}

/* ---- Main column ------------------------------------------------------------------------ */

function KpiRow06() {
  const tilts = [-0.8, 0.6, -0.4, 0.9]
  return (
    <div className="grid h-[112px] shrink-0 grid-cols-4 gap-4">
      {kpis.map((k, i) => (
        <Paper06
          key={k.id}
          tone={i === 0 ? 'note' : 'card'}
          tilt={tilts[i]}
          tape={i === 0 ? { x: 50, y: -9, w: 52, r: -4 } : undefined}
          bodyClassName="flex h-full flex-col px-4 pb-3 pt-3.5"
        >
          <div className="flex items-baseline justify-between">
            <span className="text-[12px] text-[var(--mute)]">{k.label}</span>
            <span className="num text-[11px] tracking-[.08em] text-[var(--faint)]">{k.en}</span>
          </div>
          <div className="mt-auto flex items-baseline gap-0.5">
            {k.unit === '¥' && <span className="num text-[16px]">¥</span>}
            <span className="num text-[27px] leading-none">{k.value}</span>
            {k.unit === '%' && <span className="num text-[16px]">%</span>}
          </div>
          <div className="mt-2 flex items-center gap-1.5 text-[11px]">
            <span className="flex items-center gap-0.5 font-medium text-[var(--coral-deep)]">
              <Icon name="trendUp" size={12} />
              {k.delta}
            </span>
            <span className="text-[var(--faint)]">较上月同期</span>
          </div>
        </Paper06>
      ))}
    </div>
  )
}

function TrendCard06() {
  return (
    <Paper06
      tone="graph"
      tilt={-0.3}
      tape={[
        { x: -14, y: 14, w: 50, r: -38 },
        { x: 612, y: 12, w: 50, r: 40, tone: 'mist' },
      ]}
      bodyClassName="px-4 pb-3 pt-3.5"
    >
      <div className="flex items-center gap-4">
        <span className="hand text-[17px] leading-none">每日销售额</span>
        <span className="text-[11.5px] text-[var(--mute)]">10/1–22 实际 · 10/23–31 预测</span>
        <div className="ml-auto flex items-center gap-4 text-[11.5px] text-[var(--mute)]">
          <span className="flex items-center gap-1.5">
            <span className="h-[2.5px] w-4 rounded bg-[var(--char)]" />
            本月
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-4 border-t-[1.5px] border-dashed border-[var(--mist)]" />
            上月同期
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-4 border-t-2 border-dashed border-[var(--coral)]" />
            预测
          </span>
        </div>
      </div>
      <div className="mt-1">
        <TrendChart06 />
      </div>
    </Paper06>
  )
}

/** Daily sales on graph paper: this month (ink), last month (mist dashes), forecast (coral dashes). */
export function TrendChart06({
  w = 624,
  h = 232,
  reveal = 0,
  compact = false,
}: {
  w?: number
  h?: number
  reveal?: number
  compact?: boolean
}) {
  const id = useSvgId('t06')
  const pad = { l: 36, r: 14, t: compact ? 26 : 34, b: 22 }
  const box = { x: pad.l, y: pad.t, w: w - pad.l - pad.r, h: h - pad.t - pad.b }
  const sx = (d: number) => box.x + ((d - 1) / 30) * box.w
  const sy = (v: number) => box.y + box.h - (v / chartMax) * box.h
  const base = box.y + box.h
  const now = seriesPoints(dailySales, box, chartMax, 31)
  const last = seriesPoints(lastSales, box, chartMax, 31)
  const fc = seriesPoints(forecastSeries, { ...box, x: sx(22), w: sx(31) - sx(22) }, chartMax, forecastSeries.length)
  const tx = sx(month.today)
  const ty = sy(dailySales[month.today - 1])
  const end = fc[fc.length - 1]
  const anim = reveal > 0
  const events = salesEvents.filter((e) => e.kind === 'content' || e.kind === 'campaign')
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} role="img" aria-label="10 月每日销售额：本月、上月同期与月末预测">
      <defs>
        <linearGradient id={`${id}a`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C06.coral} stopOpacity=".2" />
          <stop offset="1" stopColor={C06.coral} stopOpacity="0" />
        </linearGradient>
        <pattern id={`${id}h`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2="6" stroke={C06.coral} strokeOpacity=".16" strokeWidth="2" />
        </pattern>
      </defs>
      <rect x={box.x} y={box.y} width={sx(7.5) - box.x} height={box.h} fill={C06.mist} opacity=".07" />
      <text x={box.x + 6} y={box.y + 15} className="c06-svg-hand" fill={C06.mist}>
        国庆假期
      </text>
      <rect x={tx} y={box.y} width={box.x + box.w - tx} height={box.h} fill={`url(#${id}h)`} />
      <text x={box.x + box.w - 6} y={base - 8} textAnchor="end" className="c06-svg-hand" fill={C06.coralDeep}>
        预测区间
      </text>
      {[0, 4000, 8000, 12000].map((t) => (
        <g key={t}>
          <line
            x1={box.x}
            x2={box.x + box.w}
            y1={sy(t)}
            y2={sy(t)}
            stroke={C06.char}
            strokeOpacity={t ? 0.14 : 0.45}
            strokeDasharray={t ? '2 4' : undefined}
          />
          <text x={box.x - 8} y={sy(t) + 4} textAnchor="end" className="c06-svg-num" fill={C06.faint}>
            {t ? `${t / 1000}k` : '0'}
          </text>
        </g>
      ))}
      {[1, 8, 15, 22, 29].map((d) => (
        <text key={d} x={sx(d)} y={h - 5} textAnchor="middle" className="c06-svg-num" fill={d === month.today ? C06.char : C06.faint}>
          10/{d}
        </text>
      ))}
      <path d={smoothPath(last)} fill="none" stroke={C06.mist} strokeWidth="1.5" strokeDasharray="4 4" opacity=".7" />
      <path key={`a${reveal}`} className={anim ? 'c06-fade' : undefined} d={areaPath(now, base)} fill={`url(#${id}a)`} />
      <path
        key={`l${reveal}`}
        className={anim ? 'c06-draw-slow' : undefined}
        pathLength={1}
        d={smoothPath(now)}
        fill="none"
        stroke={C06.char}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        key={`f${reveal}`}
        className={anim ? 'c06-fade' : undefined}
        style={anim ? { animationDelay: '900ms' } : undefined}
        d={smoothPath(fc)}
        fill="none"
        stroke={C06.coral}
        strokeWidth="2"
        strokeDasharray="5 5"
        strokeLinecap="round"
      />
      {events.map((e) => {
        const x = sx(e.day)
        const y = sy(dailySales[e.day - 1])
        const short = e.label.slice(-4)
        return (
          <g key={e.day}>
            <line x1={x} x2={x} y1={pad.t - 10} y2={y - 7} stroke={C06.coral} strokeWidth="1" strokeDasharray="2 3" />
            <path transform={`translate(${x - 6} ${pad.t - 23}) scale(.5)`} d={STAR06} fill={C06.coral} />
            <text x={x + 9} y={pad.t - 13} className="c06-svg-hand" fill={C06.char}>
              {compact ? short : `10/${e.day} ${short}`}
            </text>
          </g>
        )
      })}
      <line x1={tx} x2={tx} y1={box.y} y2={base} stroke={C06.char} strokeOpacity=".35" strokeDasharray="1 3" />
      <circle cx={tx} cy={ty} r="5" fill={C06.coral} stroke={C06.sheet} strokeWidth="2" />
      {!compact && (
        <g transform={`translate(${tx + 12} ${ty + 12})`}>
          <rect width="146" height="42" rx="3" fill={C06.char} transform="rotate(-1.5 73 21)" />
          <text x="10" y="17" className="c06-svg-label" fill="#D9CDBD">
            10/{month.today} 今天 · 截至 16:00
          </text>
          <text x="10" y="34" className="c06-svg-num" style={{ fontSize: 15 }} fill="#FFFFFF">
            ¥{fmtInt(dailySales[month.today - 1])}
          </text>
        </g>
      )}
      <path transform={`translate(${end[0] - 7} ${end[1] - 7}) scale(${14 / 24})`} d={STAR06} fill={C06.sheet} stroke={C06.coral} strokeWidth="2.4" />
      {!compact && (
        <text x={end[0] - 10} y={end[1] + 4} textAnchor="end" className="c06-svg-num" fill={C06.coralDeep}>
          10/31 预测 ¥{fmtK(forecastSales[forecastSales.length - 1])}
        </text>
      )}
    </svg>
  )
}

function PlatformStrips06() {
  const max = Math.max(...platformSales.map((p) => Math.max(p.now, p.last)))
  return (
    <Paper06 tilt={0.5} className="min-w-0 flex-1" bodyClassName="flex h-full flex-col px-4 pb-3.5 pt-3.5">
      <Head06 title="渠道剪报" meta={kpiCompare} />
      <div className="mt-3 flex flex-1 flex-col justify-between">
        {platformSales.map((p) => {
          const top = p.name === '小红书'
          return (
            <div key={p.name}>
              <div className="flex items-baseline gap-2 text-[12.5px]">
                <span className={`relative ${top ? 'font-medium' : ''}`}>
                  {p.name}
                  {top && <Ring06 width={1.6} />}
                </span>
                <span className="num text-[14px]">¥{fmtInt(p.now)}</span>
                <span className="text-[11px] text-[var(--faint)]">占 {Math.round(p.share * 100)}%</span>
                <span className={`num ml-auto text-[13px] ${p.growth >= 0 ? 'text-[var(--coral-deep)]' : 'text-[var(--mist)]'}`}>
                  {fmtSigned(p.growth)}
                </span>
              </div>
              <div className="relative mt-1.5 h-[10px]">
                <div className="c06-strip absolute inset-y-0 left-0" data-top={top} style={{ width: `${(p.now / max) * 100}%` }} />
              </div>
              <div className="relative mt-1 h-[3px]">
                <div className="absolute inset-y-0 left-0 rounded-full bg-[var(--mist)] opacity-50" style={{ width: `${(p.last / max) * 100}%` }} />
              </div>
            </div>
          )
        })}
      </div>
      <div className="mt-3 flex items-center gap-1.5 border-t border-dashed border-[var(--line)] pt-2.5 text-[11.5px] text-[var(--mute)]">
        <span className="h-[3px] w-3.5 rounded-full bg-[var(--mist)] opacity-50" />
        上月同期 ¥{fmtInt(totals.lastSales)}
        <span className="ml-auto">
          本月合计 <span className="num text-[13px] text-[var(--char)]">¥{fmtInt(totals.sales)}</span>
        </span>
      </div>
    </Paper06>
  )
}

function Row06({ k, v, muted = false }: { k: string; v: string; muted?: boolean }) {
  return (
    <div className={`flex items-baseline justify-between ${muted ? 'text-[var(--mute)]' : ''}`}>
      <span>{k}</span>
      <span className="num text-[13.5px]">{v}</span>
    </div>
  )
}

/** Month-end forecast printed as a till receipt. */
function Receipt06() {
  const rest = forecastSales.reduce((s, v) => s + v, 0)
  return (
    <div className="relative w-[214px] shrink-0">
      <div
        aria-hidden="true"
        className="absolute inset-0"
        style={{ transform: 'rotate(1.2deg)', filter: 'drop-shadow(0 8px 9px rgba(42,36,32,.22))' }}
      >
        <div className="c06-receipt h-full" />
      </div>
      <span aria-hidden="true" className="c06-tape" style={{ left: 78, top: -9, width: 58, transform: 'rotate(-3deg)' }} />
      <div className="relative flex h-full flex-col px-[18px] pb-5 pt-5 text-[12px]">
        <div className="text-center">
          <div className="hand text-[17px] leading-none">月末预测小票</div>
          <div className="num mt-1.5 text-[11px] text-[var(--faint)]">No. 2026-10 · 更新 {analysis.updatedAt}</div>
        </div>
        <div className="c06-dash my-3" />
        <div className="space-y-1.5">
          <Row06 k="10/1–22 已完成" v={`¥${fmtInt(totals.sales)}`} />
          <Row06 k="10/23–31 预测" v={`¥${fmtInt(rest)}`} />
          <Row06 k="其中 10/31 开售" v={`¥${fmtInt(forecastSales[forecastSales.length - 1])}`} muted />
        </div>
        <div className="c06-dash my-3" />
        <div className="flex items-baseline justify-between">
          <span className="font-medium">月末合计</span>
          <span className="num text-[20px]">¥{fmtInt(forecast.value)}</span>
        </div>
        <div className="mt-1">
          <Row06 k="月度目标" v={`¥${fmtInt(forecast.target)}`} muted />
        </div>
        <div className="relative mt-4 h-[8px] rounded-full bg-[rgba(42,36,32,.08)]">
          <div className="absolute inset-y-0 left-0 rounded-full bg-[var(--coral)]" style={{ width: `${forecast.pct * 100}%` }} />
          <Star4
            size={14}
            className="absolute top-1/2 -translate-y-1/2 text-[var(--char)]"
            style={{ left: `calc(${forecast.pct * 100}% - 7px)` }}
          />
        </div>
        <div className="mt-2 flex justify-between text-[11px] text-[var(--mute)]">
          <span>
            完成度 <span className="num text-[13px] text-[var(--char)]">{(forecast.pct * 100).toFixed(1)}%</span>
          </span>
          <span>差 ¥{fmtInt(forecast.target - forecast.value)}</span>
        </div>
      </div>
    </div>
  )
}

/* ---- Insight column ---------------------------------------------------------------------- */

function InsightColumn06() {
  return (
    <aside className="flex w-[362px] shrink-0 flex-col gap-3.5">
      <Paper06
        tone="char"
        tilt={-0.8}
        tape={{ x: 150, y: -9, w: 64, r: 2, tone: 'coral' }}
        bodyClassName="px-[18px] pb-4 pt-4 text-[var(--paper)]"
      >
        <div className="flex items-center gap-2">
          <Star4 size={14} className="text-[var(--coral)]" />
          <span className="hand text-[17px] leading-none">AI 复盘</span>
          <span className="ml-auto text-[11px] text-[#b9ab99]">更新于 {analysis.updatedAt}</span>
        </div>
        <p className="mt-2.5 text-[12.5px] leading-[1.75] text-[#e9dfd0]">{analysis.summary}</p>
      </Paper06>
      {analysis.insights.map((it, i) => (
        <Paper06 key={it.title} tone={i === 1 ? 'note' : 'card'} tilt={[0.6, -0.5, 0.4][i]} bodyClassName="flex gap-3 px-4 pb-3.5 pt-3.5">
          <span className="c06-badge mt-0.5">{i + 1}</span>
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-2">
              <span className="text-[13px] font-medium">{it.title}</span>
              <span className="num ml-auto text-[20px] leading-none text-[var(--coral-deep)]">{it.metric}</span>
            </div>
            <p className="mt-1.5 text-[11.5px] leading-[1.7] text-[var(--mute)]">{it.body}</p>
          </div>
        </Paper06>
      ))}
      <Paper06 tone="mist" tilt={-0.4} tape={{ x: 20, y: -8, w: 46, r: -6, tone: 'mist' }} className="mt-auto" bodyClassName="px-4 pb-4 pt-4">
        <div className="flex items-center">
          <span className="text-[11.5px] text-[var(--mist)]">下一步建议</span>
          <span className="ml-auto flex items-center gap-1 text-[11.5px] font-medium text-[var(--coral-deep)]">
            生成补发笔记
            <Icon name="arrowRight" size={12} />
          </span>
        </div>
        <div className="hand mt-1.5 text-[16px] leading-snug">{analysis.recommendation}</div>
        <ol className="mt-2.5 space-y-2">
          {analysis.actions.map((a, i) => (
            <li key={a} className="flex gap-2 text-[12px] leading-[1.6]">
              <span className="num w-4 shrink-0 text-[14px] text-[var(--coral-deep)]">{i + 1}.</span>
              {a}
            </li>
          ))}
        </ol>
      </Paper06>
    </aside>
  )
}

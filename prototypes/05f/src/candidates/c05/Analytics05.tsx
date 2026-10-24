import Icon from '../../shared/Icon'
import { areaPath, smoothPath, textWidth, type Pt } from '../../shared/chart'
import { useSvgId } from '../../shared/motion'
import {
  analysis,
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
import Shell05 from './Shell05'
import { Label05 } from './Workbench05'
import { heat05 } from './theme05'

export default function Analytics05() {
  return (
    <Shell05
      active="analytics"
      crumbs={['营销分析', '销售概览']}
      status={
        <span className="c05-status">
          <span className="c05-dot" />
          {todayNote}
        </span>
      }
      actions={
        <>
          <span className="c05-ghost border border-[var(--line)] bg-white">
            <Icon name="calendar" size={15} />
            10/1 – 10/22
            <Icon name="chevronDown" size={13} />
          </span>
          <span className="c05-ghost">
            <Icon name="upload" size={15} />
            导入 CSV
          </span>
          <span className="c05-outline ml-1">
            <Icon name="download" size={15} />
            导出报告
          </span>
        </>
      }
    >
      <div className="flex h-full">
        <CalendarColumn />
        <main className="flex min-w-0 flex-1 flex-col gap-4 bg-[var(--paper)] px-6 py-5">
          <div className="grid grid-cols-4 gap-3">
            {kpis.map((k) => (
              <div key={k.id} className="c05-card px-4 py-3.5">
                <div className="flex items-baseline justify-between">
                  <span className="text-[12px] text-[var(--mute)]">{k.label}</span>
                  <span className="c05-meta">{k.en}</span>
                </div>
                <div className="serif mt-2 flex items-baseline gap-0.5 leading-none">
                  {k.unit === '¥' && <span className="text-[15px]">¥</span>}
                  <span className="text-[27px] font-bold">{k.value}</span>
                  {k.unit === '%' && <span className="text-[15px]">%</span>}
                </div>
                <div className="mt-2.5 flex items-center gap-1.5 text-[11px]">
                  <span
                    className={`mono rounded px-1.5 py-[1px] ${
                      k.up ? 'bg-[rgba(47,179,163,.14)] text-[var(--tide)]' : 'bg-[#f9e2d9] text-[#b4532f]'
                    }`}
                  >
                    {k.delta}
                  </span>
                  <span className="text-[var(--faint)]">较上月同期</span>
                </div>
              </div>
            ))}
          </div>

          <div className="c05-card px-4 pb-2 pt-3.5">
            <div className="flex items-center gap-3">
              <span className="serif text-[15px] font-semibold">每日销售额</span>
              <span className="text-[11.5px] text-[var(--faint)]">
                {kpiCompare} · 单位：元
              </span>
              <div className="ml-auto flex items-center gap-4 text-[11.5px] text-[var(--mute)]">
                <span className="flex items-center gap-1.5">
                  <span className="h-[3px] w-4 rounded bg-[var(--tide)]" />
                  本月
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-4 border-t-[1.5px] border-dashed border-[#9db8b3]" />
                  上月同期
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-4 border-t-2 border-dashed border-[var(--crest)]" />
                  预测
                </span>
              </div>
            </div>
            <TrendChart05 />
          </div>

          <div className="flex min-h-0 flex-1 gap-4">
            <div className="c05-card flex-1 px-4 pt-3.5">
              <div className="flex items-baseline justify-between">
                <span className="serif text-[15px] font-semibold">平台销售对比</span>
                <span className="flex items-center gap-3 text-[11px] text-[var(--mute)]">
                  <span className="flex items-center gap-1">
                    <span className="size-2 rounded-[2px] bg-[#cfe0dc]" />
                    上月同期
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="size-2 rounded-[2px] bg-[var(--tide)]" />
                    本月
                  </span>
                </span>
              </div>
              <PlatformBars05 />
            </div>
            <ForecastCard05 />
          </div>
        </main>
        <InsightColumn05 />
      </div>
    </Shell05>
  )
}

const eventColor: Record<EventKind, string> = {
  holiday: '#F2C46D',
  content: '#2FB3A3',
  campaign: '#F2C46D',
  today: '#F2C46D',
  plan: '#F2C46D',
}

function EventMarker({ kind }: { kind: EventKind }) {
  if (kind === 'holiday')
    return <span className="size-0 border-l-[8px] border-t-[8px] border-l-transparent border-t-[var(--sand)]" />
  if (kind === 'today' || kind === 'plan')
    return (
      <span
        className={`size-[9px] rounded-full border-[1.5px] ${kind === 'plan' ? 'border-dashed' : ''}`}
        style={{ borderColor: kind === 'plan' ? '#0E6E6A' : eventColor[kind] }}
      />
    )
  return <span className="size-[8px] rounded-full" style={{ background: eventColor[kind] }} />
}

export function CalendarCell05({ c, size = 38 }: { c: CalendarCell; size?: number }) {
  if (!c.inMonth)
    return (
      <div className="mono rounded-[6px] px-1 pt-[3px] text-[9.5px] text-[#b5c8c4]" style={{ height: size }}>
        {c.day}
      </div>
    )
  const level = c.level ?? 0
  const dark = !c.future && level >= 3
  const value = c.future ? c.forecast : c.sales
  return (
    <div
      className={`relative rounded-[6px] px-1 pt-[3px] ${c.future ? 'border border-dashed border-[#b4d0c9]' : ''} ${
        c.today ? 'outline-2 outline-offset-2 outline-[var(--sand)]' : ''
      }`}
      style={{ height: size, background: c.future ? 'rgba(255,255,255,.55)' : heat05[level] }}
    >
      <span className={`mono block text-[9.5px] leading-none ${dark ? 'text-white' : c.future ? 'text-[var(--faint)]' : ''}`}>
        {c.day}
      </span>
      {c.holiday && (
        <span className="absolute right-0 top-0 size-0 rounded-tr-[6px] border-l-[8px] border-t-[8px] border-l-transparent border-t-[var(--sand)]" />
      )}
      {c.event && c.event.kind !== 'today' && (
        <span className="absolute right-[4px] top-[4px] flex">
          <EventMarker kind={c.event.kind} />
        </span>
      )}
      {value !== undefined && (
        <span
          className={`mono absolute bottom-[4px] right-[4px] text-[8.5px] leading-none ${
            dark ? 'text-white/85' : c.future ? 'text-[var(--faint)]' : 'text-[var(--mute)]'
          }`}
        >
          {fmtK(value)}
        </span>
      )}
    </div>
  )
}

function CalendarColumn() {
  const weeks = calendarWeeks()
  const pad = (d: number) => String(d).padStart(2, '0')
  return (
    <aside className="flex w-[324px] shrink-0 flex-col border-r border-[var(--line)] bg-[var(--foam)]">
      <div className="flex items-baseline justify-between px-5 pb-3 pt-5">
        <h2 className="serif text-[17px] font-semibold">销售日历</h2>
        <span className="flex items-center gap-2 text-[var(--mute)]">
          <Icon name="chevronLeft" size={15} />
          <span className="text-[13px] font-medium text-[var(--ink)]">{month.label}</span>
          <Icon name="chevronRight" size={15} />
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-4 px-5">
        <div>
          <div className="mb-1.5 grid grid-cols-7 gap-[5px]">
            {weekdays.map((w) => (
              <span key={w} className="text-center text-[10.5px] text-[var(--faint)]">
                {w}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-[5px]">
            {weeks.flat().map((c) => (
              <CalendarCell05 key={c.key} c={c} />
            ))}
          </div>
          <div className="mt-3 flex items-center gap-1 text-[10px] text-[var(--faint)]">
            <span className="mr-1">水深 · 日销售额</span>
            {heat05.map((h, i) => (
              <span key={h} className="h-2.5 w-[22px] rounded-[3px]" style={{ background: h }} title={levelLegend[i]} />
            ))}
            <span className="ml-1">≥ 8k</span>
            <span className="ml-auto flex items-center gap-1">
              <span className="h-2.5 w-[14px] rounded-[3px] border border-dashed border-[#b4d0c9]" />
              预测
            </span>
          </div>
        </div>

        <div>
          <Label05 text="营销节点" meta="6" />
          <div className="space-y-[7px]">
            {salesEvents.map((e) => (
              <div key={e.label} className="flex items-center gap-2.5 text-[12.5px]">
                <span className="mono w-[62px] text-[11px] text-[var(--mute)]">
                  10/{pad(e.day)}
                  {e.end ? `–${pad(e.end)}` : ''}
                </span>
                <span className="flex w-3 justify-center">
                  <EventMarker kind={e.kind} />
                </span>
                <span className={e.kind === 'plan' ? 'text-[var(--mute)]' : ''}>{e.label}</span>
                {e.kind === 'plan' && <span className="c05-tag ml-auto !h-[19px] !text-[10.5px]">计划</span>}
                {e.kind === 'today' && <span className="c05-meta ml-auto">预售第 3 天</span>}
              </div>
            ))}
          </div>
        </div>

        <div className="c05-card p-3.5">
          <div className="flex items-baseline justify-between">
            <span className="text-[13px] font-medium">录入销售数据</span>
            <span className="text-[11px] text-[var(--faint)]">已连接 {dataSources.length} 个数据源</span>
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <span className="c05-field">
              {entryDraft.date}
              <Icon name="calendar" size={13} className="text-[var(--faint)]" />
            </span>
            <span className="c05-field">
              {entryDraft.platform}
              <Icon name="chevronDown" size={13} className="text-[var(--faint)]" />
            </span>
            <span className="c05-field">
              <span className="text-[var(--faint)]">销售额</span>
              <span className="mono">¥{entryDraft.sales}</span>
            </span>
            <span className="c05-field">
              <span className="text-[var(--faint)]">订单</span>
              <span className="mono">{entryDraft.orders}</span>
            </span>
          </div>
          <div className="mt-2.5 flex gap-2">
            <span className="flex h-8 flex-1 items-center justify-center rounded-[7px] bg-[var(--tide)] text-[12.5px] font-medium text-white">
              保存记录
            </span>
            <span className="flex h-8 flex-1 items-center justify-center gap-1 rounded-[7px] border border-[var(--line)] bg-white text-[12.5px] text-[var(--mute)]">
              <Icon name="upload" size={13} />
              导入 CSV
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1 text-[10.5px] text-[var(--faint)]">
            {dataSources.map((s) => (
              <span key={s.name}>
                {s.name} · {s.status} {s.time}
              </span>
            ))}
          </div>
        </div>
      </div>
    </aside>
  )
}

export function TrendChart05({ w = 628, h = 232, reveal = 0 }: { w?: number; h?: number; reveal?: number }) {
  const id = useSvgId('t05')
  const box = { x: 36, y: 12, w: w - 36 - 10, h: h - 12 - 26 }
  const sx = (i: number) => box.x + (i / (month.days - 1)) * box.w
  const sy = (v: number) => box.y + box.h - (v / chartMax) * box.h
  const now = dailySales.map((v, i): Pt => [sx(i), sy(v)])
  const prev = lastSales.map((v, i): Pt => [sx(i), sy(v)])
  const fc = forecastSeries.map((v, i): Pt => [sx(i + dailySales.length - 1), sy(v)])
  const today = now[now.length - 1]
  const marks = salesEvents.filter((e) => e.kind === 'content' || e.kind === 'campaign')
  const tip = `10/${month.today} ¥${fmtInt(dailySales[dailySales.length - 1])} · 截至 16:00`
  const tipW = textWidth(tip, 10.5) + 16
  const last = fc[fc.length - 1]
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="block" role="img" aria-label="10 月每日销售额趋势图">
      <defs>
        <linearGradient id={id} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor="#0E6E6A" stopOpacity=".24" />
          <stop offset="1" stopColor="#0E6E6A" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect x={sx(0)} y={box.y} width={sx(6) - sx(0)} height={box.h} fill="#F2C46D" opacity=".1" />
      <text x={(sx(0) + sx(6)) / 2} y={box.y + box.h - 8} textAnchor="middle" className="c05-svg-label" fill="#B08A3E">
        国庆
      </text>
      <rect x={sx(21)} y={box.y} width={sx(30) - sx(21)} height={box.h} fill="#EEF6F4" />
      <text x={(sx(22) + sx(30)) / 2} y={box.y + box.h - 8} textAnchor="middle" className="c05-svg-label" fill="#8AA3A0">
        预测区间 · 合计 ¥{fmtInt(forecastSales.reduce((s, v) => s + v, 0))}
      </text>
      {[0, 4000, 8000, 12000].map((t) => (
        <g key={t}>
          <line x1={box.x} x2={box.x + box.w} y1={sy(t)} y2={sy(t)} stroke="#E2EEEB" />
          <text x={box.x - 8} y={sy(t) + 3.5} textAnchor="end" className="c05-axis">
            {t ? `${t / 1000}k` : '0'}
          </text>
        </g>
      ))}
      {[1, 5, 10, 15, 20, 25, 31].map((d) => (
        <text key={d} x={sx(d - 1)} y={h - 8} textAnchor="middle" className="c05-axis">
          10/{d}
        </text>
      ))}
      {marks.map((m) => {
        const x = sx(m.day - 1)
        const label = `10/${m.day} ${m.label}`
        const lw = textWidth(label, 10.5) + 14
        return (
          <g key={m.day}>
            <line x1={x} x2={x} y1={box.y + 20} y2={box.y + box.h} stroke="#D9A441" strokeDasharray="3 3" />
            <rect x={x - 6} y={box.y} width={lw} height="19" rx="9.5" fill="#FBEFD3" />
            <circle cx={x + 3} cy={box.y + 9.5} r="2.5" fill={m.kind === 'content' ? '#2FB3A3' : '#D9A441'} />
            <text x={x + 10} y={box.y + 13.2} className="c05-svg-label" fill="#6B4B0F">
              {label}
            </text>
          </g>
        )
      })}
      <path d={areaPath(now, box.y + box.h)} fill={`url(#${id})`} />
      <path d={smoothPath(prev)} fill="none" stroke="#9DB8B3" strokeWidth="1.5" strokeDasharray="4 4" />
      <path d={smoothPath(fc)} fill="none" stroke="#2FB3A3" strokeWidth="2" strokeDasharray="5 5" />
      <path d={smoothPath(now)} fill="none" stroke="#0E6E6A" strokeWidth="2.4" strokeLinejoin="round" />
      <circle cx={last[0]} cy={last[1]} r="3.5" fill="#fff" stroke="#2FB3A3" strokeWidth="2" />
      <text x={last[0] - 8} y={last[1] + 3.5} textAnchor="end" className="c05-axis-ink">
        10/31 ¥{fmtK(forecastSales[forecastSales.length - 1])}
      </text>
      <g>
        <rect x={today[0] - tipW / 2} y={today[1] - 34} width={tipW} height="22" rx="6" fill="#062B2F" />
        <text x={today[0]} y={today[1] - 19.5} textAnchor="middle" className="c05-svg-label" fill="#fff">
          {tip}
        </text>
        <circle cx={today[0]} cy={today[1]} r="5" fill="#fff" stroke="#0E6E6A" strokeWidth="2.4" />
      </g>
      {reveal > 0 && (
        <rect
          key={reveal}
          className="c05-wipe"
          x={box.x - 2}
          y={box.y + 22}
          width={box.w + 12}
          height={box.h - 22}
          fill="#fff"
          style={{ transformOrigin: `${box.x + box.w + 10}px 0px` }}
        />
      )}
    </svg>
  )
}

function PlatformBars05() {
  const W = 372
  const H = 182
  const base = 132
  const top = 22
  const max = 45000
  const gw = W / platformSales.length
  const best = platformSales.reduce((a, b) => (b.growth > a.growth ? b : a))
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="mt-1 block" role="img" aria-label="各平台销售额对比">
      {[0, 15000, 30000, 45000].map((t) => (
        <line key={t} x1="0" x2={W} y1={base - (t / max) * (base - top)} y2={base - (t / max) * (base - top)} stroke="#E8F1EF" />
      ))}
      {platformSales.map((p, i) => {
        const cx = gw * i + gw / 2
        const hn = (p.now / max) * (base - top)
        const hl = (p.last / max) * (base - top)
        const hot = p === best
        return (
          <g key={p.name}>
            <rect x={cx - 21} y={base - hl} width="18" height={hl} rx="3" fill="#CFE0DC" />
            <rect x={cx + 3} y={base - hn} width="18" height={hn} rx="3" fill={hot ? '#2FB3A3' : '#0E6E6A'} />
            <text x={cx + 12} y={base - hn - 6} textAnchor="middle" className="c05-axis-ink">
              {(p.now / 10000).toFixed(1)}万
            </text>
            <text x={cx} y={base + 18} textAnchor="middle" className="c05-svg-label" fill="#10201F">
              {p.name}
            </text>
            <text
              x={cx}
              y={base + 34}
              textAnchor="middle"
              className="c05-axis"
              style={{ fill: hot ? '#0E6E6A' : '#8AA3A0', fontWeight: hot ? 700 : 400 }}
            >
              {fmtSigned(p.growth)}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function ForecastCard05() {
  const donePct = (totals.sales / forecast.target) * 100
  const fcPct = Math.min(100, forecast.pct * 100)
  return (
    <div className="c05-card flex w-[244px] shrink-0 flex-col p-4">
      <div className="flex items-baseline justify-between">
        <span className="serif text-[15px] font-semibold">月末预测</span>
        <span className="c05-meta">FORECAST</span>
      </div>
      <div className="serif mt-3 text-[29px] font-bold leading-none">¥{fmtInt(forecast.value)}</div>
      <div className="mt-2 text-[11.5px] text-[var(--mute)]">
        目标 ¥{fmtInt(forecast.target)} · 预计完成 {(forecast.pct * 100).toFixed(1)}%
      </div>
      <div className="relative mt-3.5 h-[8px] overflow-hidden rounded-full bg-[var(--line-2)]">
        <div className="absolute inset-y-0 left-0 bg-[var(--tide)]" style={{ width: `${donePct}%` }} />
        <div
          className="absolute inset-y-0 bg-[repeating-linear-gradient(135deg,#2FB3A3_0_3px,#9fdcd2_3px_6px)]"
          style={{ left: `${donePct}%`, width: `${fcPct - donePct}%` }}
        />
      </div>
      <div className="mt-2 flex justify-between text-[10.5px] text-[var(--mute)]">
        <span>已完成 {donePct.toFixed(0)}%</span>
        <span>预测新增 ¥{fmtInt(forecast.value - totals.sales)}</span>
      </div>
      <div className="mt-auto border-t border-[var(--line-2)] pt-3 text-[11px] leading-[1.65] text-[var(--mute)]">
        按预售加购与近 7 日转化率估算；10/31 20:00 开售当日预计 ¥{fmtInt(forecastSales[forecastSales.length - 1])}。
      </div>
    </div>
  )
}

function InsightColumn05() {
  return (
    <aside className="flex w-[340px] shrink-0 flex-col border-l border-[var(--line)] bg-[var(--foam)]">
      <div className="flex items-baseline justify-between px-5 pb-3 pt-5">
        <h2 className="serif text-[17px] font-semibold">AI 分析</h2>
        <span className="c05-meta">
          {analysis.basis} · {analysis.updatedAt}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-3 px-5 pb-5">
        <p className="serif text-[13.5px] leading-[1.8]">{analysis.summary}</p>
        {analysis.insights.map((it, i) => (
          <div key={it.title} className="c05-card px-3.5 py-3">
            <div className="flex items-center gap-2">
              <span className="mono text-[10.5px] text-[var(--faint)]">0{i + 1}</span>
              <span className="text-[13px] font-medium">{it.title}</span>
              <span className="mono ml-auto text-[12px] font-bold text-[var(--tide)]">{it.metric}</span>
            </div>
            <p className="mt-1 text-[11.5px] leading-[1.65] text-[var(--mute)]">{it.body}</p>
          </div>
        ))}
        <div className="mt-auto rounded-[12px] bg-[var(--abyss)] p-4 text-[#cfe5e2]">
          <div className="flex items-center gap-1.5 text-[11px] text-[var(--sand)]">
            <Icon name="sparkles" size={13} />
            AI 建议
          </div>
          <div className="serif mt-1 text-[15px] font-semibold leading-[1.5] text-white">{analysis.recommendation}</div>
          <ul className="mt-2 space-y-1.5">
            {analysis.actions.map((a) => (
              <li key={a} className="flex gap-2 text-[11.5px] leading-[1.6]">
                <span className="mt-[7px] size-[5px] shrink-0 rounded-full bg-[var(--crest)]" />
                {a}
              </li>
            ))}
          </ul>
          <span className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-[8px] bg-[var(--sand)] text-[12.5px] font-medium text-[#3d2a05]">
            生成「办公室冷泡茶」笔记
            <Icon name="arrowRight" size={14} />
          </span>
        </div>
      </div>
    </aside>
  )
}

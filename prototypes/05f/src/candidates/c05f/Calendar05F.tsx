import { useMemo } from 'react'
import Icon from '../../shared/Icon'
import { fmtInt } from '../../shared/content'
import { heat05 } from '../c05/theme05'
import {
  MONTH_MAX,
  MONTH_MIN,
  TODAY,
  dayAgg,
  eventOn,
  inRange,
  indexByDate,
  monthDays,
  monthKey,
  monthLabel,
  shiftMonth,
  weekdayIdx,
  weekdays05F,
  yuan,
  type DayAgg,
  type Filters05F,
  type SalesState05F,
} from './sales05f'

/** Heat level 1–4 relative to the month's best (filtered) day; 0 is reserved for "no sales". */
const level = (v: number, max: number) => (v > 0 ? Math.max(1, Math.min(4, Math.ceil((v / max) * 4))) : 0)

export function CalendarLegend05F({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center gap-3.5 text-[11px] text-[var(--mute)] ${className}`}>
      <span className="flex items-center gap-1">
        有销售
        {heat05.slice(1).map((c) => (
          <span key={c} className="p02-swatch" style={{ background: c }} />
        ))}
      </span>
      <span className="flex items-center gap-1.5">
        <span className="p02-swatch border-[1.5px] border-[#D49B3A] bg-white" />
        实际为 ¥0
      </span>
      <span className="flex items-center gap-1.5">
        <span className="p02-swatch p02-hatch border border-dashed border-[#a9c4bf]" />
        未录入
      </span>
      <span className="flex items-center gap-1.5">
        <span className="p02-swatch border border-[var(--line-2)]" />
        未来
      </span>
    </div>
  )
}

/**
 * Month calendar over the same filtered records as the KPIs. Days outside the selected
 * date range are dimmed (still clickable); the footer reconciles with the KPI total.
 */
export default function Calendar05F({
  data,
  f,
  month,
  onMonth,
  selected,
  onSelect,
}: {
  data: SalesState05F
  f: Filters05F
  month: string
  onMonth: (m: string) => void
  selected: string | null
  onSelect: (date: string) => void
}) {
  const byDate = useMemo(() => indexByDate(data), [data])
  const dates = monthDays(month)
  const cells = dates.map((d) => dayAgg(d, byDate, data.closed, f))
  const lead = weekdayIdx(dates[0])
  const rows = Math.ceil((lead + dates.length) / 7)
  const max = Math.max(1, ...cells.map((c) => c.amount))
  const count = (s: DayAgg['status']) => cells.filter((c) => c.status === s).length
  const monthTotal = cells.reduce((a, c) => a + c.amount, 0)
  const monthQty = cells.reduce((a, c) => a + c.qty, 0)
  const inSel = cells.filter((c) => inRange(c.date, f))
  const inSelTotal = inSel.reduce((a, c) => a + c.amount, 0)
  const rangeInside = f.from >= dates[0] && f.to <= dates[dates.length - 1]
  const current = monthKey(TODAY)

  return (
    <div className="c05-card flex h-full flex-col px-4 pb-3 pt-3.5">
      <div className="flex items-center gap-2">
        <button
          type="button"
          className="c05-icon-btn border border-[var(--line)] disabled:opacity-35"
          aria-label="上个月"
          disabled={month <= MONTH_MIN}
          onClick={() => onMonth(shiftMonth(month, -1))}
        >
          <Icon name="chevronLeft" size={16} />
        </button>
        <h3 className="serif w-[128px] text-center text-[18px] font-semibold" aria-live="polite">
          {monthLabel(month)}
        </h3>
        <button
          type="button"
          className="c05-icon-btn border border-[var(--line)] disabled:opacity-35"
          aria-label="下个月"
          disabled={month >= MONTH_MAX}
          onClick={() => onMonth(shiftMonth(month, 1))}
        >
          <Icon name="chevronRight" size={16} />
        </button>
        {month !== current && (
          <button type="button" className="c05-ghost h-7 text-[12px]" onClick={() => onMonth(current)}>
            回到本月
          </button>
        )}
        <span className="c05-meta ml-2">点选日期查看当日明细</span>
        <CalendarLegend05F className="ml-auto" />
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1.5 pb-1.5">
        {weekdays05F.map((w, i) => (
          <span key={w} className={`px-2 text-[11px] ${i >= 5 ? 'text-[#9a7425]' : 'text-[var(--faint)]'}`}>
            周{w}
          </span>
        ))}
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-7 gap-1.5" style={{ gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}>
        {Array.from({ length: lead }, (_, i) => (
          <span key={`lead${i}`} />
        ))}
        {cells.map((c) => {
          const lv = level(c.amount, max)
          const dark = c.status === 'recorded' && lv >= 3
          const ev = eventOn(c.date)
          const evStart = ev && ev.date === c.date
          const sel = selected === c.date
          const out = c.status !== 'future' && !inRange(c.date, f)
          const day = +c.date.slice(8, 10)
          const desc =
            c.status === 'recorded'
              ? `${yuan(c.amount)}，${c.qty} 件`
              : c.status === 'zero'
                ? `已录入，销售额为 0${c.note ? `（${c.note}）` : ''}`
                : c.status === 'missing'
                  ? '未录入'
                  : '未来日期'
          return (
            <button
              type="button"
              key={c.date}
              className="p02-cell"
              data-status={c.status}
              data-out={out}
              data-selected={sel}
              disabled={c.status === 'future'}
              aria-pressed={sel}
              aria-label={`${+c.date.slice(5, 7)} 月 ${day} 日，${desc}${out ? '，不在所选日期范围' : ''}`}
              title={c.note}
              onClick={() => onSelect(c.date)}
              style={c.status === 'recorded' ? { background: heat05[lv], color: dark ? '#fff' : 'var(--ink)' } : undefined}
            >
              {ev && ev.kind === 'holiday' && <span className="absolute inset-x-2 top-0 h-[3px] rounded-b bg-[#F2C46D]" aria-hidden="true" />}
              <span className="flex items-center gap-1.5">
                <span className={`mono text-[12.5px] font-semibold ${c.status === 'future' ? 'text-[var(--faint)]' : ''}`}>{day}</span>
                {c.date === TODAY && (
                  <span className={`rounded-[4px] px-1 text-[10px] leading-[15px] ${dark ? 'bg-white/20 text-white' : 'bg-[var(--abyss)] text-white'}`}>今天</span>
                )}
                {ev && (evStart || ev.kind !== 'holiday') && (
                  <span
                    className={`ml-auto truncate text-[10px] ${dark ? 'text-[#FBE7BC]' : ev.kind === 'plan' ? 'text-[var(--faint)]' : 'text-[#9a7425]'}`}
                  >
                    {ev.kind === 'plan' ? '排期·' : ''}
                    {ev.label}
                  </span>
                )}
              </span>
              {c.status === 'recorded' && (
                <span className="flex items-baseline justify-between gap-1">
                  <span className="mono text-[13px] font-semibold">{yuan(c.amount)}</span>
                  <span className={`mono text-[10.5px] ${dark ? 'text-white/75' : 'text-[var(--mute)]'}`}>{c.qty} 件</span>
                </span>
              )}
              {c.status === 'zero' && (
                <span className="flex items-baseline justify-between gap-1">
                  <span className="mono text-[13px] font-semibold text-[#9a7425]">¥0</span>
                  <span className="truncate text-[10.5px] text-[#9a7425]">{c.entered ? '筛选后为 0' : '实际为 0'}</span>
                </span>
              )}
              {c.status === 'missing' && <span className="text-[11px] text-[var(--faint)]">未录入 · 点击补录</span>}
            </button>
          )
        })}
      </div>

      <div className="mt-2.5 flex items-center gap-4 border-t border-[var(--line-2)] pt-2.5 text-[12px] text-[var(--mute)]">
        <span>
          {monthLabel(month)}（当前筛选）：有销售 <b className="mono text-[var(--ink)]">{count('recorded')}</b> 天 · 实际为 ¥0{' '}
          <b className="mono text-[#9a7425]">{count('zero')}</b> 天 · 未录入 <b className="mono text-[var(--ink)]">{count('missing')}</b> 天 · 未来{' '}
          <b className="mono text-[var(--ink)]">{count('future')}</b> 天
        </span>
        <span className="ml-auto">
          本月合计 <b className="mono text-[var(--ink)]">{yuan(monthTotal)}</b> · {fmtInt(monthQty)} 件
        </span>
        {inSel.length > 0 && (
          <span className="rounded-[6px] bg-[var(--foam)] px-2 py-1">
            {rangeInside ? '所选日期范围合计' : '所选范围在本月的部分'} <b className="mono text-[var(--tide)]">{yuan(inSelTotal)}</b>
            {rangeInside && <span className="text-[var(--faint)]"> · 与指标卡一致</span>}
          </span>
        )}
      </div>
    </div>
  )
}

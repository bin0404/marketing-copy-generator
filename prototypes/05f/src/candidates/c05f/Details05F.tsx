import Icon from '../../shared/Icon'
import { fmtInt } from '../../shared/content'
import {
  aovOf,
  catById,
  categories05F,
  cnDate,
  dayAgg,
  eventOn,
  inRange,
  indexByDate,
  matchesScope,
  md,
  productById,
  scopeLabel,
  sourceLabel,
  totalsOf,
  weekdayCN,
  yuan,
  type Filters05F,
  type SaleRecord,
  type SalesState05F,
  type Summary05F,
} from './sales05f'

type Props = {
  s: Summary05F
  data: SalesState05F
  f: Filters05F
  selected: string | null
  onBack: () => void
  onSelect: (date: string) => void
  onEdit: (r: SaleRecord) => void
  onAdd: (date?: string) => void
  onMarkZero: (date: string) => void
}

/** Right-hand sales detail: the filtered range list, or one selected day. */
export default function Details05F(props: Props) {
  return (
    <aside className="c05-card flex w-[372px] shrink-0 flex-col overflow-hidden" aria-label="销售明细">
      {props.selected ? <DayDetail05F {...props} date={props.selected} /> : <RangeDetail05F {...props} />}
    </aside>
  )
}

function Head05F({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2">
      {children}
      <div className="ml-auto">{action}</div>
    </div>
  )
}

function Stat05F({ label, value, tone }: { label: string; value: string; tone?: string }) {
  return (
    <div className="min-w-0">
      <div className="text-[10.5px] text-[var(--faint)]">{label}</div>
      <div className="mono truncate text-[14px] font-semibold" style={tone ? { color: tone } : undefined}>
        {value}
      </div>
    </div>
  )
}

function SourceTag05F({ r }: { r: SaleRecord }) {
  if (r.source === 'mock') return null
  return (
    <span className={`shrink-0 rounded-[4px] px-1 text-[10px] leading-[15px] ${r.source === 'manual' ? 'bg-[rgba(47,179,163,.14)] text-[var(--tide)]' : 'bg-[#fbf1d8] text-[#7a5410]'}`}>
      {sourceLabel[r.source]}
    </span>
  )
}

function Rows05F({ records, onEdit, onSelect, showDate }: { records: SaleRecord[]; onEdit: (r: SaleRecord) => void; onSelect?: (d: string) => void; showDate: boolean }) {
  return (
    <ul>
      {records.map((r) => {
        const p = productById[r.productId]
        return (
          <li key={r.id} className="p02-row group grid grid-cols-[50px_minmax(0,1fr)_40px_74px_26px] items-center gap-2 border-b border-[var(--line-2)] px-4 py-[7px]">
            {showDate ? (
              <button type="button" onClick={() => onSelect?.(r.date)} className="text-left" aria-label={`查看 ${md(r.date)} 当日明细`}>
                <span className="mono block text-[11.5px] text-[var(--ink)]">{md(r.date)}</span>
                <span className="block text-[10px] text-[var(--faint)]">{weekdayCN(r.date)}</span>
              </button>
            ) : (
              <span className="p02-swatch justify-self-center" style={{ background: catById[p.cat].color }} />
            )}
            <span className="min-w-0">
              <span className="flex items-center gap-1">
                <span className="truncate text-[12.5px]">{p.short}</span>
                <SourceTag05F r={r} />
              </span>
              <span className="block truncate text-[10.5px] text-[var(--faint)]">
                {catById[p.cat].name} · {fmtInt(r.orders)} 单
              </span>
            </span>
            <span className="mono text-right text-[11.5px] text-[var(--mute)]">{fmtInt(r.qty)}</span>
            <span className="mono text-right text-[12px] font-semibold">{yuan(r.amount)}</span>
            <button
              type="button"
              className="flex size-[26px] items-center justify-center rounded-[6px] text-[var(--faint)] hover:bg-white hover:text-[var(--tide)]"
              aria-label={`编辑 ${md(r.date)} ${p.short}`}
              onClick={() => onEdit(r)}
            >
              <Icon name="pen" size={13.5} />
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function ColHead05F({ first }: { first: string }) {
  return (
    <div className="grid grid-cols-[50px_minmax(0,1fr)_40px_74px_26px] gap-2 border-b border-[var(--line)] bg-[var(--paper)] px-4 py-1.5 text-[10.5px] text-[var(--faint)]">
      <span>{first}</span>
      <span>商品</span>
      <span className="text-right">销量</span>
      <span className="text-right">金额</span>
      <span />
    </div>
  )
}

function RangeDetail05F({ s, f, onEdit, onAdd, onSelect }: Props) {
  return (
    <>
      <div className="border-b border-[var(--line-2)] px-4 pb-3 pt-3.5">
        <Head05F
          action={
            <button type="button" className="c05-outline h-7 px-2.5 text-[12px]" onClick={() => onAdd()}>
              <Icon name="plus" size={14} />
              新增记录
            </button>
          }
        >
          <h2 className="serif text-[16px] font-semibold">销售明细</h2>
          <span className="c05-meta">DETAILS</span>
        </Head05F>
        <p className="mono mt-1 truncate text-[11px] text-[var(--mute)]">{scopeLabel(f)}</p>
        <div className="mt-2.5 grid grid-cols-3 gap-3 rounded-[8px] bg-[var(--foam)] px-3 py-2">
          <Stat05F label="销售额" value={yuan(s.totals.amount)} tone="var(--tide)" />
          <Stat05F label="销量" value={`${fmtInt(s.totals.qty)} 件`} />
          <Stat05F label="订单量" value={`${fmtInt(s.totals.orders)} 单`} />
        </div>
      </div>
      <ColHead05F first="日期" />
      <div className="p02-scroll min-h-0 flex-1 overflow-y-auto">
        {s.records.length ? (
          <Rows05F records={s.records} onEdit={onEdit} onSelect={onSelect} showDate />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-8 text-center text-[12.5px] text-[var(--mute)]">
            <Icon name="filter" size={20} className="text-[var(--faint)]" />
            当前筛选下没有销售记录
          </div>
        )}
      </div>
      <div className="flex items-center gap-1.5 border-t border-[var(--line)] bg-[var(--paper)] px-4 py-2.5 text-[11.5px] text-[var(--mute)]">
        <Icon name="check" size={13} className="text-[var(--crest)]" />
        共 <b className="mono text-[var(--ink)]">{s.records.length}</b> 条 · 合计 <b className="mono text-[var(--ink)]">{yuan(s.totals.amount)}</b>
        <span className="ml-auto text-[var(--faint)]">与指标卡同一数据源</span>
      </div>
    </>
  )
}

function DayDetail05F({ data, f, date, onBack, onEdit, onAdd, onMarkZero }: Props & { date: string }) {
  const d = dayAgg(date, indexByDate(data), data.closed, f)
  const all = data.records.filter((r) => r.date === date)
  const recs = all.filter((r) => matchesScope(r, f)).sort((a, b) => b.amount - a.amount)
  const hidden = all.length - recs.length
  const t = totalsOf(recs)
  const ev = eventOn(date)
  const out = !inRange(date, f)
  const badge =
    d.status === 'recorded'
      ? { text: '已录入', cls: 'bg-[rgba(47,179,163,.14)] text-[var(--tide)]' }
      : d.status === 'zero'
        ? { text: '实际为 ¥0', cls: 'bg-[#fbf1d8] text-[#7a5410]' }
        : { text: '未录入', cls: 'p02-hatch border border-dashed border-[#a9c4bf] text-[var(--mute)]' }

  return (
    <>
      <div className="border-b border-[var(--line-2)] px-4 pb-3 pt-3">
        <Head05F
          action={
            <span className="c05-meta">
              {date.slice(0, 4)} · {weekdayCN(date)}
            </span>
          }
        >
          <button type="button" className="c05-ghost -ml-2 h-7 px-2 text-[12px]" onClick={onBack}>
            <Icon name="chevronLeft" size={14} />
            全部明细
          </button>
        </Head05F>
        <div className="mt-1.5 flex items-center gap-2">
          <h2 className="serif text-[18px] font-semibold">{cnDate(date)}</h2>
          <span className={`rounded-[5px] px-1.5 text-[11px] leading-[20px] ${badge.cls}`}>{badge.text}</span>
          {ev && <span className="truncate rounded-[5px] bg-[#fbf1d8] px-1.5 text-[11px] leading-[20px] text-[#7a5410]">{ev.label}</span>}
        </div>
        {out && <p className="mt-1.5 text-[11px] text-[var(--faint)]">该日期不在所选日期范围内，未计入指标卡。</p>}

        {d.status === 'missing' ? (
          <div className="p02-hatch mt-3 rounded-[8px] border border-dashed border-[#a9c4bf] px-3 py-2.5 text-[12px] leading-relaxed text-[var(--mute)]">
            这一天还没有录入任何销售数据。<b className="font-medium text-[var(--ink)]">未录入 ≠ 销售额为 0</b>
            ：图表中显示为缺口，不计入日均与 AI 分析。
          </div>
        ) : d.status === 'zero' ? (
          <div className="mt-3 rounded-[8px] border-[1.5px] border-[#D49B3A] bg-white px-3 py-2.5 text-[12px] leading-relaxed text-[var(--mute)]">
            已录入：当日{f.cat !== 'all' || f.product !== 'all' || f.minAmount ? '在当前筛选下' : ''}销售额为{' '}
            <b className="mono text-[#9a7425]">¥0</b>，计入统计。
            {d.note && <span className="mt-0.5 block text-[11.5px] text-[#7a5410]">说明：{d.note}</span>}
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-4 gap-2 rounded-[8px] bg-[var(--foam)] px-3 py-2">
            <Stat05F label="销售额" value={yuan(t.amount)} tone="var(--tide)" />
            <Stat05F label="销量" value={`${fmtInt(t.qty)}`} />
            <Stat05F label="订单" value={`${fmtInt(t.orders)}`} />
            <Stat05F label="客单价" value={yuan(aovOf(t))} />
          </div>
        )}

        {t.amount > 0 && (
          <div className="mt-2.5">
            <div className="flex h-[8px] overflow-hidden rounded-full bg-[var(--line-2)]">
              {categories05F.map((c) => {
                const v = recs.filter((r) => productById[r.productId].cat === c.id).reduce((a, r) => a + r.amount, 0)
                return v ? <span key={c.id} style={{ width: `${(v / t.amount) * 100}%`, background: c.color }} title={`${c.name} ${yuan(v)}`} /> : null
              })}
            </div>
            <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[10.5px] text-[var(--mute)]">
              {categories05F.map((c) => {
                const v = recs.filter((r) => productById[r.productId].cat === c.id).reduce((a, r) => a + r.amount, 0)
                return v ? (
                  <span key={c.id} className="flex items-center gap-1">
                    <span className="size-[7px] rounded-full" style={{ background: c.color }} />
                    {c.name} {Math.round((v / t.amount) * 100)}%
                  </span>
                ) : null
              })}
            </div>
          </div>
        )}
      </div>

      {recs.length > 0 && <ColHead05F first="品类" />}
      <div className="p02-scroll min-h-0 flex-1 overflow-y-auto">
        {recs.length > 0 && <Rows05F records={recs} onEdit={onEdit} showDate={false} />}
        {hidden > 0 && (
          <p className="px-4 py-2.5 text-[11.5px] text-[var(--faint)]">另有 {hidden} 条当日记录不在当前品类 / 商品 / 金额筛选内。</p>
        )}
      </div>

      <div className="flex gap-2 border-t border-[var(--line)] bg-[var(--paper)] px-4 py-3">
        <button type="button" className="p02-btn flex-1" onClick={() => onAdd(date)}>
          <Icon name="plus" size={15} />
          {d.status === 'missing' ? '补录当天数据' : '新增当天记录'}
        </button>
        {d.status === 'missing' && (
          <button type="button" className="c05-outline" onClick={() => onMarkZero(date)} title="确认当天确实没有销售">
            标记为 ¥0
          </button>
        )}
      </div>
    </>
  )
}

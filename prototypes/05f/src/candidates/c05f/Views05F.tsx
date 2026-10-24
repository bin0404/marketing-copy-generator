import { useState, type ReactNode } from 'react'
import Icon from '../../shared/Icon'
import { fmtInt } from '../../shared/content'
import { heat05 } from '../c05/theme05'
import { CompareBars05F, Donut05F, TrendChart05F, WeekBars05F, metricMeta05F, type Metric05F } from './charts05f'
import {
  TODAY,
  catById,
  eventKindLabel,
  events05F,
  md,
  pct,
  productById,
  weekdayAverages,
  yuan,
  type CatId,
  type DayAgg,
  type Filters05F,
  type Summary05F,
} from './sales05f'

type ViewProps = {
  s: Summary05F
  f: Filters05F
  onPatch: (p: Partial<Filters05F>) => void
  selected: string | null
  onSelect: (date: string) => void
  animKey: string
}

export function CardHead05F({ title, meta, children }: { title: string; meta?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex h-[28px] shrink-0 items-center gap-2.5">
      <h3 className="text-[13.5px] font-semibold">{title}</h3>
      {meta && <span className="c05-meta">{meta}</span>}
      {children && <div className="ml-auto flex items-center gap-2">{children}</div>}
    </div>
  )
}

export function TrendLegend05F({ prev, type }: { prev: boolean; type: 'line' | 'bar' }) {
  return (
    <div className="flex items-center gap-3 text-[11px] text-[var(--mute)]">
      <span className="flex items-center gap-1.5">
        {type === 'line' ? <span className="h-[2px] w-3.5 rounded bg-[var(--tide)]" /> : <span className="p02-swatch bg-[var(--tide)]" />}
        本期
      </span>
      {prev && (
        <span className="flex items-center gap-1.5">
          <span className="w-3.5 border-t-[1.5px] border-dashed border-[#8AA3A0]" />
          上一周期
        </span>
      )}
      <span className="flex items-center gap-1.5">
        <span className="size-[9px] rounded-full border-[1.6px] border-[#D49B3A] bg-white" />
        实际为 ¥0
      </span>
      <span className="flex items-center gap-1.5">
        <span className="p02-swatch p02-hatch" />
        未录入
      </span>
    </div>
  )
}

const cellStyle = (d: DayAgg, max: number) => {
  if (d.status === 'recorded') return { background: heat05[Math.max(1, Math.min(4, Math.ceil((d.amount / max) * 4)))] }
  if (d.status === 'zero') return { background: '#fff', boxShadow: 'inset 0 0 0 1.5px #D49B3A' }
  if (d.status === 'missing') return undefined
  return { background: 'transparent', boxShadow: 'inset 0 0 0 1px var(--line-2)' }
}

/* ---------------- 销售概览 ---------------- */

export function Overview05F({ s, f, onPatch, selected, onSelect, animKey }: ViewProps) {
  const totalCat = s.byCategory.reduce((a, g) => a + g.amount, 0)
  const max = Math.max(1, ...s.days.map((d) => d.amount))
  const nodes = events05F.filter((e) => (e.end ? e.end >= f.from && e.date <= f.to : e.date >= f.from && e.date <= f.to) || (e.kind === 'plan' && e.date > TODAY))
  const dayOf = (date: string) => s.days.find((d) => d.date === date)
  return (
    <div className="grid h-full grid-cols-[minmax(0,1fr)_330px] grid-rows-[262px_minmax(0,1fr)] gap-3">
      <section className="c05-card flex flex-col px-4 pb-3 pt-3" aria-label="每日销售额">
        <CardHead05F title="每日销售额" meta="点击图表查看当日明细">
          <TrendLegend05F prev={false} type="line" />
        </CardHead05F>
        <div className="mt-1.5">
          <TrendChart05F days={s.days} metric="amount" type="line" width={566} height={206} selected={selected} onSelect={onSelect} animKey={animKey} />
        </div>
      </section>

      <section className="c05-card flex flex-col px-4 pb-3 pt-3" aria-label="品类构成">
        <CardHead05F title="品类构成" meta={f.cat === 'all' ? '点击品类筛选' : '再次点击取消'} />
        <div className="mt-2 flex flex-1 items-center gap-3">
          <div className="relative shrink-0">
            <Donut05F groups={s.byCategory} size={100} stroke={13} />
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="serif text-[15.5px] font-bold leading-none">{totalCat >= 10000 ? `${(totalCat / 10000).toFixed(2)}万` : yuan(totalCat)}</span>
              <span className="mt-1 text-[10.5px] text-[var(--faint)]">销售额</span>
            </div>
          </div>
          <ul className="flex min-w-0 flex-1 flex-col gap-0.5">
            {s.byCategory.map((g) => (
              <li key={g.id}>
                <button
                  type="button"
                  data-on={f.cat === g.id}
                  aria-pressed={f.cat === g.id}
                  onClick={() => onPatch({ cat: f.cat === g.id ? 'all' : (g.id as CatId), product: 'all' })}
                  className="p02-row flex w-full items-center gap-1.5 rounded-[6px] px-1.5 py-[5px] text-left"
                >
                  <span className="p02-swatch shrink-0" style={{ background: g.color }} />
                  <span className="min-w-0 flex-1 truncate text-[12.5px]" title={g.name}>{g.name}</span>
                  <span className="mono shrink-0 text-[11px] text-[var(--mute)]">{pct(g.share)}</span>
                  <span className="mono min-w-[50px] shrink-0 text-right text-[11.5px] font-semibold">{yuan(g.amount)}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="c05-card flex min-h-0 flex-col px-4 pb-2 pt-3" aria-label="商品排行">
        <CardHead05F title="商品排行" meta={s.prev ? `销售额 · 较上一周期 ${md(s.prev.from)}–${md(s.prev.to)}` : '销售额 · 占比（无完整上一周期）'}>
          <span className="text-[11px] text-[var(--faint)]">点击商品筛选</span>
        </CardHead05F>
        <div className="p02-scroll -mx-2 mt-1 min-h-0 flex-1 overflow-y-auto">
          <CompareBars05F
            dense
            showPrev={!!s.prev}
            activeId={f.product}
            onPick={(id) => onPatch({ product: f.product === id ? 'all' : id })}
            rows={s.byProduct.map((g) => ({ ...g, sub: `${catById[productById[g.id].cat].name} · ${fmtInt(g.qty)} 件 · ${fmtInt(g.orders)} 单` }))}
          />
        </div>
      </section>

      <section className="c05-card flex min-h-0 flex-col px-4 pb-3 pt-3" aria-label="日期覆盖与营销节点">
        <CardHead05F title="日期覆盖" meta={`${md(f.from)}–${md(f.to)}`} />
        <div className="mt-1.5 flex h-[22px] gap-[2px]">
          {s.days.map((d) => (
            <button
              type="button"
              key={d.date}
              disabled={d.status === 'future'}
              onClick={() => onSelect(d.date)}
              aria-label={`${md(d.date)} ${d.status === 'recorded' ? yuan(d.amount) : d.status === 'zero' ? '¥0' : d.status === 'missing' ? '未录入' : '未来'}`}
              className={`min-w-0 flex-1 rounded-[3px] ${d.status === 'missing' ? 'p02-hatch' : ''} ${selected === d.date ? 'outline-2 outline-offset-1 outline-[var(--abyss)]' : ''}`}
              style={cellStyle(d, max)}
            />
          ))}
        </div>
        <div className="mt-1.5 flex gap-3 text-[11px] text-[var(--mute)]">
          <span>
            有销售 <b className="mono text-[var(--ink)]">{s.coverage.recorded}</b>
          </span>
          <span>
            实际为 ¥0 <b className="mono text-[#9a7425]">{s.coverage.zero}</b>
          </span>
          <span>
            未录入 <b className="mono text-[var(--ink)]">{s.coverage.missing}</b>
          </span>
          <span className="ml-auto text-[var(--faint)]">共 {s.coverage.days} 天</span>
        </div>
        <div className="mt-3 border-t border-[var(--line-2)] pt-2.5">
          <div className="mb-1 text-[12.5px] font-semibold">营销节点</div>
          <ul className="p02-scroll flex max-h-[120px] flex-col overflow-y-auto">
            {nodes.map((e) => {
              const d = dayOf(e.date)
              const plan = e.kind === 'plan'
              return (
                <li key={e.label}>
                  <button
                    type="button"
                    disabled={plan}
                    onClick={() => onSelect(e.date)}
                    className="p02-row flex w-full items-center gap-2 rounded-[6px] px-1.5 py-[5px] text-left disabled:cursor-default"
                  >
                    <span className="mono w-[74px] shrink-0 text-[11px] text-[var(--mute)]">
                      {md(e.date)}
                      {e.end ? `–${md(e.end)}` : ''}
                    </span>
                    <span className={`shrink-0 rounded-[4px] px-1.5 text-[10.5px] leading-[17px] ${plan ? 'border border-dashed border-[#a9cbc4] text-[var(--faint)]' : 'bg-[#fbf1d8] text-[#7a5410]'}`}>
                      {eventKindLabel[e.kind]}
                    </span>
                    <span className="flex-1 truncate text-[12px]">{e.label}</span>
                    <span className="mono text-[11px] text-[var(--mute)]">
                      {plan ? '待执行' : d && d.status === 'recorded' ? yuan(d.amount) : d?.status === 'zero' ? '¥0' : d ? '未录入' : '范围外'}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </section>
    </div>
  )
}

/* ---------------- 趋势与对比 ---------------- */

export function Trend05F({ s, f, onPatch, selected, onSelect, animKey }: ViewProps) {
  const [metric, setMetric] = useState<Metric05F>('amount')
  const [type, setType] = useState<'line' | 'bar'>('line')
  const [by, setBy] = useState<'product' | 'category'>('product')
  const rows =
    by === 'product'
      ? s.byProduct.map((g) => ({ ...g, sub: `${catById[productById[g.id].cat].name} · ${fmtInt(g.qty)} 件` }))
      : s.byCategory.map((g) => ({ ...g, sub: `${fmtInt(g.qty)} 件 · ${fmtInt(g.orders)} 单` }))
  return (
    <div className="flex h-full flex-col gap-3">
      <section className="c05-card flex h-[300px] shrink-0 flex-col px-4 pb-2.5 pt-3" aria-label="销售趋势">
        <CardHead05F title="销售趋势">
          <div className="p02-seg" role="group" aria-label="指标">
            {(Object.keys(metricMeta05F) as Metric05F[]).map((m) => (
              <button key={m} type="button" className="p02-seg-btn" data-on={metric === m} aria-pressed={metric === m} onClick={() => setMetric(m)}>
                {metricMeta05F[m].label}
              </button>
            ))}
          </div>
          <div className="p02-seg" role="group" aria-label="图表类型">
            <button type="button" className="p02-seg-btn" data-on={type === 'line'} aria-pressed={type === 'line'} onClick={() => setType('line')}>
              <Icon name="lineChart" size={14} />
              折线
            </button>
            <button type="button" className="p02-seg-btn" data-on={type === 'bar'} aria-pressed={type === 'bar'} onClick={() => setType('bar')}>
              <Icon name="barChart" size={14} />
              柱状
            </button>
          </div>
          <span className="mx-1 h-5 w-px bg-[var(--line)]" />
          <TrendLegend05F prev={!!s.prev} type={type} />
        </CardHead05F>
        <div className="mt-1.5">
          <TrendChart05F
            days={s.days}
            prevDays={s.prev?.days}
            metric={metric}
            type={type}
            width={910}
            height={234}
            selected={selected}
            onSelect={onSelect}
            animKey={`${animKey}${metric}${type}`}
          />
        </div>
      </section>

      <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_316px] gap-3">
        <section className="c05-card flex min-h-0 flex-col px-4 pb-2 pt-3" aria-label="销售额对比">
          <CardHead05F title="销售额对比" meta={s.prev ? `本期 vs 上一周期 ${md(s.prev.from)}–${md(s.prev.to)}` : '无完整上一周期，右列为占比'}>
            {s.prev && (
              <span className="flex items-center gap-3 text-[11px] text-[var(--mute)]">
                <span className="flex items-center gap-1.5">
                  <span className="h-[8px] w-3.5 rounded-[2px] bg-[var(--tide)]" />
                  本期
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-[3px] w-3.5 rounded bg-[#B8CCC8]" />
                  上一周期
                </span>
              </span>
            )}
            <div className="p02-seg" role="group" aria-label="对比维度">
              <button type="button" className="p02-seg-btn" data-on={by === 'product'} aria-pressed={by === 'product'} onClick={() => setBy('product')}>
                按商品
              </button>
              <button type="button" className="p02-seg-btn" data-on={by === 'category'} aria-pressed={by === 'category'} onClick={() => setBy('category')}>
                按品类
              </button>
            </div>
          </CardHead05F>
          <div className="p02-scroll -mx-2 mt-1 min-h-0 flex-1 overflow-y-auto" key={`${by}${animKey}`}>
            <CompareBars05F
              dense
              showPrev={!!s.prev}
              activeId={by === 'product' ? f.product : f.cat}
              onPick={(id) =>
                by === 'product' ? onPatch({ product: f.product === id ? 'all' : id }) : onPatch({ cat: f.cat === id ? 'all' : (id as CatId), product: 'all' })
              }
              rows={rows}
            />
          </div>
        </section>
        <section className="c05-card flex min-h-0 flex-col px-4 pb-2 pt-3" aria-label="周内日均">
          <CardHead05F title="周内日均" meta="仅统计已录入日" />
          <div className="mt-1 flex-1" key={animKey}>
            <WeekBars05F data={weekdayAverages(s.days)} width={282} height={176} />
          </div>
        </section>
      </div>
    </div>
  )
}

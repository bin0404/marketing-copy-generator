import { serviceMode05F } from '../../shared/service05f'
import { useStorageNotices } from '../../shared/useStorageNotices'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import Icon, { type IconName } from '../../shared/Icon'
import { fmtInt, fmtSigned } from '../../shared/content'
import Calendar05F, { CalendarLegend05F } from './Calendar05F'
import { Spark05F } from './charts05f'
import Details05F from './Details05F'
import { RecordDialog05F, UploadDialog05F } from './Dialogs05F'
import { Marketing05F, UseBriefDialog05F, briefFrom05F, useAnalysis05F } from './Marketing05F'
import Shell05F from './Shell05F'
import { Overview05F, Trend05F } from './Views05F'
import { salesActions05F, useSalesStore05F } from './salesStore05f'
import {
  DATASET,
  analysisKey05F,
  ENTRY_MIN,
  TODAY,
  amountSteps05F,
  aovOf,
  categories05F,
  defaultFilters05F,
  md,
  monthKey,
  presets05F,
  productById,
  products05F,
  summarize,
  yuan,
  type CatId,
  type DayAgg,
  type Filters05F,
  type SaleRecord,
} from './sales05f'
import './analytics05f.css'

type Tab = 'overview' | 'calendar' | 'trend' | 'marketing'
const tabs: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'overview', label: '销售概览', icon: 'grid' },
  { id: 'calendar', label: '销售日历', icon: 'calendar' },
  { id: 'trend', label: '趋势与对比', icon: 'lineChart' },
  { id: 'marketing', label: '营销方案', icon: 'sparkles' },
]

type Dialog = { kind: 'record'; record: SaleRecord | null; date?: string } | { kind: 'upload' } | { kind: 'use' } | null

/**
 * P02 营销分析 inside the 05F shell. Every number on the page — KPI cards, charts,
 * calendar, detail list and AI suggestions — is derived from one `summarize(data, f)`.
 */
export default function Analytics05F() {
  const store = useSalesStore05F()
  const data = useMemo(() => ({ records: store.records, closed: store.closed }), [store.records, store.closed])
  const [f, setF] = useState<Filters05F>(defaultFilters05F)
  const [tab, setTab] = useState<Tab>('overview')
  const [selected, setSelected] = useState<string | null>(null)
  const [month, setMonth] = useState(monthKey(TODAY))
  const [dialog, setDialog] = useState<Dialog>(null)
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null)
  const s = useMemo(() => summarize(data, f), [data, f])
  const ai = useAnalysis05F()

  const dataKey = analysisKey05F(data, f)
  const animKey = `${f.from}${f.to}${f.cat}${f.product}${f.minAmount}`
  const isDefault = JSON.stringify(f) === JSON.stringify(defaultFilters05F)

  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 3800)
    return () => window.clearTimeout(t)
  }, [toast])

  const notify = (text: string) => setToast({ id: Date.now(), text })
  useStorageNotices(notify)
  const patch = (p: Partial<Filters05F>) =>
    setF((cur) => {
      const next = { ...cur, ...p }
      if (next.product !== 'all' && next.cat !== 'all' && productById[next.product].cat !== next.cat) next.product = 'all'
      return next
    })
  const select = (date: string) => {
    setSelected((cur) => (cur === date ? null : date))
    setMonth(monthKey(date))
  }
  const focusDates = (dates: string[]) => {
    if (!dates.length) return
    setSelected(dates[0])
    setMonth(monthKey(dates[0]))
  }
  const outOfRange = (dates: string[]) => (dates.some((d) => d < f.from || d > f.to) ? '；部分日期不在当前日期范围内，未计入指标卡' : '')

  return (
    <Shell05F
      active="analytics"
      crumbs={['营销分析', '山野茶事旗舰店', '销售数据']}
      status={
        <span className="c05-status">
          <Icon name="lock" size={12} />
          {serviceMode05F ? '账户销售数据 · 未连接店铺平台' : '本地演示 · 未连接店铺、数据库与 API'}
        </span>
      }
    >
      <div className="p02-root relative flex h-full flex-col px-[22px] pb-4 pt-[15px]">
        {/* title row */}
        <div className="flex h-[40px] shrink-0 items-center gap-4">
          <div className="flex items-baseline gap-2.5">
            <h1 className="serif text-[25px] font-bold leading-none tracking-[0.01em]">营销分析</h1>
            <span className="c05-meta">02 / ANALYTICS</span>
          </div>
          <span className="p02-dataset ml-1">
            <Icon name="database" size={14} className="text-[var(--tide)]" />
            <span className="font-medium text-[var(--ink)]">{DATASET.name}</span>
            <span className="text-[var(--faint)]">更新于 {DATASET.updated}</span>
          </span>
          <span className="p02-mock">
            <Icon name="info" size={12} />
            模拟数据
          </span>
          <div className="ml-auto flex items-center gap-2">
            <button type="button" className="c05-outline" onClick={() => setDialog({ kind: 'upload' })}>
              <Icon name="upload" size={15} />
              上传 CSV / Excel
            </button>
            <button type="button" className="p02-btn" onClick={() => setDialog({ kind: 'record', record: null, date: selected ?? undefined })}>
              <Icon name="plus" size={15} />
              录入数据
            </button>
          </div>
        </div>

        {/* filters */}
        <div className="mt-3 flex h-[30px] shrink-0 items-center gap-2.5" aria-label="筛选">
          <div className="p02-seg" role="group" aria-label="日期范围">
            {presets05F.map((p) => (
              <button
                key={p.id}
                type="button"
                className="p02-seg-btn"
                data-on={f.preset === p.id}
                aria-pressed={f.preset === p.id}
                onClick={() => {
                  patch({ preset: p.id, from: p.from, to: p.to })
                  setMonth(monthKey(p.to))
                }}
              >
                {p.label}
              </button>
            ))}
          </div>
          <div className="p02-range" data-on={f.preset === 'custom'}>
            <Icon name="calendar" size={14} />
            <input
              type="date"
              className="p02-date"
              aria-label="开始日期"
              min={ENTRY_MIN}
              max={TODAY}
              value={f.from}
              onChange={(e) => e.target.value && patch({ preset: 'custom', from: e.target.value, to: e.target.value > f.to ? e.target.value : f.to })}
            />
            <span className="text-[11px]">–</span>
            <input
              type="date"
              className="p02-date"
              aria-label="结束日期"
              min={ENTRY_MIN}
              max={TODAY}
              value={f.to}
              onChange={(e) => {
                if (!e.target.value) return
                patch({ preset: 'custom', to: e.target.value, from: e.target.value < f.from ? e.target.value : f.from })
                setMonth(monthKey(e.target.value))
              }}
            />
          </div>
          <span className="h-5 w-px bg-[var(--line)]" />
          <div className="flex items-center gap-1.5" role="group" aria-label="品类">
            <button type="button" className="p02-fchip" data-on={f.cat === 'all'} aria-pressed={f.cat === 'all'} onClick={() => patch({ cat: 'all' })}>
              全部
            </button>
            {categories05F.map((c) => (
              <button
                key={c.id}
                type="button"
                className="p02-fchip"
                data-on={f.cat === c.id}
                aria-pressed={f.cat === c.id}
                onClick={() => patch({ cat: f.cat === c.id ? 'all' : (c.id as CatId) })}
              >
                <span className="size-[7px] rounded-full" style={{ background: c.color }} />
                {c.name}
              </button>
            ))}
          </div>
          <select className="p02-select w-[150px]" aria-label="商品" value={f.product} onChange={(e) => patch({ product: e.target.value })}>
            <option value="all">全部商品</option>
            {products05F
              .filter((p) => f.cat === 'all' || p.cat === f.cat)
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {p.short}
                </option>
              ))}
          </select>
          <select className="p02-select w-[128px]" aria-label="单条销售金额" value={f.minAmount} onChange={(e) => patch({ minAmount: Number(e.target.value) })}>
            {amountSteps05F.map((v) => (
              <option key={v} value={v}>
                {v ? `单条 ≥ ¥${fmtInt(v)}` : '金额不限'}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="c05-ghost ml-auto h-[30px] text-[12.5px] hover:text-[var(--ink)] disabled:opacity-40"
            disabled={isDefault}
            onClick={() => {
              setF(defaultFilters05F)
              setMonth(monthKey(TODAY))
            }}
          >
            <Icon name="refresh" size={13} />
            重置筛选
          </button>
        </div>

        {/* KPI cards */}
        <Kpis05F s={s} />

        {/* body */}
        <div className="mt-3 flex min-h-0 flex-1 gap-3">
          <div className="flex w-[944px] shrink-0 flex-col">
            <div className="flex h-[38px] shrink-0 items-end border-b border-[var(--line)]" role="tablist" aria-label="营销分析视图">
              {tabs.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  id={`p02-tab-${t.id}`}
                  aria-selected={tab === t.id}
                  aria-controls="p02-panel"
                  className="c05-vtab p02-tab"
                  data-on={tab === t.id}
                  onClick={() => setTab(t.id)}
                >
                  <Icon name={t.icon} size={15} />
                  {t.label}
                  {t.id === 'marketing' && ai.run.phase === 'done' && <span className="size-[6px] rounded-full bg-[var(--sand)]" aria-label="已生成" />}
                </button>
              ))}
              <div className="ml-auto flex h-full items-center pb-0.5 text-[11.5px] text-[var(--faint)]">
                {tab === 'calendar' ? <CalendarLegend05F /> : <span>{tabHint[tab]}</span>}
              </div>
            </div>
            <div id="p02-panel" role="tabpanel" aria-labelledby={`p02-tab-${tab}`} className="p02-in min-h-0 flex-1 pt-3" key={tab}>
              {tab === 'overview' && <Overview05F s={s} f={f} onPatch={patch} selected={selected} onSelect={select} animKey={animKey} />}
              {tab === 'calendar' && <Calendar05F data={data} f={f} month={month} onMonth={setMonth} selected={selected} onSelect={select} />}
              {tab === 'trend' && <Trend05F s={s} f={f} onPatch={patch} selected={selected} onSelect={select} animKey={animKey} />}
              {tab === 'marketing' && (
                <Marketing05F
                  s={s}
                  run={ai.run}
                  stale={ai.run.phase === 'done' && ai.run.key !== dataKey}
                  picked={ai.picked}
                  onGenerate={() => ai.generate(s, dataKey)}
                  onToggle={ai.toggle}
                  onUse={() => ai.run.result && ai.picked.length && setDialog({ kind: 'use' })}
                />
              )}
            </div>
          </div>
          <Details05F
            s={s}
            data={data}
            f={f}
            selected={selected}
            onBack={() => setSelected(null)}
            onSelect={select}
            onEdit={(record) => setDialog({ kind: 'record', record })}
            onAdd={(date) => setDialog({ kind: 'record', record: null, date })}
            onMarkZero={async (date) => {
              if ((await salesActions05F.markZero(date, '人工确认：当日无销售')) === null) return
              notify(`已将 ${md(date)} 标记为「实际为 ¥0」，计入统计；与「未录入」区分显示`)
            }}
          />
        </div>

        {toast && (
          <div
            key={toast.id}
            role="status"
            className="p02-toast absolute bottom-6 left-1/2 z-40 -ml-[260px] flex w-[520px] items-center gap-2.5 rounded-[10px] bg-[var(--abyss)] px-4 py-2.5 text-[12.5px] text-white shadow-[0_18px_40px_-18px_rgba(6,43,47,.9)]"
          >
            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--crest)]">
              <Icon name="check" size={12} stroke={2.6} />
            </span>
            <span className="flex-1">{toast.text}</span>
            <button type="button" aria-label="关闭提示" className="text-[#86a9a5] hover:text-white" onClick={() => setToast(null)}>
              <Icon name="x" size={14} />
            </button>
          </div>
        )}

        {dialog?.kind === 'record' && (
          <RecordDialog05F
            data={data}
            record={dialog.record}
            date={dialog.date}
            onClose={() => setDialog(null)}
            onDone={(msg, date) => {
              setDialog(null)
              focusDates([date])
              notify(msg + outOfRange([date]))
            }}
          />
        )}
        {dialog?.kind === 'upload' && (
          <UploadDialog05F
            data={data}
            onClose={() => setDialog(null)}
            onDone={(msg, dates) => {
              setDialog(null)
              focusDates(dates)
              notify(msg + outOfRange(dates))
            }}
          />
        )}
        {dialog?.kind === 'use' && ai.run.result && (
          <UseBriefDialog05F
            r={ai.run.result}
            picked={ai.picked}
            onClose={() => setDialog(null)}
            onConfirm={async () => {
              if (!ai.run.result || !ai.picked.length) return
              if (!(await salesActions05F.setBrief(briefFrom05F(ai.run.result, ai.picked)))) return
              window.location.hash = '#/fusion'
            }}
          />
        )}
      </div>
    </Shell05F>
  )
}

const tabHint: Record<Tab, string> = {
  overview: '点击图表、日期块或节点查看当日明细',
  calendar: '',
  trend: '虚线为上一周期 · 缺口为未录入日',
  marketing: '建议只引用当前筛选内的数据',
}

/* ---------------- KPI cards ---------------- */

function Delta05F({ cur, prev }: { cur: number; prev: number | null }) {
  if (prev === null || prev === 0) return <span className="text-[11px] text-[var(--faint)]">—</span>
  const d = cur / prev - 1
  const up = d >= 0
  return (
    <span className={`mono rounded-[4px] px-1.5 text-[11px] font-medium leading-[18px] ${up ? 'bg-[rgba(47,179,163,.13)] text-[var(--tide)]' : 'bg-[#fbeee8] text-[#b5573a]'}`}>
      {up ? '↑' : '↓'} {fmtSigned(d).replace(/^[+−]/, '')}
    </span>
  )
}

function Kpi05F({ label, icon, value, unit, delta, foot, children }: { label: string; icon: IconName; value: string; unit?: string; delta?: ReactNode; foot: ReactNode; children?: ReactNode }) {
  return (
    <div className="c05-card flex min-w-0 flex-col px-4 pb-2.5 pt-3">
      <div className="flex items-center gap-1.5 text-[12px] text-[var(--mute)]">
        <Icon name={icon} size={13} />
        {label}
        <span className="ml-auto">{delta}</span>
      </div>
      <div className="mt-1.5 flex items-end justify-between gap-2">
        <div className="min-w-0 truncate">
          <span className="serif text-[25px] font-bold leading-none tracking-[-0.01em]">{value}</span>
          {unit && <span className="ml-1 text-[12px] text-[var(--mute)]">{unit}</span>}
        </div>
        {children}
      </div>
      <div className="mt-2 truncate text-[11px] text-[var(--faint)]">{foot}</div>
    </div>
  )
}

function Kpis05F({ s }: { s: ReturnType<typeof summarize> }) {
  const t = s.totals
  const p = s.prev?.totals ?? null
  const entered = (d: DayAgg) => d.status === 'recorded' || d.status === 'zero'
  const series = (fn: (d: DayAgg) => number) => s.days.filter((d) => d.status !== 'future').map((d) => (entered(d) ? fn(d) : null))
  const prevNote = s.prev ? `上一周期 ${md(s.prev.from)}–${md(s.prev.to)}${s.prev.missing ? `（${s.prev.missing} 天未录入）` : ''}` : '无完整上一周期，不计算环比'
  const enteredDays = s.coverage.recorded + s.coverage.zero
  const cov = s.coverage
  return (
    <div className="mt-3 grid h-[92px] shrink-0 grid-cols-5 gap-3" aria-label="核心指标">
      <Kpi05F label="销售额" icon="barChart" value={yuan(t.amount)} delta={<Delta05F cur={t.amount} prev={p?.amount ?? null} />} foot={p ? `${prevNote} ${yuan(p.amount)}` : prevNote}>
        <Spark05F values={series((d) => d.amount)} />
      </Kpi05F>
      <Kpi05F label="销量" icon="layers" value={fmtInt(t.qty)} unit="件" delta={<Delta05F cur={t.qty} prev={p?.qty ?? null} />} foot={p ? `上一周期 ${fmtInt(p.qty)} 件` : prevNote}>
        <Spark05F values={series((d) => d.qty)} color="#2FB3A3" />
      </Kpi05F>
      <Kpi05F label="订单量" icon="fileText" value={fmtInt(t.orders)} unit="单" delta={<Delta05F cur={t.orders} prev={p?.orders ?? null} />} foot={p ? `上一周期 ${fmtInt(p.orders)} 单` : prevNote}>
        <Spark05F values={series((d) => d.orders)} color="#2FB3A3" />
      </Kpi05F>
      <Kpi05F
        label="客单价"
        icon="target"
        value={yuan(aovOf(t))}
        delta={<Delta05F cur={aovOf(t)} prev={p ? aovOf(p) : null} />}
        foot={`件单比 ${t.orders ? (t.qty / t.orders).toFixed(2) : '—'} 件 / 单`}
      >
        <Spark05F values={series((d) => (d.orders ? d.amount / d.orders : 0))} color="#D49B3A" />
      </Kpi05F>
      <Kpi05F
        label="数据覆盖"
        icon="calendar"
        value={`${enteredDays}/${cov.days}`}
        unit="天已录入"
        foot={
          <>
            有销售 {cov.recorded} · <span className="text-[#9a7425]">¥0 {cov.zero}</span> · 未录入 {cov.missing} · 已录入日均 {yuan(enteredDays ? t.amount / enteredDays : 0)}
          </>
        }
      >
        <div className="mb-1 flex h-[8px] w-[76px] shrink-0 overflow-hidden rounded-full bg-[var(--line-2)]" aria-hidden="true">
          <span style={{ width: `${(cov.recorded / Math.max(1, cov.days)) * 100}%` }} className="bg-[var(--tide)]" />
          <span style={{ width: `${(cov.zero / Math.max(1, cov.days)) * 100}%` }} className="bg-[#D49B3A]" />
          <span style={{ width: `${(cov.missing / Math.max(1, cov.days)) * 100}%` }} className="p02-hatch" />
        </div>
      </Kpi05F>
    </div>
  )
}

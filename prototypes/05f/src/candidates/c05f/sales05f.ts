import { serviceMode05F } from '../../shared/service05f'
/**
 * P02 营销分析 · 模拟数据.
 *
 * Record-level sales derived deterministically from the shared daily aggregates
 * (`lastSales` for 9/1–9/22, `dailySales` for 10/1–10/22), so the KPI cards, charts,
 * calendar, detail list and AI suggestions all read one filtered source. Two dates are
 * intentionally different from the shared totals to demonstrate data states:
 * 10/16 is entered as an actual ¥0 day (warehouse stock-take) and 10/18 is not entered.
 * Nothing here calls a network, database or model.
 */
import { seeded } from '../../shared/chart'
import { dailySales, fmtInt, fmtSigned, lastSales, product as heroProduct } from '../../shared/content'

export const MOCK_LABEL = '模拟数据'
export const TODAY = serviceMode05F ? new Date().toLocaleDateString('sv-SE', { timeZone:'Asia/Shanghai' }) : '2026-10-22'
export const DATA_START = '2026-09-01'
export const ENTRY_MIN = '2026-08-01'
export const MONTH_MIN = '2026-08'
export const MONTH_MAX = '2026-11'
export const DATASET = { name: '山野茶事旗舰店 · 2026 秋季销售', updated: '10/22 16:00' }

/* ---------------- catalogue ---------------- */

/**
 * The four built-in categories and six products keep fixed ids. Categories and products
 * created by a file import get generated ids (`uc*` / `up*`) and are appended to these same
 * arrays and lookup maps for the page session, so every view keeps reading one catalogue.
 */
export type CatId = string
export type Category05F = { id: CatId; name: string; color: string; custom?: boolean }
export const categories05F: Category05F[] = [
  { id: 'cold', name: '冷泡茶', color: '#0E6E6A' },
  { id: 'bag', name: '袋泡茶', color: '#2FB3A3' },
  { id: 'leaf', name: '原叶茶', color: '#D49B3A' },
  { id: 'ware', name: '茶器周边', color: '#7B9592' },
]
export const catById: Record<CatId, Category05F> = Object.fromEntries(categories05F.map((c) => [c.id, c]))

/** `upo` = typical units per order, `weight` = baseline share of a day's revenue. */
export type Product05F = { id: string; name: string; short: string; spec: string; cat: CatId; price: number; upo: number; weight: number; custom?: boolean }
export const products05F: Product05F[] = [
  { id: 'p1', name: heroProduct.name, short: heroProduct.short, spec: heroProduct.spec, cat: 'cold', price: 128, upo: 1.15, weight: 0.3 },
  { id: 'p2', name: '冷泡乌龙六瓶装', short: '冷泡六瓶装', spec: '500ml × 6', cat: 'cold', price: 69, upo: 1.3, weight: 0.2 },
  { id: 'p3', name: '白桃乌龙袋泡茶', short: '白桃乌龙', spec: '20 袋', cat: 'bag', price: 45, upo: 1.4, weight: 0.14 },
  { id: 'p4', name: '茉莉花茶袋泡', short: '茉莉花茶', spec: '20 袋', cat: 'bag', price: 39, upo: 1.45, weight: 0.1 },
  { id: 'p5', name: '安溪铁观音原叶', short: '铁观音原叶', spec: '250g', cat: 'leaf', price: 98, upo: 1.1, weight: 0.16 },
  { id: 'p6', name: '冷泡随行杯', short: '随行杯', spec: '450ml', cat: 'ware', price: 59, upo: 1.05, weight: 0.1 },
]
export const productById: Record<string, Product05F> = Object.fromEntries(products05F.map((p) => [p.id, p]))

/** Moss green, deep-sea blue, tan, olive: distinct from the built-in four and from the error rust. */
const customCatColors = ['#5E8C61', '#2F5D7C', '#B08A5B', '#8A8F3C']

/** A product named in an import file that is not in the catalogue yet. */
export type NewProduct05F = { name: string; cat: string }

/** Returns the category with this name, creating a custom one (new id + palette colour) if needed. */
export function ensureCategory05F(name: string): Category05F {
  const hit = categories05F.find((c) => c.name === name)
  if (hit) return hit
  const n = categories05F.filter((c) => c.custom).length
  const c: Category05F = { id: `uc${n + 1}`, name, color: customCatColors[n % customCatColors.length], custom: true }
  categories05F.push(c)
  catById[c.id] = c
  return c
}

/** Registers an imported product on confirm; price and units-per-order are inferred from its first row. */
export function ensureProduct05F(np: NewProduct05F, first: RecordInput): Product05F {
  const hit = products05F.find((p) => p.name === np.name)
  if (hit) return hit
  const n = products05F.filter((p) => p.custom).length
  const p: Product05F = {
    id: `up${n + 1}`,
    name: np.name,
    short: np.name.length > 8 ? `${np.name.slice(0, 7)}…` : np.name,
    spec: '导入新建',
    cat: ensureCategory05F(np.cat).id,
    price: first.qty ? Math.round(first.amount / first.qty) : 0,
    upo: first.orders ? Math.max(1, first.qty / first.orders) : 1.2,
    weight: 0,
    custom: true,
  }
  products05F.push(p)
  productById[p.id] = p
  return p
}

export type Source05F = 'mock' | 'manual' | 'import'
export const sourceLabel: Record<Source05F, string> = { mock: '模拟数据', manual: '手动录入', import: '文件导入' }

export type SaleRecord = {
  importBatchId?: string
  id: string
  date: string
  productId: string
  qty: number
  amount: number
  orders: number
  source: Source05F
}
export type RecordInput = Omit<SaleRecord, 'id' | 'source'>
export type ClosedDay = { date: string; note: string }

export type Event05F = { date: string; end?: string; label: string; kind: 'holiday' | 'content' | 'campaign' | 'plan' }
export const events05F: Event05F[] = [
  { date: '2026-10-01', end: '2026-10-07', label: '国庆假期', kind: 'holiday' },
  { date: '2026-10-12', label: '小红书笔记发布', kind: 'content' },
  { date: '2026-10-20', label: '双11预售开启', kind: 'campaign' },
  { date: '2026-10-24', label: '补发场景笔记', kind: 'plan' },
  { date: '2026-10-31', label: '双11开售提醒', kind: 'plan' },
]
export const eventKindLabel: Record<Event05F['kind'], string> = {
  holiday: '节假日',
  content: '内容',
  campaign: '活动',
  plan: '已排期',
}
export const eventOn = (date: string) => events05F.find((e) => (e.end ? date >= e.date && date <= e.end : e.date === date))

/* ---------------- dates ---------------- */

const pad = (n: number) => String(n).padStart(2, '0')
export const iso = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`
const toUTC = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return Date.UTC(y, m - 1, d)
}
const fromUTC = (t: number) => {
  const dt = new Date(t)
  return iso(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate())
}
export const addDays = (s: string, n: number) => fromUTC(toUTC(s) + n * 864e5)
/** b − a in days. */
export const dayDiff = (a: string, b: string) => Math.round((toUTC(b) - toUTC(a)) / 864e5)
/** 0 = Monday … 6 = Sunday. */
export const weekdayIdx = (s: string) => (new Date(toUTC(s)).getUTCDay() + 6) % 7
export const weekdays05F = ['一', '二', '三', '四', '五', '六', '日']
export const md = (s: string) => `${+s.slice(5, 7)}/${+s.slice(8, 10)}`
export const cnDate = (s: string) => `${+s.slice(5, 7)} 月 ${+s.slice(8, 10)} 日`
export const weekdayCN = (s: string) => `周${weekdays05F[weekdayIdx(s)]}`
export function eachDay(from: string, to: string) {
  const out: string[] = []
  for (let d = from; d <= to; d = addDays(d, 1)) out.push(d)
  return out
}
export const monthKey = (s: string) => s.slice(0, 7)
export function shiftMonth(key: string, n: number) {
  const [y, m] = key.split('-').map(Number)
  const t = new Date(Date.UTC(y, m - 1 + n, 1))
  return `${t.getUTCFullYear()}-${pad(t.getUTCMonth() + 1)}`
}
export function monthDays(key: string) {
  const [y, m] = key.split('-').map(Number)
  const n = new Date(Date.UTC(y, m, 0)).getUTCDate()
  return eachDay(iso(y, m, 1), iso(y, m, n))
}
export const monthLabel = (key: string) => `${key.slice(0, 4)} 年 ${+key.slice(5, 7)} 月`

/* ---------------- deterministic seed data ---------------- */

/** 9/23–9/30 (beyond the shared 22-day series); 0 = not entered. */
const sepTail = [4250, 4380, 4520, 0, 0, 4310, 4180, 4640]
export const initialClosed05F: ClosedDay[] = [{ date: '2026-10-16', note: '仓库盘点，全店暂停发货' }]
const notEntered = new Set(['2026-09-26', '2026-09-27', '2026-10-18'])

function lift(date: string, pid: string) {
  const m = +date.slice(5, 7)
  const d = +date.slice(8, 10)
  if (m === 9) return pid === 'p2' ? 1.15 : 1
  if (d <= 7) return pid === 'p5' ? 1.35 : pid === 'p1' ? 1.15 : 1
  if (d === 13 || d === 14) return ({ p1: 1.5, p2: 1.7, p6: 1.4 } as Record<string, number>)[pid] ?? 1
  if (d >= 20) return pid === 'p1' ? 1.9 : 1
  return 1
}

function buildInitial(): SaleRecord[] {
  const rnd = seeded(2026)
  const targets: [string, number][] = []
  for (let d = 1; d <= 30; d++) targets.push([iso(2026, 9, d), d <= 22 ? lastSales[d - 1] : sepTail[d - 23]])
  dailySales.forEach((v, i) => targets.push([iso(2026, 10, i + 1), v]))
  const out: SaleRecord[] = []
  for (const [date, total] of targets) {
    if (!total || notEntered.has(date) || initialClosed05F.some((c) => c.date === date)) continue
    const w = products05F.map((p) => p.weight * lift(date, p.id) * (0.85 + rnd() * 0.3))
    const sum = w.reduce((a, b) => a + b, 0)
    products05F.forEach((p, i) => {
      const qty = Math.round((total * w[i]) / sum / p.price)
      if (qty <= 0) return
      out.push({
        id: `${date}-${p.id}`,
        date,
        productId: p.id,
        qty,
        amount: qty * p.price,
        orders: Math.max(1, Math.round(qty / p.upo)),
        source: 'mock',
      })
    })
  }
  return out
}
export const initialRecords05F = buildInitial()

/* ---------------- filters ---------------- */

export type PresetId = 'last7' | 'month' | 'last30' | 'prevMonth' | 'custom'
export const presets05F: { id: Exclude<PresetId, 'custom'>; label: string; from: string; to: string }[] = [
  { id: 'last7', label: '近 7 天', from: addDays(TODAY, -6), to: TODAY },
  { id: 'month', label: '本月', from: '2026-10-01', to: TODAY },
  { id: 'last30', label: '近 30 天', from: addDays(TODAY, -29), to: TODAY },
  { id: 'prevMonth', label: '上月', from: '2026-09-01', to: '2026-09-30' },
]
export const amountSteps05F = [0, 200, 500, 1000]

export type Filters05F = { preset: PresetId; from: string; to: string; cat: CatId | 'all'; product: string; minAmount: number }
export const defaultFilters05F: Filters05F = { preset: 'month', from: '2026-10-01', to: TODAY, cat: 'all', product: 'all', minAmount: 0 }

/** Non-date filters; the date range is applied separately so the calendar can show any month. */
export function matchesScope(r: SaleRecord, f: Filters05F) {
  const p = productById[r.productId]
  if (!p) return false
  if (f.cat !== 'all' && p.cat !== f.cat) return false
  if (f.product !== 'all' && r.productId !== f.product) return false
  return r.amount >= f.minAmount
}
export const inRange = (date: string, f: Pick<Filters05F, 'from' | 'to'>) => date >= f.from && date <= f.to

export function scopeLabel(f: Filters05F) {
  const parts = [`${md(f.from)}–${md(f.to)}`]
  parts.push(f.cat === 'all' ? '全部品类' : catById[f.cat].name)
  parts.push(f.product === 'all' ? '全部商品' : productById[f.product].short)
  if (f.minAmount) parts.push(`单条 ≥ ¥${fmtInt(f.minAmount)}`)
  return parts.join(' · ')
}

/* ---------------- aggregation ---------------- */

export type SalesState05F = { records: SaleRecord[]; closed: ClosedDay[] }

export type Totals05F = { amount: number; qty: number; orders: number; count: number }
export function totalsOf(recs: SaleRecord[]): Totals05F {
  const t = { amount: 0, qty: 0, orders: 0, count: recs.length }
  for (const r of recs) {
    t.amount += r.amount
    t.qty += r.qty
    t.orders += r.orders
  }
  return t
}
export const aovOf = (t: Totals05F) => (t.orders ? t.amount / t.orders : 0)

/**
 * recorded: matching sales > 0 · zero: the day is entered but its (filtered) sales are 0 ·
 * missing: nothing entered for a past day · future: after today.
 */
export type DayStatus = 'recorded' | 'zero' | 'missing' | 'future'
export type DayAgg = Totals05F & { date: string; status: DayStatus; entered: number; note?: string }

export function indexByDate(state: SalesState05F) {
  const map = new Map<string, SaleRecord[]>()
  for (const r of state.records) {
    const list = map.get(r.date)
    if (list) list.push(r)
    else map.set(r.date, [r])
  }
  return map
}

export function dayAgg(date: string, byDate: Map<string, SaleRecord[]>, closed: ClosedDay[], f: Filters05F): DayAgg {
  const all = byDate.get(date) ?? []
  const t = totalsOf(all.filter((r) => matchesScope(r, f)))
  const closedNote = closed.find((c) => c.date === date)?.note
  let status: DayStatus
  let note: string | undefined
  if (date > TODAY) status = 'future'
  else if (all.length) {
    status = t.amount > 0 ? 'recorded' : 'zero'
    if (!t.amount) note = t.count ? '匹配记录的金额为 0' : `当日已录入 ${all.length} 条，均不在当前筛选内`
  } else if (closedNote) {
    status = 'zero'
    note = closedNote
  } else status = 'missing'
  return { ...t, date, status, entered: all.length, note }
}

export type Group05F = { id: string; name: string; color: string; amount: number; qty: number; orders: number; share: number; prev: number | null }

function groupBy(
  recs: SaleRecord[],
  prevRecs: SaleRecord[] | null,
  key: (r: SaleRecord) => string,
  meta: (id: string) => { name: string; color: string },
  ids: string[],
): Group05F[] {
  const total = recs.reduce((a, r) => a + r.amount, 0)
  return ids
    .map((id) => {
      const t = totalsOf(recs.filter((r) => key(r) === id))
      const prev = prevRecs ? prevRecs.filter((r) => key(r) === id).reduce((a, r) => a + r.amount, 0) : null
      const { name, color } = meta(id)
      return { id, name, color, amount: t.amount, qty: t.qty, orders: t.orders, share: total ? t.amount / total : 0, prev }
    })
    .sort((a, b) => b.amount - a.amount)
}

export type Summary05F = {
  f: Filters05F
  records: SaleRecord[]
  totals: Totals05F
  days: DayAgg[]
  coverage: { days: number; recorded: number; zero: number; missing: number }
  prev: { from: string; to: string; totals: Totals05F; days: DayAgg[]; missing: number } | null
  byProduct: Group05F[]
  byCategory: Group05F[]
}

export function summarize(state: SalesState05F, f: Filters05F): Summary05F {
  const byDate = indexByDate(state)
  const records = state.records
    .filter((r) => inRange(r.date, f) && matchesScope(r, f))
    .sort((a, b) => (a.date === b.date ? b.amount - a.amount : a.date < b.date ? 1 : -1))
  const days = eachDay(f.from, f.to).map((d) => dayAgg(d, byDate, state.closed, f))
  const past = days.filter((d) => d.status !== 'future')
  const coverage = {
    days: past.length,
    recorded: past.filter((d) => d.status === 'recorded').length,
    zero: past.filter((d) => d.status === 'zero').length,
    missing: past.filter((d) => d.status === 'missing').length,
  }
  // Previous period of equal length, only when it lies fully inside the dataset.
  const n = days.length
  const pFrom = addDays(f.from, -n)
  const pTo = addDays(f.from, -1)
  let prev: Summary05F['prev'] = null
  let prevRecs: SaleRecord[] | null = null
  if (pFrom >= DATA_START) {
    const pf = { ...f, from: pFrom, to: pTo }
    prevRecs = state.records.filter((r) => inRange(r.date, pf) && matchesScope(r, f))
    const pDays = eachDay(pFrom, pTo).map((d) => dayAgg(d, byDate, state.closed, f))
    prev = { from: pFrom, to: pTo, totals: totalsOf(prevRecs), days: pDays, missing: pDays.filter((d) => d.status === 'missing').length }
  }
  const byProduct = groupBy(
    records,
    prevRecs,
    (r) => r.productId,
    (id) => ({ name: productById[id].name, color: catById[productById[id].cat].color }),
    products05F.filter((p) => (f.cat === 'all' || p.cat === f.cat) && (f.product === 'all' || p.id === f.product)).map((p) => p.id),
  )
  const byCategory = groupBy(
    records,
    prevRecs,
    (r) => productById[r.productId].cat,
    (id) => catById[id as CatId],
    categories05F.filter((c) => f.cat === 'all' || c.id === f.cat).map((c) => c.id),
  )
  return { f, records, totals: totalsOf(records), days, coverage, prev, byProduct, byCategory }
}

/** Average per weekday over entered days (recorded or ¥0), Monday first. */
export function weekdayAverages(days: DayAgg[]) {
  const sum = Array(7).fill(0)
  const cnt = Array(7).fill(0)
  for (const d of days) {
    if (d.status !== 'recorded' && d.status !== 'zero') continue
    const w = weekdayIdx(d.date)
    sum[w] += d.amount
    cnt[w] += 1
  }
  return sum.map((s, i) => ({ label: weekdays05F[i], value: cnt[i] ? s / cnt[i] : null, days: cnt[i] }))
}

export const pct = (v: number, digits = 1) => `${(v * 100).toFixed(digits)}%`
export const yuan = (v: number) => `¥${fmtInt(v)}`

/* ---------------- simulated AI marketing analysis (rule-based) ---------------- */

export type Strategy05F = {
  id: string
  kind: 'hero' | 'traffic' | 'promo' | 'convert'
  label: string
  title: string
  facts: string[]
  actions: string[]
  confidence: '高' | '中' | '低'
}
export type Analysis05F = {
  scope: string
  headline: string
  totals: Totals05F
  top: { name: string; share: number }
  strategies: Strategy05F[]
  caveats: string[]
  recordCount: number
}

function median(xs: number[]) {
  const s = [...xs].sort((a, b) => a - b)
  const m = s.length >> 1
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2
}

/**
 * Builds marketing suggestions only from facts present in the filtered records. The
 * dataset has no cost, margin, inventory or traffic data, so no profit or discount
 * figure is ever produced.
 */
export function analyze05F(s: Summary05F): Analysis05F | null {
  const products = s.byProduct.filter((g) => g.amount > 0)
  if (!products.length) return null
  const entered = s.days.filter((d) => d.status === 'recorded' || d.status === 'zero')
  const sold = s.days.filter((d) => d.amount > 0)
  const confidence: Strategy05F['confidence'] = entered.length >= 14 ? '高' : entered.length >= 7 ? '中' : '低'
  const prevLabel = s.prev ? `上一周期 ${md(s.prev.from)}–${md(s.prev.to)}` : ''
  const strategies: Strategy05F[] = []
  const caveats: string[] = [serviceMode05F ? '以下结论基于所提供的账户数据，需人工复核' : '以下结论全部基于模拟数据，仅用于原型演示']

  // 1 · 爆款推广
  const top = products[0]
  const topP = productById[top.id]
  const topDays = new Map<string, { amount: number; qty: number }>()
  for (const r of s.records) {
    if (r.productId !== top.id) continue
    const d = topDays.get(r.date) ?? { amount: 0, qty: 0 }
    d.amount += r.amount
    d.qty += r.qty
    topDays.set(r.date, d)
  }
  const best = [...topDays.entries()].sort((a, b) => b[1].amount - a[1].amount)[0]
  strategies.push({
    id: 'hero',
    kind: 'hero',
    label: '爆款推广',
    title: `主推「${topP.short}」，放大爆款势能`,
    facts: [
      `${topP.short} 销售额 ${yuan(top.amount)}，占筛选范围 ${pct(top.share)}${products.length > 1 ? '，排名第 1' : ''}`,
      top.prev ? `较${prevLabel} ${fmtSigned(top.amount / top.prev - 1)}` : '无完整上一周期数据，未计算环比',
      `单日最高 ${md(best[0])}：${yuan(best[1].amount)} · ${best[1].qty} 件`,
    ],
    actions: [
      topP.id === 'p1'
        ? `以「${topP.short}」为主角制作种草内容，沿用已确认卖点：${heroProduct.points.slice(0, 3).join('、')}`
        : `以「${topP.short}」为主角制作种草内容，突出规格（${topP.spec}）与使用场景`,
      '在店铺首页与详情页首屏优先展示该商品，承接内容带来的访问',
    ],
    confidence,
  })

  // 2 · 引流拉新
  if (sold.length >= 3) {
    const mid = median(sold.map((d) => d.amount))
    const peak = [...sold].sort((a, b) => b.amount - a.amount)[0]
    const ev = events05F.find(
      (e) => e.kind !== 'plan' && (e.end ? peak.date >= e.date && peak.date <= e.end : e.date <= peak.date && dayDiff(e.date, peak.date) <= 2),
    )
    const weekend = sold.filter((d) => weekdayIdx(d.date) >= 5)
    const weekday = sold.filter((d) => weekdayIdx(d.date) < 5)
    const avg = (xs: DayAgg[]) => xs.reduce((a, d) => a + d.amount, 0) / xs.length
    const next = events05F.find((e) => e.kind === 'plan' && e.date > TODAY)
    strategies.push({
      id: 'traffic',
      kind: 'traffic',
      label: '引流拉新',
      title: ev ? `复用「${ev.label}」节奏，提前引流` : '先定位峰值来源，再做引流',
      facts: [
        `峰值日 ${md(peak.date)} 销售额 ${yuan(peak.amount)}，为区间日中位数的 ${(peak.amount / mid).toFixed(1)} 倍`,
        ev
          ? ev.end
            ? `峰值日处于营销节点「${ev.label}」（${md(ev.date)}–${md(ev.end)}）内`
            : `峰值前 ${dayDiff(ev.date, peak.date)} 天有营销节点「${ev.label}」（${md(ev.date)}）`
          : '峰值日前 2 天内没有营销节点记录',
        weekend.length && weekday.length
          ? `周末日均 ${yuan(avg(weekend))} · 工作日日均 ${yuan(avg(weekday))}`
          : `有销售的天数 ${sold.length} 天`,
      ],
      actions: [
        ev ? `在下一个节点前 1–2 天发布引流内容，复用「${ev.label}」的发布节奏` : '补齐峰值日的渠道来源记录后，再决定引流投放方向',
        next ? `已排期节点：${next.label}（${md(next.date)}），建议提前准备素材` : '为下一个营销节点提前准备素材',
      ],
      confidence: sold.length >= 7 ? confidence : '低',
    })
  } else caveats.push('有销售的天数少于 3 天，未生成引流建议')

  // 3 · 组合促销 — compare categories, or products when only one category is in scope.
  const cats = s.byCategory.filter((g) => g.amount > 0 || (g.prev ?? 0) > 0)
  const byCat = cats.length >= 2
  const groups = byCat ? cats : products
  const unit = byCat ? '品类' : '商品'
  if (groups.length >= 2) {
    const strong = groups[0]
    const growth = (g: Group05F) => (g.prev ? g.amount / g.prev - 1 : null)
    const declining = groups
      .slice(1)
      .filter((g) => (growth(g) ?? 0) < 0)
      .sort((a, b) => (growth(a) ?? 0) - (growth(b) ?? 0))[0]
    const weak = declining ?? groups[groups.length - 1]
    const name = (g: Group05F) => (byCat ? g.name : productById[g.id].short)
    const g = growth(weak)
    strategies.push({
      id: 'promo',
      kind: 'promo',
      label: '组合促销',
      title: `用「${name(strong)}」带动「${name(weak)}」`,
      facts: [
        `${name(weak)} 销售额 ${yuan(weak.amount)}，占 ${pct(weak.share)}${declining ? '' : `，为各${unit}最低`}`,
        g !== null ? `较${prevLabel} ${fmtSigned(g)}` : `同期最高为 ${name(strong)}：${yuan(strong.amount)}（${pct(strong.share)}）`,
        '数据集不含成本、毛利与库存，未给出具体折扣或利润',
      ],
      actions: [`将「${name(strong)}」与「${name(weak)}」组合陈列或做加购推荐，小范围测试连带效果`, '如需设置优惠，请先结合成本与毛利人工核算力度'],
      confidence: s.prev ? confidence : '中',
    })
  } else caveats.push('当前筛选只含一个商品，未生成组合促销建议')

  // 4 · 转化改善 — no visitor data, so units-per-order and AOV stand in for conversion.
  const upo = s.totals.qty / Math.max(1, s.totals.orders)
  const aov = aovOf(s.totals)
  const prevAov = s.prev ? aovOf(s.prev.totals) : 0
  const low = products.filter((p) => p.orders >= 5).sort((a, b) => a.qty / a.orders - b.qty / b.orders)[0]
  strategies.push({
    id: 'convert',
    kind: 'convert',
    label: '转化改善',
    title: '提升件单比，改善成交转化',
    facts: [
      `客单价 ${yuan(aov)}${prevAov ? `，较${prevLabel} ${fmtSigned(aov / prevAov - 1)}` : ''}`,
      low && products.length > 1
        ? `平均每单 ${upo.toFixed(2)} 件；${productById[low.id].short} 每单 ${(low.qty / low.orders).toFixed(2)} 件，为各商品最低`
        : `平均每单 ${upo.toFixed(2)} 件，共 ${fmtInt(s.totals.orders)} 单`,
      '数据集不含访客数，无法计算转化率，以件单比与客单价代替',
    ],
    actions: ['在详情页与客服话术中加入搭配或多件装建议，提高单笔件数', '补充规格与使用场景说明，减少下单前的犹豫'],
    confidence: s.totals.orders >= 30 ? confidence : '低',
  })

  if (s.coverage.missing) caveats.push(`区间内 ${s.coverage.missing} 天未录入，已排除，不按 0 计算`)
  if (s.coverage.zero) caveats.push(`${s.coverage.zero} 天销售额为 0，已计入统计`)
  caveats.push('不含成本、利润与流量数据，因此不输出利润或折扣数字')

  return {
    scope: scopeLabel(s.f),
    headline: `销售额 ${yuan(s.totals.amount)}，「${topP.short}」贡献 ${pct(top.share)}`,
    totals: s.totals,
    top: { name: topP.name, share: top.share },
    strategies,
    caveats,
    recordCount: s.records.length,
  }
}

/** The marketing brief handed to P01 by 「用于创作」. */
export type Brief05F = {
  scope: string
  totals: Totals05F
  top: { name: string; share: number }
  strategies: { label: string; title: string; fact: string }[]
  caveat: string
  createdAt: string
}

/* ---------------- CSV / Excel import ---------------- */

export type ImportCells = { date: string; product: string; cat: string; qty: string; amount: string; orders: string }
/**
 * `issues` lists every problem found in the row (`issue` is the same list joined for display).
 * A valid row with `newProduct` has an empty `record.productId`; the product (and, when
 * `newCategory`, its category) is only registered when the user confirms the import.
 */
export type ImportRow = {
  line: number
  cells: ImportCells
  record?: RecordInput
  issue?: string
  issues?: string[]
  note?: string
  newProduct?: NewProduct05F
  newCategory?: boolean
}

export const csvColumns05F = ['日期', '商品', '品类', '销量', '销售金额', '订单量']

export const sampleCsv05F = {
  name: '微信小店_10月18日补录.csv',
  text: [
    csvColumns05F.join(','),
    '2026-10-18,桂花乌龙冷泡茶礼盒,冷泡茶,14,1792,12',
    '2026-10-18,冷泡乌龙六瓶装,冷泡茶,13,897,10',
    '2026-10-18,白桃乌龙袋泡茶,袋泡茶,11,495,8',
    '2026-10-18,茉莉花茶袋泡,袋泡茶,7,273,5',
    '2026-10-18,安溪铁观音原叶,原叶茶,6,588,6',
    '2026-10-18,冷泡随行杯,茶器周边,5,295,5',
    '2026-10-18,桂花糖渍金桔,零食,6,174,5',
    '2026-10-18,桂花蜜饯,零食,4,,3',
  ].join('\n'),
}

function splitCsvLine(line: string) {
  const out: string[] = []
  let cur = ''
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (quoted && line[i + 1] === '"') {
        cur += '"'
        i++
      } else quoted = !quoted
    } else if (ch === ',' && !quoted) {
      out.push(cur)
      cur = ''
    } else cur += ch
  }
  out.push(cur)
  return out.map((c) => c.trim())
}

const aliases: Record<keyof ImportCells, string[]> = {
  date: ['日期', '销售日期', 'date'],
  product: ['商品', '商品名称', 'product'],
  cat: ['品类', '分类', 'category'],
  qty: ['销量', '数量', '件数', 'qty'],
  amount: ['销售金额', '金额', '销售额', 'amount'],
  orders: ['订单量', '订单数', '订单', 'orders'],
}

function parseDate(s: string) {
  const full = s.match(/^(\d{4})[-/.年](\d{1,2})[-/.月](\d{1,2})日?$/)
  const short = s.match(/^(\d{1,2})[-/.月](\d{1,2})日?$/)
  const [y, mo, d] = full ? [+full[1], +full[2], +full[3]] : short ? [2026, +short[1], +short[2]] : [0, 0, 0]
  // Reject impossible calendar dates such as 2026/13/40 instead of reporting them as out of range.
  if (!y || mo < 1 || mo > 12 || d < 1 || d > new Date(Date.UTC(y, mo, 0)).getUTCDate()) return null
  return iso(y, mo, d)
}

function matchProduct(s: string) {
  const v = s.replace(/\s/g, '')
  if (!v) return undefined
  return products05F.find((p) => p.name === v || p.short === v) ?? products05F.find((p) => p.name.includes(v) || v.includes(p.short))
}

export function parseSalesCsv(text: string): { rows: ImportRow[]; error?: string } {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((l) => l.trim())
  if (lines.length < 2) return { rows: [], error: '文件中没有可读取的数据行' }
  const head = splitCsvLine(lines[0]).map((h) => h.toLowerCase())
  const keys = Object.keys(aliases) as (keyof ImportCells)[]
  const col = Object.fromEntries(keys.map((k) => [k, head.findIndex((h) => aliases[k].includes(h))])) as Record<keyof ImportCells, number>
  const missing = (['date', 'product', 'qty', 'amount'] as const).filter((k) => col[k] < 0)
  if (missing.length) return { rows: [], error: `缺少必需列：${missing.map((k) => aliases[k][0]).join('、')}` }

  const pendingCat = new Map<string, string>()
  const rows = lines.slice(1).map((line, i): ImportRow => {
    const raw = splitCsvLine(line)
    const get = (k: keyof ImportCells) => (col[k] >= 0 ? (raw[col[k]] ?? '') : '')
    const cells: ImportCells = { date: get('date'), product: get('product'), cat: get('cat'), qty: get('qty'), amount: get('amount'), orders: get('orders') }
    const row: ImportRow = { line: i + 2, cells }
    const issues: string[] = []
    const date = parseDate(cells.date)
    if (!cells.date) issues.push('日期为空')
    else if (!date) issues.push(`日期「${cells.date}」无法识别`)
    else if (date < ENTRY_MIN || date > TODAY) issues.push(`日期超出可录入范围 ${md(ENTRY_MIN)}–${md(TODAY)}`)

    // Known products must keep their catalogue category; unknown names become new products
    // under the category written in the file (built-in or user-defined).
    const name = cells.product.replace(/\s/g, '')
    const catName = cells.cat.replace(/\s/g, '')
    const p = matchProduct(name)
    let newProduct: NewProduct05F | undefined
    if (!name) issues.push('商品为空')
    else if (p) {
      if (catName && catName !== catById[p.cat].name) issues.push(`「${p.short}」属于「${catById[p.cat].name}」，与填写的「${catName}」不一致`)
    } else if (!catName) issues.push('新商品需填写品类（可自定义）')
    else if (catName.length > 12) issues.push('品类名称不超过 12 个字')
    else {
      const prev = pendingCat.get(name)
      if (prev && prev !== catName) issues.push(`同一文件中「${name}」的品类前后不一致（「${prev}」/「${catName}」）`)
      else {
        pendingCat.set(name, catName)
        newProduct = { name, cat: catName }
      }
    }

    const qty = Number(cells.qty.replace(/[,，件]/g, ''))
    const amount = Number(cells.amount.replace(/[¥￥,，元]/g, ''))
    const ordersRaw = cells.orders.replace(/[,，单]/g, '')
    const qtyOk = !!cells.qty && Number.isInteger(qty) && qty >= 0
    const amountOk = !!cells.amount && Number.isFinite(amount) && amount >= 0
    if (!cells.qty) issues.push('销量为空')
    else if (!qtyOk) issues.push(`销量「${cells.qty}」需为非负整数`)
    if (!cells.amount) issues.push('销售金额缺失或无效（为空）')
    else if (!amountOk) issues.push(`销售金额缺失或无效（「${cells.amount}」）`)
    if (qtyOk && amountOk && amount > 0 && qty === 0) issues.push('有销售金额时销量需大于 0')
    let orders = Number(ordersRaw)
    const ordersGiven = cells.orders.trim().length > 0
    if (ordersGiven && (!ordersRaw.trim() || !Number.isInteger(orders) || orders < 0)) issues.push(`订单量「${cells.orders}」需为非负整数`)
    if (qtyOk && ordersGiven && orders > qty) issues.push(`订单量 ${orders} 大于销量 ${qty}`)

    if (issues.length || !date || (!p && !newProduct)) {
      row.issues = issues
      row.issue = issues.join('；')
      return row
    }
    if (!ordersGiven) {
      orders = qty ? Math.max(1, Math.round(qty / (p ? p.upo : 1.2))) : 0
      row.note = p ? '订单量缺失，按商品件单比估算' : '订单量缺失，按默认件单比 1.2 估算'
    }
    row.record = { date, productId: p ? p.id : '', qty, amount: Math.round(amount * 100) / 100, orders }
    if (newProduct) {
      row.newProduct = newProduct
      row.newCategory = !categories05F.some((c) => c.name === newProduct.cat)
    }
    return row
  })
  return { rows }
}

/** Includes distribution, quantities, comparison periods, zero-day notes and catalogue changes. */
export function analysisKey05F(data: { records: SaleRecord[]; closed: ClosedDay[] }, filters: Filters05F) {
  const summary = summarize(data, filters)
  const previousRecords = summary.prev ? data.records.filter((r) => inRange(r.date, summary.prev!) && matchesScope(r, filters)) : []
  return JSON.stringify({ summary, previousRecords })
}

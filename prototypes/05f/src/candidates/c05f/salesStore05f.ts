import { cloudActions05F, registerDomain05F, serviceMode05F } from '../../shared/service05f'
import { products05F, categories05F, productById, catById } from './sales05f'
import { legacySummary05F, prototypeSnapshot05F } from '../../shared/prototypeSnapshot05f'
import { validSalesSnapshot05F, type SalesSnapshot05F } from './prototypeValidation05f'
import { validSalesBrief05F } from './storageValidation05f'
import { useSyncExternalStore } from 'react'
import { ensureProduct05F, initialClosed05F, initialRecords05F, type Brief05F, type ClosedDay, type ImportRow, type RecordInput, type SaleRecord } from './sales05f'

/** Complete prototype snapshots are local-only; service persistence is unchanged. */
type State05F = { records: SaleRecord[]; closed: ClosedDay[]; brief: Brief05F | null; importBatches?: { id: string; digest: string; createdAt: string }[] }

export const SALES_SNAPSHOT_KEY05F = 'yunbi-v2-p02-snapshot-v1'
const BRIEF_KEY = 'yunbi-v2-p02-brief'

function readBrief(): Brief05F | null {
  return legacySummary05F(BRIEF_KEY, validSalesBrief05F, SALES_SNAPSHOT_KEY05F)
}

let state: State05F = {
  records: initialRecords05F,
  closed: initialClosed05F,
  brief: serviceMode05F || typeof window === 'undefined' ? null : readBrief(),
}
let staging = false
const notify = () => listeners.forEach((l) => l())
const listeners = new Set<() => void>()

function set(next: Partial<State05F>) {
  state = { ...state, ...next }
  if (!staging) notify()
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

/** Entering sales for a day replaces any earlier "¥0" mark for it. */
const unclose = (dates: string[]) => state.closed.filter((c) => !dates.includes(c.date))

const rawSalesActions05F = {
  add(input: RecordInput) {
    const rec: SaleRecord = { ...input, id: crypto.randomUUID(), source: 'manual' }
    set({ records: [...state.records, rec], closed: unclose([input.date]) })
    return rec
  },
  update(id: string, input: RecordInput) {
    if (!serviceMode05F && !state.records.some(r => r.id === id)) throw Error('本地销售记录已被删除，未保存')
    set({ records: state.records.map((r) => (r.id === id ? { ...r, ...input } : r)), closed: unclose([input.date]) })
  },
  remove(id: string) {
    if (!serviceMode05F && !state.records.some(r => r.id === id)) throw Error('本地销售记录已被删除，未保存')
    set({ records: state.records.filter((r) => r.id !== id) })
  },
  /** Valid preview rows only; new products / categories are registered here, on confirm. */
  importRows(rows: ImportRow[]) {
    const batchId = crypto.randomUUID()
    const digest = serviceMode05F ? 'server-calculated' : importDigest
    if (!serviceMode05F && state.importBatches?.some(b => b.digest === digest)) throw Error('本地数据已包含此导入批次，未重复导入')
    const recs = rows.flatMap((r): SaleRecord[] =>
      r.record ? [{ ...r.record, productId: r.newProduct ? ensureProduct05F(r.newProduct, r.record).id : r.record.productId, id: crypto.randomUUID(), source: 'import', ...(batchId ? { importBatchId: batchId } : {}) }] : [],
    )
    set({ records: [...state.records, ...recs], closed: unclose(recs.map((r) => r.date)), ...(batchId ? {importBatches:[...(state.importBatches??[]),{id:batchId,digest,createdAt:new Date().toISOString()}]} : {}) })
    return recs.length
  },
  markZero(date: string, note: string) {
    set({ closed: [...unclose([date]), { date, note }] })
  },
  setBrief(brief: Brief05F | null) {
    set({ brief })
    return true
  },
}

export function useSalesStore05F() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  )
}

const originalProducts = structuredClone(products05F), originalCategories = structuredClone(categories05F)
const domain = {
  read: () => ({ ...state, products: products05F, categories: categories05F }),
  empty: () => ({ records: [], closed: [], brief: null, products: originalProducts, categories: originalCategories }),
  load: (v: SalesSnapshot05F) => {
    products05F.splice(0, products05F.length, ...v.products); categories05F.splice(0, categories05F.length, ...v.categories)
    for (const k of Object.keys(productById)) delete productById[k]
    for (const k of Object.keys(catById)) delete catById[k]
    Object.assign(productById, Object.fromEntries(products05F.map(p => [p.id,p])))
    Object.assign(catById, Object.fromEntries(categories05F.map(p => [p.id,p])))
    set({ records: v.records, closed: v.closed, brief: v.brief, importBatches: v.importBatches ?? [] })
  },
}
registerDomain05F('sales', domain)
let importDigest = ''
const transaction = !serviceMode05F && typeof window !== 'undefined' ? prototypeSnapshot05F({
  key: SALES_SNAPSHOT_KEY05F, valid: validSalesSnapshot05F, read: domain.read, load: domain.load, notify,
  stage: fn => { staging = true; try { return fn() } finally { staging = false } },
}) : null
const localActions = new Proxy(rawSalesActions05F, { get(target, key: keyof typeof rawSalesActions05F) {
  const fn = target[key]
  if (!transaction) return fn
  return async (...args: any[]) => {
    // Hash semantic CSV rows, excluding preview IDs, so retries cannot append a duplicate batch.
    const digest = key === 'importRows' ? Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(args[0].filter((r: ImportRow) => r.record).map((r: ImportRow) => [r.record!.date, r.cells.product.trim(), r.cells.cat.trim(), r.record!.qty, r.record!.amount, r.record!.orders])))))).map(x => x.toString(16).padStart(2,'0')).join('') : ''
    return transaction(() => { importDigest = digest; return (fn as (...a: any[]) => any)(...args) }, key === 'setBrief' ? false : null)
  }
} })
export const salesActions05F = cloudActions05F('sales', localActions)

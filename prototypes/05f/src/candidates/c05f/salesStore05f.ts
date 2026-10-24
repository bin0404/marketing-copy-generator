import { readValidated, saveStorage } from '../../shared/storage'
import { validSalesBrief05F } from './storageValidation05f'
import { useSyncExternalStore } from 'react'
import { ensureProduct05F, initialClosed05F, initialRecords05F, type Brief05F, type ClosedDay, type ImportRow, type RecordInput, type SaleRecord } from './sales05f'

/**
 * In-memory store for the P02 prototype (no backend). Records live for the page session;
 * the brief handed to P01 is mirrored to sessionStorage so it survives a reload.
 */
type State05F = { records: SaleRecord[]; closed: ClosedDay[]; brief: Brief05F | null }

const BRIEF_KEY = 'yunbi-v2-p02-brief'

function readBrief(): Brief05F | null {
  return readValidated(BRIEF_KEY, validSalesBrief05F)
}

let state: State05F = {
  records: initialRecords05F,
  closed: initialClosed05F,
  brief: typeof window === 'undefined' ? null : readBrief(),
}
let seq = 0
const listeners = new Set<() => void>()

function set(next: Partial<State05F>) {
  state = { ...state, ...next }
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

/** Entering sales for a day replaces any earlier "¥0" mark for it. */
const unclose = (dates: string[]) => state.closed.filter((c) => !dates.includes(c.date))

export const salesActions05F = {
  add(input: RecordInput) {
    const rec: SaleRecord = { ...input, id: `m${++seq}`, source: 'manual' }
    set({ records: [...state.records, rec], closed: unclose([input.date]) })
    return rec
  },
  update(id: string, input: RecordInput) {
    set({ records: state.records.map((r) => (r.id === id ? { ...r, ...input } : r)), closed: unclose([input.date]) })
  },
  remove(id: string) {
    set({ records: state.records.filter((r) => r.id !== id) })
  },
  /** Valid preview rows only; new products / categories are registered here, on confirm. */
  importRows(rows: ImportRow[]) {
    const recs = rows.flatMap((r): SaleRecord[] =>
      r.record ? [{ ...r.record, productId: r.newProduct ? ensureProduct05F(r.newProduct, r.record).id : r.record.productId, id: `i${++seq}`, source: 'import' }] : [],
    )
    set({ records: [...state.records, ...recs], closed: unclose(recs.map((r) => r.date)) })
    return recs.length
  },
  markZero(date: string, note: string) {
    set({ closed: [...unclose([date]), { date, note }] })
  },
  setBrief(brief: Brief05F | null) {
    if (!saveStorage('sessionStorage', BRIEF_KEY, brief ? JSON.stringify(brief) : null)) return false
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

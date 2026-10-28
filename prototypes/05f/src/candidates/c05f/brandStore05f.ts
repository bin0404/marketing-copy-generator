import { cloudActions05F, registerDomain05F, serviceMode05F } from '../../shared/service05f'
import { currentAuthor05F } from './accountStore05f'
import { legacySummary05F, prototypeSnapshot05F } from '../../shared/prototypeSnapshot05f'
import { validBrandSnapshot05F, type BrandSnapshot05F } from './prototypeValidation05f'
import { validBrandBrief05F } from './storageValidation05f'
import { useSyncExternalStore } from 'react'
import {
  BRAND_TODAY,
  cloneStyle,
  currentOf,
  emptyStyle,
  initialBrands05F,
  nextLabel,
  nid,
  nowHM,
  topTraits,
  type Brand05F,
  type BrandBrief05F,
  type Draft05F,
  type RefFile05F,
  type Style05F,
  type Version05F,
} from './brand05f'

/** Full local-only brand state and P01 historical snapshot are committed together. */
type BrandState05F = BrandSnapshot05F
export const BRAND_SNAPSHOT_KEY05F = 'yunbi-v2-p03-snapshot-v1'

const BRIEF_KEY = 'yunbi-v2-p03-brand'

function readBrief(): BrandBrief05F | null {
  return legacySummary05F(BRIEF_KEY, validBrandBrief05F, BRAND_SNAPSHOT_KEY05F)
}

let state: BrandState05F = {
  brands: initialBrands05F,
  selectedId: initialBrands05F[0].id,
  brief: serviceMode05F || typeof window === 'undefined' ? null : readBrief(),
}
if (state.brief && !validBrandSnapshot05F(state as unknown)) state.legacyBrief = true
let staging = false
const notify = () => listeners.forEach(l => l())
const listeners = new Set<() => void>()
function set(next: Partial<BrandState05F>) {
  state = { ...state, ...next }
  if (!staging) notify()
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

const patchBrand = (id: string, fn: (bd: Brand05F) => Brand05F) => {
  if (!serviceMode05F && !state.brands.some(b => b.id === id)) throw Error('本地品牌已被删除，未保存')
  set({ brands: state.brands.map((bd) => (bd.id === id ? fn(bd) : bd)) })
}
const touch = (bd: Brand05F): Brand05F => ({ ...bd, updatedAt: BRAND_TODAY })

export type BrandInput05F = Pick<Brand05F, 'name' | 'kind' | 'color' | 'positioning' | 'audience' | 'intro'>

const rawBrandActions05F = {
  select(id: string | null) {
    set({ selectedId: id })
  },
  create(input: BrandInput05F) {
    const bd: Brand05F = {
      ...input,
      id: serviceMode05F ? nid('brand') : crypto.randomUUID(),
      role: 'owner',
      owner: currentAuthor05F(),
      createdAt: BRAND_TODAY,
      updatedAt: BRAND_TODAY,
      files: [],
      versions: [],
      currentId: null,
      draft: null,
    }
    set({ brands: [...state.brands, bd], selectedId: bd.id })
    return bd
  },
  update(id: string, input: BrandInput05F) {
    if (!state.legacyBrief && state.brief?.brandId === id && !rawBrandActions05F.setBrief({ ...state.brief, name: input.name, kind: input.kind, color: input.color })) return false
    patchBrand(id, (bd) => touch({ ...bd, ...input }))
    return true
  },
  remove(id: string) {
    if (!state.legacyBrief && state.brief?.brandId === id && !rawBrandActions05F.setBrief(null)) return false
    const left = state.brands.filter((bd) => bd.id !== id)
    set({ brands: left, selectedId: state.selectedId === id ? (left[0]?.id ?? null) : state.selectedId })
    return true
  },

  addFile(brandId: string, f: RefFile05F) {
    patchBrand(brandId, (bd) => touch({ ...bd, files: [f, ...bd.files] }))
  },
  patchFile(brandId: string, fileId: string, p: Partial<RefFile05F>) {
    patchBrand(brandId, (bd) => ({ ...bd, files: bd.files.map((f) => (f.id === fileId ? { ...f, ...p } : f)) }))
  },
  removeFile(brandId: string, fileId: string) {
    patchBrand(brandId, (bd) => touch({ ...bd, files: bd.files.filter((f) => f.id !== fileId) }))
  },

  /** Starts a manual draft from the current version (or from blank). */
  startDraft(brandId: string) {
    patchBrand(brandId, (bd) => {
      const cur = currentOf(bd)
      const draft: Draft05F = {
        baseId: cur?.id ?? null,
        origin: 'manual',
        pieces: cur?.pieces ?? 0,
        createdAt: `${BRAND_TODAY} ${nowHM()}`,
        style: cur ? cloneStyle(cur.style) : emptyStyle(),
        aiWords: [],
        aiBans: [],
      }
      return { ...bd, draft }
    })
  },
  setDraft(brandId: string, draft: Draft05F | null) {
    patchBrand(brandId, (bd) => ({ ...bd, draft }))
  },
  editDraft(brandId: string, fn: (s: Style05F) => Style05F) {
    patchBrand(brandId, (bd) => (bd.draft ? { ...bd, draft: { ...bd.draft, style: fn(bd.draft.style) } } : bd))
  },
  /** Confirms the draft as the next version and makes it current. */
  publish(brandId: string, note: string, switchP01 = false): Version05F | null {
    const bd = state.brands.find((x) => x.id === brandId)
    if (!bd?.draft) return null
    const v: Version05F = {
      id: serviceMode05F ? nid('ver') : crypto.randomUUID(),
      label: nextLabel(bd),
      createdAt: BRAND_TODAY,
      author: currentAuthor05F(),
      source: bd.draft.origin,
      pieces: bd.draft.pieces,
      note,
      style: cloneStyle(bd.draft.style),
    }
    if (switchP01 && !rawBrandActions05F.setBrief(briefOf05F(bd, v))) return null
    patchBrand(brandId, (x) => touch({ ...x, versions: [v, ...x.versions], currentId: v.id, draft: null }))
    return v
  },
  setCurrent(brandId: string, versionId: string) {
    patchBrand(brandId, (bd) => touch({ ...bd, currentId: versionId }))
  },

  setBrief(brief: BrandBrief05F | null) {
    set({ brief, ...(!serviceMode05F ? { legacyBrief: false } : {}) })
    return true
  },
}

export function briefOf05F(bd: Brand05F, v: Version05F): BrandBrief05F {
  return {
    brandId: bd.id,
    name: bd.name,
    kind: bd.kind,
    color: bd.color,
    version: v.label,
    versionDate: v.createdAt,
    traits: topTraits(v.style),
    words: v.style.words.slice(0, 5),
    rules: v.style.rules.filter((x) => x.on).length,
    bans: v.style.bans.length,
    pieces: v.pieces,
    linkedAt: `${BRAND_TODAY.slice(5).replace('-', '/')} ${nowHM()}`,
  }
}

export function useBrandStore05F() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  )
}

registerDomain05F('brands', { read: () => state, empty: () => ({ brands: [], selectedId: null, brief: null }), load: v => set(v) })
const transaction = !serviceMode05F && typeof window !== 'undefined' ? prototypeSnapshot05F({
  key: BRAND_SNAPSHOT_KEY05F, valid: validBrandSnapshot05F, read: () => state, load: value => { state = value }, notify,
  stage: fn => { staging = true; try { return fn() } finally { staging = false } },
}) : null
const localActions = new Proxy(rawBrandActions05F, { get(target, key: keyof typeof rawBrandActions05F) {
  const fn = target[key]
  if (!transaction) return fn
  return (...args: any[]) => transaction(() => (fn as (...a: any[]) => any)(...args), ['update','remove','setBrief'].includes(key) ? false : null)
} })
export const brandActions05F = cloudActions05F('brands', localActions)

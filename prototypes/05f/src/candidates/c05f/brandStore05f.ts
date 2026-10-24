import { cloudActions05F, registerDomain05F, serviceMode05F } from '../../shared/service05f'
import { currentAuthor05F } from './accountStore05f'
import { readValidated, saveStorage } from '../../shared/storage'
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

/**
 * In-memory store for the P03 prototype (no backend): brand profiles live for the page
 * session; only the brand handed to P01 is mirrored to sessionStorage to survive a reload.
 */
type BrandState05F = { brands: Brand05F[]; selectedId: string | null; brief: BrandBrief05F | null }

const BRIEF_KEY = 'yunbi-v2-p03-brand'

function readBrief(): BrandBrief05F | null {
  return readValidated(BRIEF_KEY, validBrandBrief05F)
}

let state: BrandState05F = {
  brands: initialBrands05F,
  selectedId: initialBrands05F[0].id,
  brief: typeof window === 'undefined' ? null : readBrief(),
}
const listeners = new Set<() => void>()
function set(next: Partial<BrandState05F>) {
  state = { ...state, ...next }
  listeners.forEach((l) => l())
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

const patchBrand = (id: string, fn: (bd: Brand05F) => Brand05F) => set({ brands: state.brands.map((bd) => (bd.id === id ? fn(bd) : bd)) })
const touch = (bd: Brand05F): Brand05F => ({ ...bd, updatedAt: BRAND_TODAY })

export type BrandInput05F = Pick<Brand05F, 'name' | 'kind' | 'color' | 'positioning' | 'audience' | 'intro'>

const rawBrandActions05F = {
  select(id: string | null) {
    set({ selectedId: id })
  },
  create(input: BrandInput05F) {
    const bd: Brand05F = {
      ...input,
      id: nid('brand'),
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
    if (state.brief?.brandId === id && !rawBrandActions05F.setBrief({ ...state.brief, name: input.name, kind: input.kind, color: input.color })) return false
    patchBrand(id, (bd) => touch({ ...bd, ...input }))
    return true
  },
  remove(id: string) {
    if (state.brief?.brandId === id && !rawBrandActions05F.setBrief(null)) return false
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
      id: nid('ver'),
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
    if (!serviceMode05F && !saveStorage('sessionStorage', BRIEF_KEY, brief ? JSON.stringify(brief) : null)) return false
    set({ brief })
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
export const brandActions05F = cloudActions05F('brands', rawBrandActions05F)

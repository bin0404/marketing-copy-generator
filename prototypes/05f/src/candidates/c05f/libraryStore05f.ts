import { channels05F } from './channels05f'
import { cloudActions05F, registerDomain05F, serviceMode05F } from '../../shared/service05f'
import { readValidated, saveStorage } from '../../shared/storage'
import { validLibrary05F } from './storageValidation05f'
import { currentAuthor05F } from './accountStore05f'
import { useSyncExternalStore } from 'react'
import {
  STASH_LIMIT,
  curOf,
  editorOf,
  lid,
  nextVer,
  plain,
  platformKinds05,
  seedEditor05F,
  seedStash05F,
  seedWorks05F,
  short05,
  stamp,
  textOf,
  type Editor05F,
  type LibImage05F,
  type Stash05F,
  type StashKind05F,
  type Work05F,
  type WorkVersion05F,
} from './library05f'

/**
 * Shared P01 ↔ P04 store (prototype, no backend). Works, stash and the P01 editor are mirrored to
 * sessionStorage: they survive a reload in this tab and are gone when the tab closes or on reset.
 */
/** A one-shot message for the page we are navigating to (only that page consumes it). */
export type LibNotice05F = { id: number; text: string; tone: 'ok' | 'warn'; to: 'create' | 'library' }
type LibState05F = { works: Work05F[]; stash: Stash05F[]; editor: Editor05F; notice: LibNotice05F | null; focusId: string | null }

export const LIB_KEY = 'yunbi-v2-p04-library'
// v2: saves are stamped with the real date; tab data stamped with the old fixed day is dropped.
const SCHEMA = 2

function read(): Pick<LibState05F, 'works' | 'stash' | 'editor'> | null {
  return readValidated(LIB_KEY, validLibrary05F)
}

const seed = (): LibState05F => ({ works: seedWorks05F, stash: seedStash05F, editor: seedEditor05F(), notice: null, focusId: null })
let state: LibState05F = { ...seed(), ...(typeof window === 'undefined' ? null : read()) }
const listeners = new Set<() => void>()
function set(next: Partial<LibState05F>, persist = true) {
  const candidate = { ...state, ...next }
  if (persist && !serviceMode05F && !saveStorage('sessionStorage', LIB_KEY, JSON.stringify({ schema: SCHEMA, works: candidate.works, stash: candidate.stash, editor: candidate.editor }))) return false
  state = candidate
  listeners.forEach((l) => l())
  return true
}
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}
let noticeSeq = 0
const patchWork = (id: string, fn: (w: Work05F) => Work05F) => state.works.map((w) => (w.id === id ? fn(w) : w))
const sameText = (a: string[], b: string[]) => a.length === b.length && a.every((t, i) => t === b[i])
const whatOf = (title: boolean, body: boolean) => (title && body ? '标题和正文' : title ? '标题' : body ? '正文' : '内容')

export type Compose05F = { title: string; bodies: string[]; images: LibImage05F[]; platform: string }

const rawLibraryActions05F = {
  toggleFavorite(id: string) {
    const w = state.works.find((x) => x.id === id)
    if (!w) return false
    if (!set({ works: patchWork(id, (x) => ({ ...x, favorite: !x.favorite })) })) return null
    return !w.favorite
  },
  removeWork(id: string) {
    const ed = state.editor
    // P01 keeps what it shows, as an unsaved new draft, instead of silently losing it.
    const editor = ed.workId === id ? { ...ed, workId: null, versionId: null, baseLabel: null, dirty: true, reason: '原作品已删除，当前内容尚未保存', savedAt: null } : ed
    return set({ works: state.works.filter((w) => w.id !== id), editor, focusId: state.focusId === id ? null : state.focusId })
  },
  /** Returns 'ok', 'dup' (same content already stashed) or 'full' (STASH_LIMIT reached). */
  addStash(kind: StashKind05F, payload: { text?: string; image?: LibImage05F }, from: string, workId?: string): 'ok' | 'dup' | 'full' | 'failed' {
    if (state.stash.length >= STASH_LIMIT) return 'full'
    const dup = state.stash.some((s) => s.kind === kind && (kind === 'image' ? s.image?.scene === payload.image?.scene && s.workId === workId : s.text === payload.text))
    if (dup) return 'dup'
    const item: Stash05F = { id: lid('st'), kind, ...payload, ...(payload.image ? { image: { ...payload.image, id: lid('img') } } : {}), from, workId, createdAt: stamp() }
    if (!set({ stash: [item, ...state.stash] })) return 'failed'
    return 'ok'
  },
  removeStash(id: string) {
    return set({ stash: state.stash.filter((s) => s.id !== id) })
  },
  /** Saves the P01 editor: a new version of its work, or a brand-new work (v1). */
  saveEditor(): { work: Work05F; version: WorkVersion05F; created: boolean } | null {
    const ed = state.editor
    const at = stamp()
    const base = ed.workId ? state.works.find((w) => w.id === ed.workId) : undefined
    const editable = base && base.role === 'owner'
    // The editor's reason doubles as the version note, minus its "保存后成为 v4 / 尚未保存" hint.
    const note = ed.reason.replace(/，(保存后|尚未保存).*$/, '') || (ed.origin === 'ai' ? 'AI 生成' : '保存当前编辑')
    const version: WorkVersion05F = {
      id: lid('ver'),
      label: editable ? nextVer(base) : 'v1',
      title: ed.title,
      paragraphs: ed.paragraphs,
      tags: ed.tags,
      images: ed.images,
      savedAt: at,
      author: currentAuthor05F(),
      note,
      origin: ed.origin,
      ...(ed.annotated ? { annotated: true } : {}),
    }
    let work: Work05F
    if (editable) {
      work = { ...base, versions: [version, ...base.versions], currentId: version.id }
    } else {
      work = {
        id: lid('w'),
        platform: ed.platform,
        kind: ed.kind,
        campaign: ed.campaign,
        product: ed.product,
        brand: '山野茶事',
        owner: currentAuthor05F(),
        role: 'owner',
        favorite: false,
        createdAt: at,
        versions: [version],
        currentId: version.id,
      }
    }
    const works = editable ? patchWork(base.id, () => work) : [work, ...state.works]
    if (!set({ works, editor: editorOf(work, version) })) return null
    return { work, version, created: !editable }
  },
  /** Loads a saved version into P01. Restoring is non-destructive: history only changes on the next save. */
  restore(workId: string, versionId: string, asCopy = false) {
    const w = state.works.find((x) => x.id === workId)
    const ver = w?.versions.find((x) => x.id === versionId)
    if (!w || !ver) return false
    const isCurrent = w.currentId === versionId
    let editor: Editor05F
    if (asCopy || w.role !== 'owner') {
      editor = editorOf(w, ver, { workId: null, versionId: null, baseLabel: null, dirty: true, origin: 'restore', savedAt: null, reason: `复制自 ${w.owner}「${short05(ver.title, 10)}」${ver.label}` })
    } else if (isCurrent) {
      editor = editorOf(w, ver)
    } else {
      editor = editorOf(w, ver, { dirty: true, origin: 'restore', reason: `从 ${ver.label} 恢复，保存后成为 ${nextVer(w)}` })
    }
    return set({ editor })
  },
  /**
   * P01 manual edit of the letter's title and body. Only the copy changes (product, images, tags, brand and
   * campaign are kept) and history is untouched until saveEditor appends a new version. False if nothing changed.
   */
  editEditor(title: string, lines: string[]) {
    const ed = state.editor
    const old = textOf(ed.paragraphs)
    const titleChanged = title !== ed.title
    const bodyChanged = !sameText(lines, old)
    if (!titleChanged && !bodyChanged) return false
    // Untouched paragraphs keep their highlight marks; edited ones become plain text.
    const paragraphs = lines.map((t, i) => (old[i] === t ? ed.paragraphs[i] : [{ t }]))
    const w = ed.workId ? state.works.find((x) => x.id === ed.workId) : undefined
    let reason: string
    let detach: Partial<Editor05F> = {}
    if (w && w.role === 'owner') {
      const base = w.versions.find((x) => x.id === ed.versionId)
      const what = whatOf(base ? title !== base.title : titleChanged, base ? !sameText(lines, textOf(base.paragraphs)) : bodyChanged)
      reason = `基于 ${ed.baseLabel} 修改${what}，保存后成为 ${nextVer(w)}`
    } else {
      // A draft (AI run, stash composition, copy of a shared work…) keeps its provenance and accumulates edits.
      const [head, prev = ''] = ed.reason.split(' · 修改')
      const from = w ? `复制自 ${w.owner}「${short05(ed.title, 10)}」${ed.baseLabel}` : head.replace(/，.*$/, '')
      // Never write into someone else's work: a shared work's content becomes a personal draft.
      if (w) detach = { workId: null, versionId: null, baseLabel: null, savedAt: null }
      reason = `${from ? `${from} · ` : ''}修改${whatOf(titleChanged || prev.includes('标题'), bodyChanged || prev.includes('正文'))}，尚未保存到作品库`
    }
    if (!set({ editor: { ...ed, title, paragraphs, annotated: false, dirty: true, origin: 'edit', reason, ...detach } })) return null
    return true
  },
  openComposition(c: Compose05F) {
    const ed = state.editor
    return set({
      editor: {
        ...ed,
        workId: null,
        versionId: null,
        baseLabel: null,
        platform: c.platform,
        kind: platformKinds05[c.platform] ?? ed.kind,
        campaign: '暂存组合',
        title: c.title,
        paragraphs: plain(c.bodies),
        tags: [],
        images: c.images.map((im) => ({ ...im, id: lid('img') })),
        annotated: false,
        dirty: true,
        reason: '由暂存内容组合，尚未保存',
        origin: 'combine',
        savedAt: null,
      },
    })
  },
  saveComposition(c: Compose05F) {
    const at = stamp()
    const version: WorkVersion05F = {
      id: lid('ver'),
      label: 'v1',
      title: c.title,
      paragraphs: plain(c.bodies),
      tags: [],
      images: c.images.map((im) => ({ ...im, id: lid('img') })),
      savedAt: at,
      author: currentAuthor05F(),
      note: '由暂存内容组合',
      origin: 'combine',
    }
    const work: Work05F = {
      id: lid('w'),
      platform: c.platform,
      kind: platformKinds05[c.platform] ?? '种草笔记',
      campaign: '暂存组合',
      product: state.editor.product,
      brand: '山野茶事',
      owner: currentAuthor05F(),
      role: 'owner',
      favorite: false,
      createdAt: at,
      versions: [version],
      currentId: version.id,
    }
    if (!set({ works: [work, ...state.works] })) return null
    return work
  },
  /** P01 finished a generation run: the content is new and not in the library yet. */
  markGenerated(total: number) {
    const ed = state.editor
    return set({ editor: { ...ed, dirty: true, origin: 'ai', reason: `起笔生成 ${total} 篇，尚未保存到作品库` } })
  },
  notify(to: LibNotice05F['to'], text: string, tone: LibNotice05F['tone'] = 'ok') {
    set({ notice: { id: ++noticeSeq, text, tone, to } }, false)
  },
  clearNotice() {
    set({ notice: null }, false)
  },
  focus(id: string | null) {
    set({ focusId: id }, false)
  },
  acceptGenerated(title: string, paragraphs: string[], tags: string[], images?: LibImage05F[], platform?: string, versionLabel?: string) {
    return set({ editor: { ...state.editor, ...(platform ? {platform,kind:channels05F.find(c=>c.name===platform)?.kind ?? state.editor.kind}:{}), workId: null, versionId: null, baseLabel: null, generationVersion: versionLabel, annotated: false, title, paragraphs: plain(paragraphs), tags, ...(images ? {images}: {}), dirty: true, origin: 'ai', reason: '生成结果，尚未保存到作品库', savedAt: null } })
  },
  reset() {
    if (serviceMode05F) return set({ works: [], stash: [], editor: { ...seedEditor05F(), workId:null,versionId:null,baseLabel:null,title:'',paragraphs:[],tags:[],images:[],dirty:true,savedAt:null,reason:'新草稿' } })
    if (!serviceMode05F && !saveStorage('sessionStorage', LIB_KEY, null)) return false
    return set(seed(), false)
  },
}

export function useLibrary05F() {
  return useSyncExternalStore(
    subscribe,
    () => state,
    () => state,
  )
}
export const workOf05F = (works: Work05F[], id: string | null) => (id ? works.find((w) => w.id === id) : undefined)
export const editorWork05F = (s: LibState05F) => workOf05F(s.works, s.editor.workId)
export { curOf }

registerDomain05F('library', {
  read: () => ({ works: state.works, stash: state.stash, editor: state.editor }),
  empty: () => ({ works: [], stash: [], editor: { ...seedEditor05F(), workId: null, versionId: null, baseLabel: null, title: '', paragraphs: [], tags: [], images: [], dirty: true, savedAt: null, reason: '新草稿' } }),
  load: v => set({ ...v, notice: null, focusId: null }, false),
})
export const libraryActions05F = cloudActions05F('library', rawLibraryActions05F, ['notify','clearNotice','focus'])

import type { Brief05F } from './sales05f.ts'
import type { BrandBrief05F } from './brand05f.ts'
import type { Editor05F, Stash05F, Work05F } from './library05f.ts'

const obj = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v)
const str = (v: unknown): v is string => typeof v === 'string'
const num = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 0
const count = (v: unknown) => num(v) && Number.isInteger(v)
const fields = (v: Record<string, unknown>, keys: string[]) => keys.every((k) => str(v[k]))
const list = (v: unknown, check: (v: unknown) => boolean): v is unknown[] => Array.isArray(v) && v.every(check)
const strings = (v: unknown) => list(v, str)
const nullableString = (v: unknown) => v === null || str(v)
const optionalBool = (v: unknown) => v === undefined || typeof v === 'boolean'
const origin = (v: unknown) => ['ai', 'edit', 'restore', 'combine'].includes(v as string)
const uniqueIds = (v: unknown[]) => new Set(v.map((x) => (x as { id: string }).id)).size === v.length
const id = (v: unknown) => str(v) && v.length > 0
const paragraphs = (v: unknown) => list(v, (p) => list(p, (s) => obj(s) && str(s.t) && (s.mark === undefined || s.mark === 'select' || s.mark === 'hl')))
const image = (v: unknown) => obj(v) && id(v.id) && fields(v, ['label', 'ratio']) && ['box', 'desk', 'ice', 'flower'].includes(v.scene as string) && optionalBool(v.expired)
const content = (v: Record<string, unknown>) => str(v.title) && paragraphs(v.paragraphs) && strings(v.tags) && list(v.images, image)
const version = (v: unknown) => obj(v) && id(v.id) && str(v.label) && /^v[1-9]\d*$/.test(v.label) && fields(v, ['savedAt', 'author', 'note']) && content(v) && origin(v.origin) && optionalBool(v.annotated)
const work = (v: unknown) => obj(v) && id(v.id) && fields(v, ['platform', 'kind', 'campaign', 'product', 'brand', 'owner', 'createdAt']) && ['owner', 'viewer'].includes(v.role as string) && typeof v.favorite === 'boolean' && list(v.versions, version) && v.versions.length > 0 && uniqueIds(v.versions) && v.versions.some((x) => (x as { id: string }).id === v.currentId)
const stash = (v: unknown) => obj(v) && id(v.id) && fields(v, ['from', 'createdAt']) && (v.workId === undefined || str(v.workId)) && (v.kind === 'image' ? image(v.image) : (v.kind === 'title' || v.kind === 'body') && str(v.text))
const editor = (v: unknown) => obj(v) && ['workId', 'versionId', 'baseLabel', 'savedAt'].every((k) => nullableString(v[k])) && fields(v, ['platform', 'kind', 'campaign', 'product', 'reason']) && content(v) && typeof v.annotated === 'boolean' && typeof v.dirty === 'boolean' && origin(v.origin)

export function validSalesBrief05F(v: unknown): v is Brief05F {
  return obj(v) && fields(v, ['scope', 'caveat', 'createdAt']) && obj(v.totals) && ['amount', 'qty', 'orders', 'count'].every((k) => num((v.totals as Record<string, unknown>)[k])) && obj(v.top) && str(v.top.name) && num(v.top.share) && list(v.strategies, (s) => obj(s) && fields(s, ['label', 'title', 'fact']))
}
export function validBrandBrief05F(v: unknown): v is BrandBrief05F {
  return obj(v) && fields(v, ['brandId', 'name', 'color', 'version', 'versionDate', 'linkedAt']) && ['主品牌', '子品牌', '合作品牌'].includes(v.kind as string) && strings(v.words) && ['rules', 'bans', 'pieces'].every((k) => count(v[k])) && list(v.traits, (t) => obj(t) && str(t.label) && num(t.value) && t.value <= 100)
}
export function validLibrary05F(v: unknown): v is { schema: 2; works: Work05F[]; stash: Stash05F[]; editor: Editor05F } {
  if (!obj(v) || v.schema !== 2 || !list(v.works, work) || !uniqueIds(v.works) || !list(v.stash, stash) || !uniqueIds(v.stash) || v.stash.length > 30 || !editor(v.editor)) return false
  const ed = v.editor as Editor05F
  if (ed.workId === null) return ed.versionId === null && ed.baseLabel === null
  const w = (v.works as Work05F[]).find((w) => w.id === ed.workId)
  return !!w && w.versions.some((ver) => ver.id === ed.versionId && ver.label === ed.baseLabel)
}

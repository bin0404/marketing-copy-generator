import { canonical, hash, ensure, idOK, integer, object, PLANS, text } from './policy.ts'
import type { Store, User } from './database.ts'
import { validLibrary05F, validSalesBrief05F, validBrandBrief05F } from '../src/candidates/c05f/storageValidation05f.ts'

type Obj = Record<string, unknown>
function obj(v: unknown): Obj { ensure(object(v), 400, 'INVALID_DATA', '数据结构不合法'); return v }
function list(v: unknown, max = 10000): Obj[] {
  ensure(Array.isArray(v) && v.length <= max && v.every(object), 400, 'INVALID_DATA', '列表结构不合法')
  return v as Obj[]
}
function ids(rows: Obj[]) { ensure(rows.every(x => idOK(x.id)) && new Set(rows.map(x => x.id)).size === rows.length, 400, 'INVALID_ID', '对象 ID 重复或不合法') }
const strings = (v: unknown) => Array.isArray(v) && v.length <= 1000 && v.every(x => typeof x === 'string' && x.length <= 16000)
function style(v: unknown) {
  const x = obj(v), traits = obj(x.traits)
  for (const key of ['warm', 'restrained', 'visual', 'pro', 'friendly']) integer(traits[key], 0, 100)
  ensure(strings(x.words), 400, 'INVALID_STYLE', '品牌关键词不合法'); text(x.sample, 16000)
  const rules = list(x.rules, 1000), bans = list(x.bans, 1000); ids(rules); ids(bans)
  for (const r of rules) { text(r.text, 2000); ensure(typeof r.on === 'boolean' && ['ai','manual'].includes(String(r.origin)), 400, 'INVALID_STYLE', '品牌规则不合法') }
  for (const b of bans) { text(b.phrase, 1000); text(b.instead, 1000); text(b.reason, 100) }
}
function preserveHistory(previous: Obj | undefined, next: Obj, author: string) {
  const versions = list(next.versions, 5000); ids(versions)
  const old = previous ? list(previous.versions) : []
  for (const v of old) {
    const now = versions.find(x => x.id === v.id)
    ensure(now && canonical(now) === canonical(v), 409, 'IMMUTABLE_VERSION', '历史版本不可删除或覆盖')
  }
  for (const v of versions) if (!old.some(x => x.id === v.id)) v.author = author
  next.owner = previous?.owner ?? author
  next.role = previous?.role ?? 'owner'
}
function date(v: unknown) {
  ensure(typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(`${v}T00:00:00Z`)) && new Date(`${v}T00:00:00Z`).toISOString().slice(0, 10) === v, 400, 'INVALID_DATE', '经营日期不合法')
}
export function validateState(store: Store, kind: string, previous: unknown, next: unknown, user: User): unknown {
  ensure(['sales','brands','library'].includes(kind), 404, 'NOT_FOUND', '数据类型不存在')
  const x = structuredClone(obj(next)), old = previous ? obj(previous) : null
  ensure(canonical(x).length <= 2_000_000, 413, 'DATA_SIZE', '数据超过单次保存限制')
  if (kind === 'sales') {
    const records = list(x.records), closed = list(x.closed, 5000), products = list(x.products, 5000), categories = list(x.categories, 1000)
    ids(records); ids(products); ids(categories)
    for (const c of categories) { text(c.name, 200); text(c.color, 100) }
    for (const p of products) {
      for (const key of ['name','short','spec']) text(p[key], 200)
      ensure(categories.some(c => c.id === p.cat), 400, 'INVALID_REFERENCE', '商品品类不存在')
      ensure(['price','upo','weight'].every(k => typeof p[k] === 'number' && Number.isFinite(p[k]) && Number(p[k]) >= 0), 400, 'INVALID_PRODUCT', '商品数值不合法')
    }
    for (const r of records) {
      date(r.date); integer(r.qty, 0, 10000000); integer(r.orders, 0, 10000000)
      ensure(typeof r.amount === 'number' && Number.isFinite(r.amount) && r.amount >= 0 && r.amount <= 100000000, 400, 'INVALID_MONEY', '销售金额不合法')
      const cents = Math.round(r.amount * 100)
      ensure(Math.abs(r.amount * 100 - cents) < 0.00001, 400, 'INVALID_MONEY', '销售金额最多两位小数')
      r.amountCents = cents // Canonical money is integer cents; amount remains the legacy display projection.
      ensure(products.some(p => p.id === r.productId), 400, 'INVALID_REFERENCE', '商品不存在')
      ensure(['manual','import','mock'].includes(String(r.source)), 400, 'INVALID_DATA', '销售来源不合法')
    }
    for (const c of closed) { date(c.date); text(c.note, 2000) }
    ensure(x.brief === null || validSalesBrief05F(x.brief), 400, 'INVALID_REFERENCE', '营销摘要结构不合法')
    if (x.importBatches !== undefined) { const batches = list(x.importBatches, 10000); ids(batches); for (const b of batches) { text(b.digest, 100); text(b.createdAt, 100); const existing = old && Array.isArray(old.importBatches) ? old.importBatches.find(p => object(p) && p.id === b.id) : null; b.digest = existing ? obj(existing).digest : hash(canonical(records.filter(r => r.importBatchId === b.id))) } }
  }
  if (kind === 'brands') {
    const brands = list(x.brands, 1000); ids(brands)
    const before = old ? list(old.brands) : []
    // A downgrade does not erase data or prevent editing an existing over-limit portfolio.
    ensure(brands.length <= PLANS[user.tier].brands || brands.every(b => before.some(a => a.id === b.id)), 403, 'BRAND_LIMIT', '当前档位品牌数量已达上限')
    for (const b of brands) {
      for (const key of ['name','kind','color','positioning','audience','intro','createdAt','updatedAt']) text(b[key], 8000)
      ensure(['主品牌','子品牌','合作品牌'].includes(String(b.kind)), 400, 'INVALID_BRAND', '品牌类型不合法')
      const versions = list(b.versions, 5000); ids(versions)
      for (const v of versions) { style(v.style); for (const k of ['id','label','createdAt','author','source','note']) text(v[k], 2000); integer(v.pieces, 0, 1000000) }
      ensure(b.currentId === null || versions.some(v => v.id === b.currentId), 400, 'INVALID_REFERENCE', '品牌版本不存在')
      if (b.draft !== null) { const d = obj(b.draft); style(d.style); ensure(strings(d.aiWords) && strings(d.aiBans), 400, 'INVALID_DRAFT', '品牌草稿不合法') }
      const files = list(b.files, 1000); ids(files)
      for (const f of files) { for (const k of ['name','kind','platform','uploadedAt','status']) text(f[k], 1000); integer(f.pieces, 0, 1000000); integer(f.chars, 0, 10000000); ensure(typeof f.included === 'boolean', 400, 'INVALID_FILE', '参考文件不合法'); if (f.text !== undefined) text(f.text, 200000) }
      preserveHistory(before.find(a => a.id === b.id), b, user.nickname)
    }
    ensure(x.selectedId === null || brands.some(b => b.id === x.selectedId), 400, 'INVALID_REFERENCE', '选中品牌不存在')
    ensure(x.brief === null || validBrandBrief05F(x.brief), 400, 'INVALID_REFERENCE', '品牌引用不合法')
    if (x.brief) {
      const ref = obj(x.brief), b = brands.find(b => b.id === ref.brandId)
      ensure(b && list(b.versions).some(v => v.label === ref.version), 403, 'INVALID_REFERENCE', '只能关联自己的已发布品牌版本')
      if (old?.brief && obj(old.brief).brandId === ref.brandId && obj(old.brief).version === ref.version) x.brief = old.brief
    }
  }
  if (kind === 'library') {
    ensure(validLibrary05F({ ...x, schema: 2 }), 400, 'INVALID_LIBRARY', '作品、版本或编辑器数据不合法')
    const works = list(x.works, 10000), before = old ? list(old.works) : []
    for (const w of works) preserveHistory(before.find(a => a.id === w.id), w, user.nickname)
    const checkImages = (images: unknown) => {
      for (const image of list(images, 100)) {
        if (image.assetId !== undefined) ensure(typeof image.assetId === 'string' && store.get('SELECT id FROM assets WHERE owner=? AND id=?', user.id, image.assetId), 403, 'ASSET_OWNER', '不能引用其他账户的图片')
        ensure(image.url === undefined || image.url === `/api/05f/assets/${image.assetId}`, 400, 'ASSET_URL', '图片必须来自受控资产库')
      }
    }
    for (const w of works) for (const v of list(w.versions)) checkImages(v.images)
    checkImages(obj(x.editor).images)
    for (const s of list(x.stash, 30)) { if (s.kind === 'image') checkImages([s.image]); if (s.workId !== undefined) ensure(works.some(w => w.id === s.workId) || before.some(w => w.id === s.workId) || (old && list(old.stash,30).some(a => a.id === s.id && a.workId === s.workId)), 400, 'INVALID_REFERENCE', '暂存来源作品不存在') }
  }
  return x
}

export function ownedResource(store: Store, owner: string, kind: string, id: string) {
  ensure(['brands','library'].includes(kind), 404, 'NOT_FOUND', '资源不存在')
  const value = store.state(owner, kind).value
  const rows = value && object(value) ? value[kind === 'brands' ? 'brands' : 'works'] : []
  const item = Array.isArray(rows) ? rows.find(x => object(x) && x.id === id) : null
  ensure(item, 404, 'NOT_FOUND', '资源不存在或不属于当前账户')
  return item as Obj
}

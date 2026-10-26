// Author: 李斌. Validate complete local snapshots before accepting any part.
import type { Brand05F, BrandBrief05F } from './brand05f'
import { topTraits } from './brand05f'
import type { SaleRecord, ClosedDay, Brief05F, Product05F, Category05F } from './sales05f'
import { validBrandBrief05F, validSalesBrief05F } from './storageValidation05f'
export type SalesSnapshot05F = { records: SaleRecord[]; closed: ClosedDay[]; brief: Brief05F | null; importBatches?: {id:string;digest:string;createdAt:string}[]; products: Product05F[]; categories: Category05F[] }
export type BrandSnapshot05F = { brands: Brand05F[]; selectedId: string | null; brief: BrandBrief05F | null; legacyBrief?: boolean }
const obj = (v: any) => !!v && typeof v === 'object' && !Array.isArray(v)
const str = (v: any) => typeof v === 'string' && v.length <= 100000
const id = (v: any) => str(v) && v.length > 0 && v.length <= 200 && !['__proto__','constructor','prototype'].includes(v)
const number = (v: any) => Number.isFinite(v) && v >= 0
const count = (v: any) => Number.isSafeInteger(v) && v >= 0
const fields = (v: any, keys: string[]) => keys.every(k => str(v[k]))
const list = (v: any, test: (x: any) => boolean, max = 10000) => Array.isArray(v) && v.length <= max && v.every(test)
const unique = (v: any[], key = 'id') => new Set(v.map(x => x[key])).size === v.length
const date = (v: any) => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(v)) && new Date(v).toISOString().slice(0,10) === v
export function validSalesSnapshot05F(v: unknown): v is SalesSnapshot05F {
  const s = v as any
  if (!obj(s) || !list(s.categories, c => obj(c) && id(c.id) && fields(c,['name','color']) && (c.custom === undefined || typeof c.custom === 'boolean'),1000) || !unique(s.categories)) return false
  const cats = new Set(s.categories.map((c: any) => c.id))
  if (!list(s.products, p => obj(p) && id(p.id) && fields(p,['name','short','spec']) && cats.has(p.cat) && ['price','upo','weight'].every(k => number(p[k])) && p.upo > 0 && (p.custom === undefined || typeof p.custom === 'boolean'),1000) || !unique(s.products)) return false
  const products = new Set(s.products.map((p: any) => p.id))
  const batches = s.importBatches ?? []
  if (!list(batches, b => obj(b) && id(b.id) && id(b.digest) && str(b.createdAt)) || !unique(batches) || !unique(batches,'digest')) return false
  const batchIds = new Set(batches.map((b: any) => b.id))
  return list(s.records, r => obj(r) && id(r.id) && date(r.date) && products.has(r.productId) && count(r.qty) && count(r.orders) && r.orders <= r.qty && number(r.amount) && ['mock','manual','import'].includes(r.source) && (r.importBatchId === undefined || batchIds.has(r.importBatchId))) && unique(s.records)
    && list(s.closed, c => obj(c) && date(c.date) && str(c.note)) && unique(s.closed,'date')
    && (s.brief === null || validSalesBrief05F(s.brief))
}
function style(s: any): boolean {
  return obj(s) && obj(s.traits) && ['warm','restrained','visual','pro','friendly'].every(k => number(s.traits[k]) && s.traits[k] <= 100)
    && list(s.rules,r => obj(r) && id(r.id) && str(r.text) && typeof r.on === 'boolean' && ['ai','manual'].includes(r.origin)) && unique(s.rules)
    && list(s.words,str) && list(s.bans,b => obj(b) && id(b.id) && fields(b,['phrase','instead']) && ['广告法','功效宣称','语气不符','平台规范'].includes(b.reason)) && unique(s.bans) && str(s.sample)
}
function brand(b: any): boolean {
  if (!obj(b) || !id(b.id) || !fields(b,['name','color','positioning','audience','intro','owner','createdAt','updatedAt']) || !['主品牌','子品牌','合作品牌'].includes(b.kind) || !['owner','viewer'].includes(b.role)) return false
  if (!list(b.files,f => obj(f) && id(f.id) && fields(f,['name','platform','uploadedAt']) && ['txt','md','docx','pdf','paste'].includes(f.kind) && count(f.pieces) && count(f.chars) && ['parsing','ready','failed'].includes(f.status) && typeof f.included === 'boolean' && (f.error === undefined || str(f.error)) && (f.text === undefined || str(f.text)) && (f.simulated === undefined || typeof f.simulated === 'boolean')) || !unique(b.files)) return false
  if (!list(b.versions,v => obj(v) && id(v.id) && id(v.label) && fields(v,['createdAt','author','note']) && ['ai','manual','restore'].includes(v.source) && count(v.pieces) && style(v.style)) || !unique(b.versions) || !unique(b.versions,'label')) return false
  const ids = new Set(b.versions.map((v: any) => v.id))
  const d = b.draft
  return (b.currentId === null || ids.has(b.currentId)) && (d === null || obj(d) && (d.baseId === null || ids.has(d.baseId)) && ['ai','manual'].includes(d.origin) && count(d.pieces) && str(d.createdAt) && style(d.style) && list(d.aiWords,str) && list(d.aiBans,str))
}
export function validBrandSnapshot05F(v: unknown): v is BrandSnapshot05F {
  const s = v as any
  if (!obj(s) || !list(s.brands,brand,100) || !unique(s.brands) || !(s.selectedId === null || s.brands.some((b: any) => b.id === s.selectedId)) || !(s.legacyBrief === undefined || typeof s.legacyBrief === 'boolean')) return false
  if (s.brief === null) return !s.legacyBrief
  if (!validBrandBrief05F(s.brief)) return false
  const b = s.brands.find((b: any) => b.id === s.brief.brandId)
  // Only the first legacy import may retain a detached historical summary; it is never a current brand.
  if (s.legacyBrief) return true
  const version = b?.versions.find((v: any) => v.label === s.brief.version && v.createdAt === s.brief.versionDate)
  if (!version || s.brief.name !== b.name || s.brief.kind !== b.kind || s.brief.color !== b.color) return false
  return JSON.stringify(s.brief.traits) === JSON.stringify(topTraits(version.style)) && JSON.stringify(s.brief.words) === JSON.stringify(version.style.words.slice(0,5)) && s.brief.rules === version.style.rules.filter((r: any) => r.on).length && s.brief.bans === version.style.bans.length && s.brief.pieces === version.pieces
}

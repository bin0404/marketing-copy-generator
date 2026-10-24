// Author: 李斌. Approved Issue #9 policy; prices do not enable payment.
import { createHash } from 'node:crypto'
import { creationTextFields05F, creationListFields05F, validateCreationFields05F, imageRatios05F, type CreationFields05F } from '../src/shared/creationInput05f.ts'

export type Tier = 'guest' | 'free' | 'professional' | 'merchant'
export type Gate = 'copy' | 'image' | 'solution'
export const POLICY_VERSION = '05f-2026-10-24'
export const PLANS = {
  guest: { monthCny: 0, yearCny: 0, copy: 2, image: 0, solution: 0, brands: 0 },
  free: { monthCny: 0, yearCny: 0, copy: 30, image: 0, solution: 0, brands: 1 },
  professional: { monthCny: 39, yearCny: 329, copy: 300, image: 25, solution: 12, brands: 3 },
  merchant: { monthCny: 99, yearCny: 899, copy: 1000, image: 60, solution: 40, brands: 10 },
} as const
export class ServiceError extends Error {
  status: number
  code: string
  constructor(status: number, code: string, message: string) {
    super(message); this.status = status; this.code = code
  }
}
export function ensure(condition: unknown, status: number, code: string, message: string): asserts condition {
  if (!condition) throw new ServiceError(status, code, message)
}
export const hash = (value: string | Buffer) => createHash('sha256').update(value).digest('hex')
export function canonical(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canonical).join(',')}]`
  if (value && typeof value === 'object') return `{${Object.entries(value).sort(([a], [b]) => a.localeCompare(b)).map(([k, v]) => `${JSON.stringify(k)}:${canonical(v)}`).join(',')}}`
  return JSON.stringify(value) ?? 'null'
}
export function period(now: number, daily: boolean) {
  const d = new Date(now + 8 * 3600_000)
  const y = d.getUTCFullYear(), m = d.getUTCMonth(), day = daily ? d.getUTCDate() : 1
  const start = Date.UTC(y, m, day) - 8 * 3600_000
  const end = (daily ? Date.UTC(y, m, day + 1) : Date.UTC(y, m + 1, 1)) - 8 * 3600_000
  return { start, end, key: `${daily ? 'day' : 'month'}:${start}`, resetAt: new Date(end).toISOString() }
}
export const idOK = (value: unknown): value is string => typeof value === 'string' && /^[\w-]{1,120}$/.test(value)
export const object = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value)
export function text(value: unknown, max = 1000): string {
  ensure(typeof value === 'string' && value.length <= max, 400, 'INVALID_INPUT', '文本格式或长度不合法')
  return value
}
export function integer(value: unknown, min: number, max: number): number {
  ensure(Number.isSafeInteger(value) && Number(value) >= min && Number(value) <= max, 400, 'INVALID_INPUT', '数量不合法')
  return Number(value)
}
export type GenerationInput = CreationFields05F & {
  kind: Gate; prompt: string; count: number; platforms?: string[]; versions?: number
  size?: string; resolution?: string; referenceIds?: string[]; brandId?: string; brandRevision?: string
  marketing?: unknown; context?: unknown
  brandSnapshot?: unknown; targetPlatform?: string; batchVersion?: number
}
export function generationInput(raw: unknown): GenerationInput {
  ensure(object(raw), 400, 'INVALID_INPUT', '请求格式不合法')
  ensure(['copy', 'image', 'solution'].includes(String(raw.kind)), 400, 'INVALID_INPUT', '功能不合法')
  const fieldIssues=validateCreationFields05F({...raw,prompt:raw.prompt===undefined?'':raw.prompt})
  ensure(!fieldIssues.length,400,'INVALID_INPUT',fieldIssues.map(x=>`${x.field}：${x.message}`).join('；'))
  const kind = raw.kind as Gate
  const prompt = text(raw.prompt===undefined?'':raw.prompt, 16000)
  const hasFields=creationTextFields05F.some(k=>typeof raw[k]==='string'&&raw[k].trim())||creationListFields05F.some(k=>Array.isArray(raw[k])&&raw[k].some(x=>typeof x==='string'&&x.trim()))
  ensure(prompt.trim() || hasFields || (kind === 'image' && raw.count === 0), 400, 'INVALID_INPUT', '请输入生成需求')
  const out: GenerationInput = { kind, prompt, count: integer(raw.count, kind === 'image' ? 0 : 1, kind === 'image' ? 9 : 40) }
  if (kind === 'copy' || raw.platforms !== undefined) {
    ensure(Array.isArray(raw.platforms) && raw.platforms.length >= (kind === 'copy' ? 1 : 0) && raw.platforms.length <= 8, 400, 'INVALID_INPUT', '请选择发布平台')
    out.platforms = raw.platforms.map(x => { const platform=text(x,60);ensure(platform.trim(),400,'INVALID_INPUT','发布平台不能为空');return platform }); out.versions = integer(raw.versions, 1, 5)
    ensure(new Set(out.platforms).size === out.platforms.length && (kind !== 'copy' || out.count === out.platforms.length * out.versions), 400, 'INVALID_INPUT', '平台与版本计量不一致')
  }
  if (kind === 'image') {
    out.size = typeof raw.size === 'string' ? raw.size : '1:1'
    out.resolution = typeof raw.resolution === 'string' ? raw.resolution : '2K'
    ensure((imageRatios05F as readonly string[]).includes(out.size), 400, 'IMAGE_SIZE', '图片比例不受支持')
    ensure(['2K', '4K'].includes(out.resolution), 400, 'IMAGE_RESOLUTION', 'Seedream 4.5 仅支持 2K/4K')
  }
  if (kind === 'image' || raw.referenceIds !== undefined) {
    ensure(raw.referenceIds === undefined || Array.isArray(raw.referenceIds), 400, 'INVALID_INPUT', '参考图格式不合法')
    out.referenceIds = ((raw.referenceIds ?? []) as unknown[]).map(x => { ensure(idOK(x), 400, 'INVALID_INPUT', '参考图 ID 不合法'); return x })
    ensure(out.referenceIds.length <= 14 && new Set(out.referenceIds).size === out.referenceIds.length, 400, 'REFERENCE_LIMIT', '参考图数量不合法')
    ensure(out.size !== 'auto' || out.referenceIds.length > 0, 400, 'REFERENCE_REQUIRED', 'auto 比例需要参考图')
  }
  if (raw.brandId !== undefined) {
    ensure(idOK(raw.brandId) && idOK(raw.brandRevision), 400, 'INVALID_REFERENCE', '品牌引用不合法')
    out.brandId = raw.brandId; out.brandRevision = raw.brandRevision
  }
  for (const key of ['minWords','maxWords'] as const) if(raw[key]!==undefined) out[key]=raw[key] as number
  if(raw.unlimitedWords!==undefined) out.unlimitedWords=raw.unlimitedWords as boolean
  for (const key of creationTextFields05F) if (raw[key] !== undefined) out[key] = text(raw[key], key==='facts'?16000:2000)
  for (const key of creationListFields05F) if (raw[key] !== undefined) {
    ensure(Array.isArray(raw[key]) && raw[key].length <= 100, 400, 'INVALID_INPUT', '创作字段列表不合法')
    out[key] = raw[key].map(value => text(value, 1000))
  }
  if (raw.toneTraits !== undefined) {
    ensure(Array.isArray(raw.toneTraits) && raw.toneTraits.length <= 50, 400, 'INVALID_INPUT', '语气强度格式不合法')
    out.toneTraits = raw.toneTraits.map(value => {
      ensure(object(value), 400, 'INVALID_INPUT', '语气强度格式不合法')
      return { label: text(value.label, 100), value: integer(value.value, 0, 100) }
    })
  }
  if (raw.imageDimensions !== undefined) {
    ensure(object(raw.imageDimensions), 400, 'INVALID_INPUT', '图片尺寸格式不合法')
    out.imageDimensions = { width: integer(raw.imageDimensions.width, 1, 16384), height: integer(raw.imageDimensions.height, 1, 16384) }
  }
  if (raw.platformRequirements !== undefined) {
    ensure(Array.isArray(raw.platformRequirements) && raw.platformRequirements.length <= 8, 400, 'INVALID_INPUT', '平台要求格式不合法')
    out.platformRequirements = raw.platformRequirements.map(value => {
      ensure(object(value), 400, 'INVALID_INPUT', '平台要求格式不合法')
      return { platform: text(value.platform, 60), kind: text(value.kind, 100), length: text(value.length, 100) }
    })
  }
  // Preserve the full user-supplied context; never silently replace it with a template.
  if (raw.context !== undefined) { ensure(canonical(raw.context).length <= 24000, 400, 'INVALID_INPUT', '上下文过长'); out.context = raw.context }
  if (raw.marketing !== undefined) { ensure(canonical(raw.marketing).length <= 12000, 400, 'INVALID_INPUT', '营销摘要过长'); out.marketing = raw.marketing }
  return out
}

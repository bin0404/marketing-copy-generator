import { ApiError } from './errors.ts'
import { charCount } from '../src/lib/format.ts'
export type CopyAction = 'all' | 'title' | 'body' | 'expand' | 'shrink'
export interface CopyInput {
  action: CopyAction; topic: string; keywords: string[]; audience: string; goal: string
  style: string; notes: string; minLen: number; maxLen: number; tags: string[]; title: string; body: string
}
const bad = () => new ApiError(400, 'INVALID_INPUT', '输入格式或长度不合法，请检查后重试。')
export function object(raw: unknown): Record<string, unknown> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw bad()
  return raw as Record<string, unknown>
}
function text(value: unknown, max: number, required = false): string {
  if (typeof value !== 'string' || value.length > max || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2060-\u206f\ufeff]/u.test(value)) throw bad()
  const result = value.trim()
  if (required && !result) throw bad()
  return result
}
function list(raw: unknown, count: number, max: number): string[] {
  if (!Array.isArray(raw) || raw.length > count) throw bad()
  return [...new Set(raw.map(v => text(v, max, true)))]
}
export function copyInput(raw: unknown): CopyInput {
  const v = object(raw)
  if (!['all', 'title', 'body', 'expand', 'shrink'].includes(String(v.action))) throw bad()
  if (!Number.isInteger(v.minLen) || !Number.isInteger(v.maxLen) || Number(v.minLen)<10 || Number(v.maxLen)>300 || Number(v.minLen)>Number(v.maxLen)) throw bad()
  const input: CopyInput = {
    action: v.action as CopyAction, topic: text(v.topic, 200, true), keywords: list(v.keywords, 10, 50),
    audience: text(v.audience, 100, true), goal: text(v.goal, 100, true), style: text(v.style, 100, true),
    notes: text(v.notes, 1000), minLen: Number(v.minLen), maxLen: Number(v.maxLen), tags: list(v.tags, 30, 50),
    title: text(v.title ?? '', 200), body: text(v.body ?? '', 2000),
  }
  const n = charCount(input.body)
  if ((input.action === 'expand' && (!n || n >= input.maxLen)) || (input.action === 'shrink' && n <= input.minLen)) {
    throw new ApiError(400, 'LENGTH_BOUNDARY', '当前正文无法在指定范围内继续扩写或精简。')
  }
  return input
}
export function imageInput(raw: unknown) {
  const v = object(raw)
  if (!Number.isInteger(v.count) || Number(v.count)<0 || Number(v.count)>9) throw bad()
  if (!['1:1', '3:4', '4:3', '16:9'].includes(String(v.ratio))) throw bad()
  if (!['摄影实拍', '扁平插画', '3D 质感', '手绘水彩'].includes(String(v.style))) throw bad()
  return {count: Number(v.count), ratio: String(v.ratio), style: String(v.style),
    title: text(v.title ?? '', 200), body: text(v.body, 2000, Number(v.count)>0), topic: text(v.topic, 200)}
}

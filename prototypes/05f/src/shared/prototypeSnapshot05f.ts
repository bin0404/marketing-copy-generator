// Author: 李斌. Local prototype snapshots only; never a server credential.
import { storageNotice, STORAGE_FAILURE } from './storage'

export const SNAPSHOT_MAX_BYTES05F = 2 * 1024 * 1024
export type Snapshot05F<T> = { schema: 1; revision: number; payload: T }
export function prototypeSnapshot05F<T>(options: {
  key: string; valid: (value: unknown) => value is T
  read: () => T; load: (value: T) => void
  stage: <R>(fn: () => R) => R; notify: () => void
}) {
  let revision = 0, seen = false, accepted = ''
  const read = (): Snapshot05F<T> | null => {
    const raw = window.localStorage.getItem(options.key)
    if (raw === null) {
      if (seen) throw Error('本地快照已被其他窗口移除，已停止保存；请保留数据后重新加载')
      return null
    }
    if (new TextEncoder().encode(raw).length > SNAPSHOT_MAX_BYTES05F) throw Error('本地快照超过容量限制，原文已保留')
    const value = JSON.parse(raw)
    if (value?.schema !== 1 || !Number.isSafeInteger(value.revision) || value.revision < 1 || value.revision < revision || !options.valid(value.payload)) throw Error('本地快照损坏或版本回退，原文已保留；请先导出并修复数据')
    if (seen && value.revision === revision && JSON.stringify(value) !== accepted) throw Error('本地快照版本冲突，原文已保留，未保存')
    return value
  }
  const accept = (snapshot: Snapshot05F<T>) => {
    revision = snapshot.revision; seen = true; accepted = JSON.stringify(snapshot)
    options.stage(() => options.load(snapshot.payload))
  }
  const report = (error: unknown) => storageNotice(error instanceof Error && /本地|浏览器/.test(error.message) ? error.message : STORAGE_FAILURE)
  const restore = () => {
    try { const snapshot = read(); if (snapshot) { accept(snapshot); options.notify() } }
    catch (error) { report(error) }
  }
  restore()
  window.addEventListener('storage', e => {
    if ((!e.storageArea || e.storageArea === window.localStorage) && (e.key === options.key || e.key === null)) restore()
  })
  return async function transaction<R>(operation: () => R, failed: R): Promise<R> {
    try {
      // No unsafe read/write fallback: Web Locks serializes all cooperating tabs.
      if (!globalThis.navigator?.locks) throw Error('当前浏览器不支持安全的跨标签页保存，未保存；请使用安全上下文中的现代浏览器')
      return await navigator.locks.request(options.key, () => {
        const snapshot = read()
        if (snapshot) accept(snapshot)
        const before = structuredClone(options.read())
        let result: R, candidate: T
        try {
          result = options.stage(operation)
          candidate = structuredClone(options.read())
        } finally {
          options.stage(() => options.load(before))
        }
        if (result === null || result === false) return result
        if (!options.valid(candidate)) throw Error('本地数据结构或引用不合法，未保存')
        if (revision === Number.MAX_SAFE_INTEGER) throw Error('本地快照版本已达上限，未保存')
        const next: Snapshot05F<T> = { schema: 1, revision: revision + 1, payload: candidate }
        const raw = JSON.stringify(next)
        if (new TextEncoder().encode(raw).length > SNAPSHOT_MAX_BYTES05F) throw Error('本地快照超过容量限制，未保存')
        window.localStorage.setItem(options.key, raw)
        accept(next); options.notify()
        return result
      })
    } catch (error) { report(error); return failed }
  }
}

/** Read legacy summaries without deleting, rewriting or guessing missing full records. */
export function legacySummary05F<T>(key: string, valid: (v: unknown) => v is T, snapshotKey: string): T | null {
  try {
    if (window.localStorage.getItem(snapshotKey) !== null) return null
    const raw = window.sessionStorage.getItem(key)
    if (raw === null) return null
    const value = JSON.parse(raw)
    if (valid(value)) return value
    throw Error()
  } catch { storageNotice('旧摘要无法读取，原文已保留'); return null }
}

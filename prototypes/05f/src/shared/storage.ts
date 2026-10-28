/** Browser persistence with explicit failure; never publish a saved state before this succeeds. */
export const STORAGE_FAILURE = '保存失败：浏览器存储不可用或空间不足，修改未保存，请重试。'
type Listener = (message: string) => void
const listeners = new Set<Listener>()
const pending = new Set<string>()
let recoverySeq = 0
export function storageNotice(message: string) {
  if (!listeners.size) pending.add(message)
  else listeners.forEach((listener) => listener(message))
}
export function subscribeStorageNotices(listener: Listener) {
  listeners.add(listener)
  if (pending.size) {
    const message = [...pending].join('；')
    pending.clear()
    listener(message)
  }
  return () => { listeners.delete(listener) }
}
export function saveStorage(area: 'sessionStorage' | 'localStorage', key: string, value: string | null): boolean {
  try {
    if (value === null) window[area].removeItem(key)
    else window[area].setItem(key, value)
    return true
  } catch {
    storageNotice(STORAGE_FAILURE)
    return false
  }
}
export function readValidated<T>(key: string, valid: (value: unknown) => value is T): T | null {
  let raw: string | null
  try { raw = window.sessionStorage.getItem(key) } catch {
    storageNotice('浏览器存储不可读，已使用默认演示数据。')
    return null
  }
  if (raw === null) return null
  try {
    const value: unknown = JSON.parse(raw)
    if (valid(value)) return value
  } catch { /* Malformed JSON follows the same recovery path as an invalid shape. */ }
  // Keep the original snapshot before removing it. If backup fails, leave the original intact.
  let backedUp = false
  try {
    const recoveryKey = `${key}:recovery:${Date.now()}:${++recoverySeq}`
    window.sessionStorage.setItem(recoveryKey, raw)
    backedUp = true
    window.sessionStorage.removeItem(key)
  } catch { /* Recovery must not prevent the page from opening. */ }
  const label = ({ 'yunbi-v2-p02-brief': '营销参考', 'yunbi-v2-p03-brand': '品牌参考', 'yunbi-v2-p04-library': '作品库' } as Record<string, string>)[key] ?? '本地'
  storageNotice(`${label}数据损坏，已恢复默认演示状态；${backedUp ? '原始内容已在本标签页备份' : '原始内容仍保留，但备份失败，请先导出再保存' }。`)
  return null
}

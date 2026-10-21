import { randomUUID } from 'node:crypto'
import { ApiError, unavailable } from './errors.ts'
export interface State {
  day: string; minute: number; used: number; requests: number; leases: Record<string, number>
}
export interface Store {
  change<T>(key: string, update: (state: State) => {state: State; value: T}): Promise<T>
  enabled(): Promise<boolean>
}
export const emptyState = (): State => ({day: '', minute: 0, used: 0, requests: 0, leases: {}})
export function parseState(raw: unknown): State {
  const v = raw as State
  if (!v || typeof v.day !== 'string' || !Number.isSafeInteger(v.minute) || !Number.isSafeInteger(v.used) || v.used<0 || !Number.isSafeInteger(v.requests) || v.requests<0 || !v.leases || typeof v.leases !== 'object' || Array.isArray(v.leases) || Object.values(v.leases).some(n=>typeof n!=='number' || !Number.isFinite(n))) throw new Error('Invalid quota state')
  return v
}
export class Quota {
  store: Store; daily: number; rpm: number; concurrency: number
  constructor(store: Store, limits: {daily: number; rpm: number; concurrency: number}) {
    this.store=store; this.daily=limits.daily; this.rpm=limits.rpm; this.concurrency=limits.concurrency
  }
  async login(now=Date.now()) {
    await this.store.change('login', old => {
      const minute=Math.floor(now/60000)
      const state={...old, minute, requests: old.minute===minute ? old.requests+1 : 1}
      if (state.requests>20) throw new ApiError(429,'LOGIN_LIMIT','登录尝试过多，请稍后再试。')
      return {state, value: undefined}
    })
  }
  async reserve(now=Date.now()) {
    if (!await this.store.enabled()) throw unavailable()
    return this.store.change('copy', old=> {
      const day=new Date(now+8*3600000).toISOString().slice(0,10)
      const minute=Math.floor(now/60000)
      const state: State={day, minute, used: old.day===day ? old.used : 0,
        requests: old.minute===minute ? old.requests : 0,
        leases: Object.fromEntries(Object.entries(old.leases).filter(([,until])=>until>now))}
      if (state.used>=this.daily) throw new ApiError(429,'DAILY_QUOTA','今日生成配额已用完。')
      if (state.requests>=this.rpm) throw new ApiError(429,'RATE_LIMIT','操作过于频繁，请稍后重试。')
      if (Object.keys(state.leases).length>=this.concurrency) throw new ApiError(429,'BUSY','生成任务繁忙，请稍后重试。')
      const id=randomUUID(); state.leases[id]=now+120000; state.used++; state.requests++
      return {state,value:id}
    })
  }
  async release(id: string) {
    await this.store.change('copy', state=> { delete state.leases[id]; return {state,value:undefined} })
  }
}

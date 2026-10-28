import type { ServerMembership05F } from './membershipView05f'
import type { CreationQuantity05F } from './creationEstimate05f'
import { storageNotice } from './storage'
export const serviceMode05F = import.meta.env?.VITE_05F_SERVER === 'true'
export type Entitlement05F = { user: { id: string; tier: 'guest'|'free'|'professional'|'merchant'; nickname: string; contact: string|null; profile: Record<string,string>; since: number; expiresAt: number|null }; gates: Record<'copy'|'image'|'solution',{limit:number;used:number;reserved:number;remaining:number;resetAt:string;daily:boolean}>; plan: {monthCny:number;yearCny:number;brands:number}; csrf?:string }
let session: Entitlement05F | null = null, csrf = ''
let identityRevision = 0
const boundaries = new Set<()=>void>()
export function onIdentityBoundary05F(fn:()=>void) { boundaries.add(fn); return () => { boundaries.delete(fn) } }
export const accountRevision05F = () => identityRevision
export function subscribeAccount05F(fn:()=>void) { const off=onAccount05F(fn), boundary=onIdentityBoundary05F(fn);return ()=>{off();boundary()} }
function invalidateIdentity05F() { identityRevision++;session=null;boundaries.forEach(fn=>fn()) }
const accounts = new Set<(value:Entitlement05F)=>void>()
type Domain = { read:()=>unknown; load:(value:any)=>void; empty:()=>unknown }
const domains = new Map<string,Domain>(), revisions = new Map<string,number>()
let queue: Promise<unknown> = Promise.resolve()
export function registerDomain05F(name:string,domain:Domain) { domains.set(name,domain); if(serviceMode05F) domain.load(domain.empty()) }
export function onAccount05F(fn:(value:Entitlement05F)=>void) { accounts.add(fn); if(session) fn(session); return () => { accounts.delete(fn) } }
export const serverAccount05F = () => session
export async function api05F<T = any>(path:string,method='GET',value?:unknown,key?:string,expectedOwner=session?.user.id):Promise<T> {
  const res = await fetch(`/api/05f${path}`,{signal:AbortSignal.timeout(30000),method,credentials:'same-origin',headers:{...(method==='GET'?{}:{'Content-Type':'application/json','X-CSRF-Token':csrf}),...(key?{'Idempotency-Key':key}:{}),...(method!=='GET'&&expectedOwner?{'X-05F-Owner':expectedOwner}:{})},...(value!==undefined?{body:JSON.stringify(value)}:{})})
  const data = await res.json()
  if(!res.ok) { const error = new Error(data.error?.message ?? '服务请求失败，修改未确认保存'); Object.assign(error,{status:res.status,code:data.error?.code}); throw error }
  return data
}
function account(value:Entitlement05F) { session=value; if(value.csrf) csrf=value.csrf; accounts.forEach(fn=>fn(value)) }
export async function refreshEntitlements05F() { const revision=identityRevision; const next=await api05F<Entitlement05F>('/entitlements'); if(revision!==identityRevision)return; if(next.user.id!==session?.user.id) { invalidateIdentity05F(); for(const d of domains.values()) d.load(d.empty()); await hydrate05F() } else account(next) }
export async function hydrate05F() {
  const revision=identityRevision
  const next = await api05F<Entitlement05F>('/session')
  const snapshots = await Promise.all([...domains].map(async ([name,d]) => [name,next.user.tier==='guest'?{rev:0,value:null}:await api05F(`/state/${name}`),d] as const))
  if(revision!==identityRevision)return
  account(next)
  for(const [name,s,d] of snapshots) { revisions.set(name,s.rev); let value=s.value ?? d.empty(); if(next.user.tier==='guest') { try { value=JSON.parse(window.sessionStorage.getItem(`yb05f-guest:${next.user.id}:${name}`) ?? 'null') ?? value } catch { storageNotice('访客草稿损坏，已恢复空草稿') } } d.load(value) }
}
export async function auth05F(kind:'login'|'register'|'logout',value:unknown={}) {
  await queue
  await api05F(`/auth/${kind}`,'POST',value)
  invalidateIdentity05F()
  // Never import the previous browser identity's drafts into a different account.
  for(const d of domains.values()) d.load(d.empty())
  await hydrate05F()
}
export async function profile05F(value:unknown) { account(await api05F('/profile','PUT',value)) }
type CloudActions<T extends Record<string,(...args:any[])=>any>> = { [K in keyof T]: (...args: Parameters<T[K]>) => ReturnType<T[K]> | Promise<ReturnType<T[K]> | null> }
export function cloudActions05F<T extends Record<string,(...args:any[])=>any>>(name:string,actions:T,local:string[]=[]):CloudActions<T> {
  return new Proxy(actions,{get(target,key:string) {
    const fn = target[key]; if(typeof fn!=='function'||!serviceMode05F||local.includes(key)) return fn
    return (...args:unknown[]) => {
      const task = async () => {
        const domain = domains.get(name)!, before=structuredClone(domain.read()), owner=session?.user.id
        try {
          if(!session) throw new Error('服务尚未连接，请刷新重试')
          const result = fn(...args)
          if(result===null || result==='failed') return result
          const candidate=structuredClone(domain.read())
          domain.load(before)
          if(session.user.tier==='guest') {
            // Isolated, tab-local visitor drafts only; never a fake account cloud save.
            window.sessionStorage.setItem(`yb05f-guest:${owner}:${name}`,JSON.stringify(candidate))
            domain.load(candidate); return result
          }
          const saved = await api05F(`/state/${name}`,'PUT',{rev:revisions.get(name)??0,value:candidate},crypto.randomUUID())
          if(session?.user.id!==owner) throw new Error('账户已变化，请刷新')
          revisions.set(name,saved.rev); domain.load(saved.value); return result
        } catch(e) { domain.load(before); storageNotice(e instanceof Error?e.message:'保存失败'); return null }
      }
      const result=queue.then(task,task); queue=result; return result
    }
  }}) as CloudActions<T>
}
// Wrappers are synchronous in the unchanged design preview and awaitable in service mode.
// UI callers always await mutation results; the prototype's synchronous audit API remains compatible.
if(typeof window!=='undefined' && serviceMode05F) window.addEventListener('focus',()=> { void refreshEntitlements05F().catch(()=>storageNotice('账户状态刷新失败，请刷新页面重试')) })

// Prepared for the approved P01/P05 controls; no new visible UI is mounted in this stage.
export async function readMembership05F(expectedOwner:string):Promise<ServerMembership05F> {
  const result=await api05F<ServerMembership05F>('/entitlements')
  if(result.user.id!==expectedOwner||session?.user.id!==expectedOwner)throw new Error('账户已变化，请重新读取权益')
  return result
}
export async function readCreationEstimate05F(quantity:CreationQuantity05F,expectedOwner:string) {
  const result=await api05F('/creation/estimate','POST',quantity,undefined,expectedOwner)
  if(result.owner!==expectedOwner||session?.user.id!==expectedOwner)throw new Error('账户已变化，请重新估算')
  return result
}

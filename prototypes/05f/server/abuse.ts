// Author: 李斌. Operational ceilings, separate from approved per-account entitlements.
import type { Store } from './database.ts'
import { ensure, hash, period, ServiceError } from './policy.ts'
export const ABUSE = Object.freeze({
  api: [1200,12000], jobs: [120,1200], upload: [100,1000], write: [600,6000],
  guestMinute: [60,1200], guestDay: [200,10000], registerHour: [30,1000], loginMinute: [120,1200],
  anonymousUnitsDay: [40,2000],
} as const)
export class AbuseLimit extends ServiceError {
  retryAfter: number
  constructor(code: string, retryAfter: number) { super(429,code,'请求过于频繁，请稍后再试');this.retryAfter=retryAfter }
}
// One conditional write; correct both alone and inside an existing BEGIN IMMEDIATE.
export function consume(store: Store,key: string,limit: number,amount=1,ms=60_000,daily=false,code='ABUSE_RATE_LIMIT') {
  const now=store.clock(), start=daily?period(now,true).start:Math.floor(now/ms)*ms, end=daily?period(now,true).end:start+ms
  ensure(Number.isSafeInteger(amount)&&amount>0&&Number.isSafeInteger(limit)&&limit>0,500,'RATE_CONFIG','Invalid rate limit')
  if(amount>limit)throw new AbuseLimit(code,Math.max(1,Math.ceil((end-now)/1000)))
  const row=store.get(`INSERT INTO limits VALUES(?,?,?) ON CONFLICT(key,period) DO UPDATE SET count=count+excluded.count WHERE count+excluded.count<=? RETURNING count`,key,start,amount,limit)
  if(!row)throw new AbuseLimit(code,Math.max(1,Math.ceil((end-now)/1000)))
}
export function pair(store: Store,scope: string,source: string,limits: readonly [number,number],amount=1,ms=60_000,daily=false,code='ABUSE_RATE_LIMIT') {
  consume(store,`abuse:${scope}:source:${hash(source)}`,limits[0],amount,ms,daily,code)
  consume(store,`abuse:${scope}:global`,limits[1],amount,ms,daily,code)
}
export function requestLimit(store: Store,source: string,scope: 'api'|'jobs'|'upload'|'write') {
  store.transaction(()=>pair(store,scope,source,ABUSE[scope]))
}
// Deliberate release gate: no production contact verification exists in C-B1.
export function assertProviderMode(live: boolean,mock: boolean,production: boolean) {
  if(mock&&(live||production))throw new Error('Mock is restricted to local non-production mode')
  if(live)throw new Error('CONTACT_VERIFICATION_REQUIRED: paid providers remain unavailable pending C02 and release approval')
}

// Author: 李斌. Exact peers + exact topology, never an unconditional left-most XFF.
import { isIP } from 'node:net'
import type { IncomingMessage } from 'node:http'
import { ensure } from './policy.ts'

export function canonicalIP(value: string): string {
  ensure(typeof value === 'string' && value.length <= 64 && !/[\s%\[\]]/.test(value),400,'CLIENT_ADDRESS','请求来源不匹配')
  const family = isIP(value)
  ensure(family !== 0,400,'CLIENT_ADDRESS','请求来源不匹配')
  if (family === 4) return value
  let v = value.toLowerCase()
  if (v.includes('.')) {
    const i = v.lastIndexOf(':'), octets = v.slice(i+1).split('.').map(Number)
    v = v.slice(0,i+1) + ((octets[0]<<8)|octets[1]).toString(16) + ':' + ((octets[2]<<8)|octets[3]).toString(16)
  }
  const [left,right] = v.split('::'), a = left ? left.split(':') : [], b = right ? right.split(':') : []
  const words = right === undefined ? a : [...a,...Array(8-a.length-b.length).fill('0'),...b]
  const n = words.map(x=>parseInt(x,16))
  if (n.slice(0,5).every(x=>x===0) && n[5]===65535) return `${n[6]>>8}.${n[6]&255}.${n[7]>>8}.${n[7]&255}`
  return n.map(x=>x.toString(16).padStart(4,'0')).join(':')
}
export function networkBucket(ip: string) {
  const normalized = canonicalIP(ip)
  return normalized.includes(':') ? normalized.split(':').slice(0,4).join(':')+'::/64' : normalized
}
export type NetworkIdentity = (req: Pick<IncomingMessage,'socket'|'headers'|'rawHeaders'>) => string
export function networkIdentity(env: { TRUSTED_PROXY?: string; TRUSTED_PROXY_HOPS?: string } = {}): NetworkIdentity {
  const configured = env.TRUSTED_PROXY !== undefined || env.TRUSTED_PROXY_HOPS !== undefined
  let peers = new Set<string>(), hops = 0
  if (configured) {
    ensure(!!env.TRUSTED_PROXY && /^[1-4]$/.test(env.TRUSTED_PROXY_HOPS??''),500,'TRUSTED_PROXY_CONFIG','Invalid trusted proxy configuration')
    const raw = env.TRUSTED_PROXY.split(',')
    ensure(raw.length <= 16 && raw.every(x=>x.trim()),500,'TRUSTED_PROXY_CONFIG','Invalid trusted proxy configuration')
    try { peers = new Set(raw.map(x=>canonicalIP(x.trim()))) } catch { throw new Error('TRUSTED_PROXY_CONFIG: exact IP addresses required') }
    hops = Number(env.TRUSTED_PROXY_HOPS)
  }
  return req => {
    const peer = canonicalIP(req.socket.remoteAddress??'')
    if (!peers.has(peer)) return networkBucket(peer) // Ignore every forwarded header from untrusted peers.
    const counts = new Map<string,number>()
    for(let i=0;i<req.rawHeaders.length;i+=2) { const key=req.rawHeaders[i].toLowerCase();counts.set(key,(counts.get(key)??0)+1) }
    const value = req.headers['x-forwarded-for']
    ensure(counts.get('x-forwarded-for')===1 && !counts.has('forwarded') && !counts.has('x-real-ip') && typeof value==='string' && value.length<=512,400,'PROXY_CHAIN','请求来源不匹配')
    const parts = value.split(',')
    ensure(parts.length===hops && parts.every(x=>x.trim() && !/[\r\n\t]/.test(x)),400,'PROXY_CHAIN','请求来源不匹配')
    const addresses = parts.map(x=>canonicalIP(x.trim()))
    ensure(addresses.slice(1).every(x=>peers.has(x)),400,'PROXY_CHAIN','请求来源不匹配')
    return networkBucket(addresses[0])
  }
}

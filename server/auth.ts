import { createHmac, createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import type { IncomingMessage } from 'node:http'
import type { Config } from './config.ts'
export const sameSecret=(a: string,b: string)=>timingSafeEqual(createHash('sha256').update(a).digest(),createHash('sha256').update(b).digest())
const name=(config: Config)=>config.production?'__Host-mcg':'mcg_session'
const sign=(value: string,key: string)=>createHmac('sha256',key).update(value).digest('base64url')
export function sessionCookie(config: Config, logout=false, now=Date.now()) {
  const payload=`${now}.${randomBytes(16).toString('hex')}`
  const value=logout?'':`${payload}.${sign(payload,config.accessToken)}`
  return `${name(config)}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${logout?0:1800}${config.production?'; Secure':''}`
}
export function authenticated(req: IncomingMessage, config: Config, now=Date.now()) {
  if (!config.accessToken) return false
  const cookie=req.headers.cookie?.split(';').map(s=>s.trim()).find(s=>s.startsWith(name(config)+'='))?.slice(name(config).length+1) ?? ''
  const [time,nonce,signature,...rest]=cookie.split('.')
  if (rest.length || !/^\d{13}$/.test(time ?? '') || !/^[a-f0-9]{32}$/.test(nonce ?? '') || !signature) return false
  const age=now-Number(time)
  return age>=0 && age<1800000 && sameSecret(signature,sign(`${time}.${nonce}`,config.accessToken))
}

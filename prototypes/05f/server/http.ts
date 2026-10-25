// Author: 李斌. Same-origin cookie sessions; browser-provided owner/tier never authorizes.
import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { readFileSync, existsSync, statSync } from 'node:fs'
import { resolve, extname, sep } from 'node:path'
import { networkIdentity, type NetworkIdentity } from './network.ts'
import { requestLimit, AbuseLimit } from './abuse.ts'
import { Store, type Session } from './database.ts'
import { Engine } from './engine.ts'
import { AssetStore } from './assets.ts'
import { ensure, object, ServiceError, text, integer } from './policy.ts'
import { estimateCreation05F, type CreationQuantity05F } from '../src/shared/creationEstimate05f.ts'
import { validateState, ownedResource } from './resources.ts'
async function body(req: IncomingMessage, max = 2_100_000) {
  const chunks: Buffer[] = []; let size = 0
  for await (const part of req) { size += part.length; ensure(size <= max,413,'BODY_SIZE','请求内容过大'); chunks.push(part) }
  try { const v: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8')); ensure(object(v),400,'BODY','请求必须为对象'); return v } catch (e) { if (e instanceof ServiceError) throw e; throw new ServiceError(400,'JSON','请求格式错误') }
}
export function createApp(store: Store, engine: Engine, assets: AssetStore, config: { origin: string; staticDir?: string; network?: NetworkIdentity }) {
  const origin = new URL(config.origin), identify=config.network??networkIdentity()
  ensure(origin.protocol === 'https:' || ['127.0.0.1','localhost','[::1]'].includes(origin.hostname),500,'ORIGIN','非本机服务必须使用 HTTPS')
  const cookie = (s: Session) => `yb05f=${s.token}; HttpOnly; SameSite=Strict; Path=/api/05f; Max-Age=604800${origin.protocol === 'https:' ? '; Secure' : ''}`
  return createServer(async (req,res) => {
    const send = (code: number, value: unknown) => { res.writeHead(code,{'Content-Type':'application/json; charset=utf-8'}); res.end(JSON.stringify(value)) }
    res.setHeader('X-Content-Type-Options','nosniff'); res.setHeader('Cache-Control','no-store'); res.setHeader('Referrer-Policy','no-referrer')
    try {
      const path = new URL(req.url ?? '/',config.origin).pathname, method = req.method ?? 'GET'
      if (!path.startsWith('/api/05f/')) {
        ensure(config.staticDir && method === 'GET',404,'NOT_FOUND','资源不存在')
        const root = resolve(config.staticDir), target = resolve(root, '.' + decodeURIComponent(path))
        ensure(target === root || target.startsWith(root+sep),404,'NOT_FOUND','资源不存在')
        const file = existsSync(target) && statSync(target).isFile() ? target : resolve(root,'index.html')
        const mime: Record<string,string> = { '.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2','.ico':'image/x-icon' }
        res.setHeader('Content-Type',mime[extname(file)] ?? 'application/octet-stream'); res.end(readFileSync(file)); return
      }
      ensure(req.headers.host === origin.host,403,'HOST','服务地址不匹配')
      const mutating = !['GET','HEAD'].includes(method)
      if (mutating) ensure(req.headers.origin === config.origin && req.headers['content-type']?.split(';')[0] === 'application/json',403,'ORIGIN','请求来源不匹配')
      const ip=identify(req)
      requestLimit(store,ip,'api')
      const token = /(?:^|;\s*)yb05f=([^;]+)/.exec(req.headers.cookie ?? '')?.[1] ?? ''
      let session = store.authenticate(token)
      if (path === '/api/05f/session' && method === 'GET') {
        if (!session) { session = store.guest(ip); res.setHeader('Set-Cookie',cookie(session)) }
        send(200,{ csrf:session.csrf,...store.entitlement(session.user.id) }); return
      }
      ensure(session,401,'SESSION_EXPIRED','请刷新后重新登录')
      if (mutating) ensure(req.headers['x-csrf-token'] === session.csrf,403,'CSRF','会话校验失败，请刷新')
      if (mutating && req.headers['x-05f-owner'] !== undefined) ensure(req.headers['x-05f-owner'] === session.user.id,409,'ACCOUNT_CHANGED','账户已变化，原请求未执行；请刷新后重试')
      const owner = session.user.id
      if(mutating)requestLimit(store,ip,path==='/api/05f/jobs'?'jobs':path==='/api/05f/assets'?'upload':'write')
      const input = mutating ? await body(req,path === '/api/05f/assets' ? 14_000_000 : 2_100_000) : {}
      if (path === '/api/05f/auth/login' || path === '/api/05f/auth/register') {
        ensure(method === 'POST',405,'METHOD','方法不支持')
        const next = path.endsWith('register') ? store.register(text(input.contact,200),text(input.password,128),text(input.nickname,32),ip) : store.login(text(input.contact,200),text(input.password,128),ip)
        store.logout(token); res.setHeader('Set-Cookie',cookie(next)); send(200,{csrf:next.csrf,...store.entitlement(next.user.id)}); return
      }
      if (path === '/api/05f/auth/logout' && method === 'POST') { store.logout(token); res.setHeader('Set-Cookie',`yb05f=; HttpOnly; SameSite=Strict; Path=/api/05f; Max-Age=0`); send(200,{ok:true}); return }
      if (path === '/api/05f/profile' && method === 'PUT') { ensure(session.user.tier !== 'guest',403,'LOGIN_REQUIRED','请先登录'); store.profile(owner,input); send(200,store.entitlement(owner)); return }
      if (path === '/api/05f/entitlements' && method === 'GET') { send(200,store.entitlement(owner)); return }
      if (path === '/api/05f/creation/estimate' && method === 'POST') {
        try { const current=store.entitlement(owner);send(200,{...estimateCreation05F(input as unknown as CreationQuantity05F,current,owner),timezone:current.timezone,policyVersion:current.policyVersion}) }
        catch(error) { throw new ServiceError(400,'INVALID_ESTIMATE',error instanceof Error?error.message:'数量不合法') }
        return
      }
      const state = /^\/api\/05f\/state\/(sales|brands|library)$/.exec(path)
      if (state) {
        if (method === 'GET') { send(200,store.state(owner,state[1])); return }
        ensure(method === 'PUT',405,'METHOD','方法不支持')
        const key = text(req.headers['idempotency-key'],128); ensure(/^[\w:-]{8,128}$/.test(key),400,'IDEMPOTENCY_REQUIRED','需要幂等键')
        store.rate(`save:${owner}`,240)
        send(200,store.saveState(owner,state[1],integer(input.rev,0,Number.MAX_SAFE_INTEGER),input.value,key,(prev,next,user) => validateState(store,state[1],prev,next,user))); return
      }
      const resource = /^\/api\/05f\/resources\/(brands|library)\/([\w-]+)$/.exec(path)
      if (resource && method === 'GET') { send(200,ownedResource(store,owner,resource[1],resource[2])); return }
      if (path === '/api/05f/jobs' && method === 'POST') { const j = engine.create(owner,text(req.headers['idempotency-key'],128),input,ip); send(202,engine.view(owner,j.id)); return }
      const job = /^\/api\/05f\/jobs\/([\w-]+)(\/cancel)?$/.exec(path)
      if (job) {
        if (method === 'POST' && job[2]) { send(200,engine.cancel(owner,job[1])); return }
        ensure(method === 'GET' && !job[2],405,'METHOD','方法不支持'); send(200,engine.view(owner,job[1])); return
      }
      if (path === '/api/05f/assets' && method === 'POST') {
        ensure(session.user.tier !== 'guest',403,'LOGIN_REQUIRED','请先登录'); store.rate(`upload:${owner}`,20)
        const encoded = text(input.base64,14_000_000); ensure(/^[A-Za-z0-9+/]+={0,2}$/.test(encoded),400,'IMAGE_FORMAT','图片编码不合法')
        const total = Number(store.get('SELECT COALESCE(sum(bytes),0) n FROM assets WHERE owner=?',owner)?.n)
        ensure(total + encoded.length * 3/4 <= 500*1024*1024,413,'ASSET_STORAGE','图片空间已达上限')
        send(201,assets.save(owner,Buffer.from(encoded,'base64'))); return
      }
      const asset = /^\/api\/05f\/assets\/([\w-]+)$/.exec(path)
      if (asset && method === 'GET') { const a = assets.read(owner,asset[1]); res.setHeader('Content-Type',a.mime); res.setHeader('Content-Disposition','inline'); res.end(a.bytes); return }
      throw new ServiceError(404,'NOT_FOUND','接口不存在')
    } catch (error) {
      if(error instanceof AbuseLimit && !res.headersSent)res.setHeader('Retry-After',String(error.retryAfter))
      if (!res.headersSent) send(error instanceof ServiceError ? error.status : 500,{ error:{code:error instanceof ServiceError ? error.code : 'SERVER_ERROR',message:error instanceof ServiceError ? error.message : '服务暂时不可用，修改未确认保存，请重试'} })
      else res.destroy()
    }
  })
}

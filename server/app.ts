import { createServer, type IncomingMessage, type ServerResponse } from 'node:http'
import { readFile } from 'node:fs/promises'
import { resolve, extname } from 'node:path'
import { randomUUID } from 'node:crypto'
import { ApiError, unavailable } from './errors.ts'
import { authenticated, sameSecret, sessionCookie } from './auth.ts'
import { copyInput, imageInput, object } from './validation.ts'
import { Quota } from './quota.ts'
import type { Config } from './config.ts'
import type { createDeepSeek } from './deepseek.ts'

async function json(req: IncomingMessage): Promise<unknown> {
  if (req.headers['content-type']?.split(';')[0] !== 'application/json') throw new ApiError(415,'JSON_REQUIRED','请使用 JSON 请求。')
  if (Number(req.headers['content-length'])>16384) throw new ApiError(413,'TOO_LARGE','请求内容过大。')
  const chunks: Buffer[]=[]; let size=0
  for await (const chunk of req) {
    size+=chunk.length
    if (size>16384) throw new ApiError(413,'TOO_LARGE','请求内容过大。')
    chunks.push(chunk)
  }
  try {return JSON.parse(Buffer.concat(chunks).toString('utf8'))} catch {throw new ApiError(400,'INVALID_JSON','请求格式错误。')}
}
function send(res: ServerResponse, status: number, data: unknown) {
  res.writeHead(status, {'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'})
  res.end(JSON.stringify(data))
}
export function createApp(config: Config, quota: Quota, generate: ReturnType<typeof createDeepSeek>, staticRoot=resolve('dist')) {
  let loginWindow=0
  let loginAttempts=0
  const server=createServer(async (req,res)=> {
    const requestId=randomUUID()
    res.setHeader('X-Request-Id',requestId)
    res.setHeader('X-Content-Type-Options','nosniff')
    res.setHeader('Referrer-Policy','no-referrer')
    res.setHeader('X-Frame-Options','DENY')
    res.setHeader('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; object-src 'none'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'")
    if(config.production) res.setHeader('Strict-Transport-Security','max-age=31536000')
    try {
      const path=new URL(req.url ?? '/', 'http://internal').pathname
      if(req.method==='GET' && path==='/api/health') return send(res,200,{ok:true})
      if(req.method==='GET' && path==='/api/status') return send(res,200,{
        authenticated:authenticated(req,config), copyConfigured:!!(config.enabled && config.modelVerified && config.apiKey && config.accessToken),
        imagesEnabled:false, imageReason:'CogView-3-Flash 免费功能限非商业个人研究学习，营销用途需取得明确商用授权，图片生成已暂停。',
      })
      if(path.startsWith('/api/')) {
        if(req.method!=='POST') throw new ApiError(405,'METHOD_NOT_ALLOWED','请求方法不支持。')
        // Exact configured origin plus a custom header prevents form-based CSRF; no permissive CORS.
        if(req.headers.origin!==config.origin || req.headers['x-mcg-request']!=='1') throw new ApiError(403,'ORIGIN_DENIED','请求来源不合法。')
        if(path==='/api/session') {
          const minute=Math.floor(Date.now()/60000)
          if(minute!==loginWindow) {loginWindow=minute;loginAttempts=0}
          if(++loginAttempts>20) throw new ApiError(429,'LOGIN_LIMIT','登录尝试过多，请稍后再试。')
          await quota.login()
          const raw=object(await json(req))
          if(typeof raw.token!=='string' || raw.token.length>256 || !config.accessToken || !sameSecret(raw.token,config.accessToken)) throw new ApiError(401,'UNAUTHORIZED','访问凭证无效。')
          res.setHeader('Set-Cookie',sessionCookie(config)); return send(res,200,{ok:true})
        }
        if(!authenticated(req,config)) throw new ApiError(401,'UNAUTHORIZED','请先输入管理员提供的访问凭证。')
        if(path==='/api/logout') {res.setHeader('Set-Cookie',sessionCookie(config,true)); return send(res,200,{ok:true})}
        if(path==='/api/images/generate') {
          const input=imageInput(await json(req))
          if(input.count===0) return send(res,200,{images:[]})
          throw new ApiError(503,'IMAGES_NOT_VERIFIED','CogView-3-Flash 免费功能限非商业个人研究学习，营销用途尚未获得商用授权，暂不调用图片服务。')
        }
        if(path==='/api/copy/generate') {
          const input=copyInput(await json(req))
          if(!config.enabled || !config.modelVerified || !config.apiKey || !config.accessToken) throw unavailable()
          const lease=await quota.reserve()
          try {
            // Recheck the shared kill switch immediately before calling the paid provider.
            if(!await quota.store.enabled()) throw unavailable()
            return send(res,200,await generate(input))
          } finally {
            // A release failure must not mask a successful response or expose SDK errors. Lease expires safely.
            try {await quota.release(lease)} catch {console.error(JSON.stringify({requestId,code:'QUOTA_RELEASE_FAILED'}))}
          }
        }
        throw new ApiError(404,'NOT_FOUND','接口不存在。')
      }
      if(req.method!=='GET' && req.method!=='HEAD') throw new ApiError(405,'METHOD_NOT_ALLOWED','请求方法不支持。')
      if(path!=='/' && path!=='/favicon.svg' && !/^\/assets\/[A-Za-z0-9_.-]+\.(js|css)$/.test(path)) throw new ApiError(404,'NOT_FOUND','页面不存在。')
      const file=resolve(staticRoot,path==='/'?'index.html':path.slice(1))
      let content: Buffer
      try {content=await readFile(file)} catch {throw new ApiError(404,'NOT_FOUND','前端尚未构建或资源不存在。')}
      const mime: Record<string,string>={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml'}
      res.writeHead(200,{'Content-Type':mime[extname(file)] ?? 'application/octet-stream','Cache-Control':path.startsWith('/assets/')?'public, max-age=31536000, immutable':'no-cache'})
      res.end(req.method==='HEAD'?undefined:content)
    } catch(error) {
      const known=error instanceof ApiError
      const status=known?error.status:503
      const code=known?error.code:'SERVICE_UNAVAILABLE'
      // Never log request bodies, raw provider/SDK errors, headers, credentials, or generated content.
      if(!known) console.error(JSON.stringify({requestId,code}))
      if(status===429) res.setHeader('Retry-After','60')
      if(!res.headersSent && !res.destroyed) send(res,status,{error:{code,message:known?error.message:'服务暂不可用，请稍后重试。',requestId}})
    }
  })
  server.requestTimeout=10000; server.headersTimeout=10000; server.timeout=45000; server.keepAliveTimeout=5000; server.maxRequestsPerSocket=100
  return server
}

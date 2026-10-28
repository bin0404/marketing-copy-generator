// Author: 李斌. Loopback-only policy simulator, NOT a production server/deployment tool.
import http from 'node:http'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join,extname} from 'node:path'
import {inventory,sha} from './static-demo-audit-lib.mjs'

export const policyHeaders={
 'Content-Security-Policy':"default-src 'none'; base-uri 'none'; object-src 'none'; frame-ancestors 'none'; frame-src 'none'; form-action 'none'; script-src 'self'; script-src-attr 'none'; style-src 'self' https://fonts.googleapis.com; style-src-elem 'self' https://fonts.googleapis.com; style-src-attr 'unsafe-inline'; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; media-src 'self' data: blob:; connect-src 'none'; worker-src 'self'; manifest-src 'none'",
 'X-Content-Type-Options':'nosniff',
 'Referrer-Policy':'no-referrer',
 'X-Frame-Options':'DENY',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=(), payment=()',
 'X-DNS-Prefetch-Control':'off',
 'X-Robots-Tag':'noindex, nofollow',
}
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8'}
export async function startStaticHost(dist) {
 const rows=inventory(dist)
 // Only the reviewed five-file output; no arbitrary directory serving or request-time file reads.
 assert.equal(rows.length,6,'HOST_UNREVIEWED_FILE_COUNT')
 assert.deepEqual(rows.flatMap(r=>r.findings),[],'HOST_UNSAFE_BUILD')
 assert.equal(rows.filter(r=>/^assets\/index-[A-Za-z0-9_-]+\.(?:js|css)$/.test(r.path)).length,2)
 assert.equal(rows.filter(r=>/^assets\/zipWorker05f-[A-Za-z0-9_-]+\.js$/.test(r.path)).length,1)
 for(const name of ['index.html','favicon.svg','robots.txt'])assert.ok(rows.some(r=>r.path===name))
 const files=new Map(rows.map(r=>{const bytes=readFileSync(join(dist,r.path));assert.equal(sha(bytes),r.sha256);return ['/'+r.path,{bytes,type:types[extname(r.path)],etag:'"'+r.sha256+'"',immutable:/^assets\//.test(r.path)}]}))
 const html=files.get('/index.html').bytes.toString();assert.ok(!/<script(?![^>]*\bsrc=)/i.test(html),'HOST_INLINE_SCRIPT_REVIEW_REQUIRED')
 let port
 const server=http.createServer({maxHeaderSize:8192},(req,res)=>{
  for(const [k,v]of Object.entries(policyHeaders))res.setHeader(k,v)
  res.setHeader('Cache-Control','no-store')
  const fail=(status,code)=>{const b=Buffer.from(code+'\n');res.writeHead(status,{'Content-Type':'text/plain; charset=utf-8','Content-Length':b.length});res.end(req.method==='HEAD'?undefined:b)}
  const host=req.headers.host,hosts=[`127.0.0.1:${port}`,`localhost:${port}`]
  if(req.rawHeaders.filter((v,i)=>i%2===0&&v.toLowerCase()==='host').length!==1||!hosts.includes(host))return fail(403,'HOST_DENIED')
  // Forwarded headers never change the authority. Reject foreign or opaque browser origins.
  if(req.headers.origin&&req.headers.origin!==`http://${host}`||req.headers['sec-fetch-site']==='cross-site')return fail(403,'ORIGIN_DENIED')
  if(!['GET','HEAD'].includes(req.method)){res.setHeader('Allow','GET, HEAD');return fail(405,'METHOD_DENIED')}
  if(req.headers['transfer-encoding']||req.headers['content-length']&&req.headers['content-length']!=='0')return fail(400,'BODY_DENIED')
  const raw=req.url??''
  // No decoding/normalizing before rejection: current build URLs are ASCII and require no escapes.
  if(raw.length>2048||!raw.startsWith('/')||/[%\\#\x00-\x20\x7f-\uffff]/.test(raw)||raw.includes('//'))return fail(400,'PATH_DENIED')
  const path=raw.split('?')[0]
  if(path.split('/').some(x=>x==='.'||x==='..'))return fail(400,'PATH_DENIED')
  const file=files.get(path==='/'?'/index.html':path)
  if(!file)return fail(404,'NOT_FOUND')
  res.setHeader('Content-Type',file.type);res.setHeader('ETag',file.etag)
  res.setHeader('Cache-Control',file.immutable?'public, max-age=31536000, immutable':'no-cache')
  if(req.headers['if-none-match']===file.etag){res.writeHead(304);return res.end()}
  res.setHeader('Content-Length',file.bytes.length);res.writeHead(200);res.end(req.method==='HEAD'?undefined:file.bytes)
 })
 server.requestTimeout=5000;server.headersTimeout=5000;server.keepAliveTimeout=1000;server.maxRequestsPerSocket=100
 server.on('connect',(_req,socket)=>socket.end('HTTP/1.1 405 Method Not Allowed\r\nCache-Control: no-store\r\nContent-Length: 0\r\nConnection: close\r\n\r\n'))
 server.on('upgrade',(_req,socket)=>socket.end('HTTP/1.1 405 Method Not Allowed\r\nCache-Control: no-store\r\nContent-Length: 0\r\nConnection: close\r\n\r\n'))
 server.on('clientError',(_err,socket)=>socket.end('HTTP/1.1 400 Bad Request\r\nCache-Control: no-store\r\nContent-Length: 0\r\nConnection: close\r\n\r\n'))
 await new Promise((ok,fail)=>{server.once('error',fail);server.listen(0,'127.0.0.1',ok)});port=server.address().port
 return {httpServer:server,origin:`http://127.0.0.1:${port}`,files:rows,close:()=>new Promise(r=>{server.close(r);server.closeAllConnections()})}
}

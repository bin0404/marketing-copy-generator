// Author: 李斌. Real raw HTTP requests against the reviewed dist; synthetic attack paths only.
import assert from 'node:assert/strict'
import test from 'node:test'
import http from 'node:http'
import net from 'node:net'
import {resolve,join} from 'node:path'
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,cpSync,symlinkSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {startStaticHost,policyHeaders} from './static-host-gb4-fixture.mjs'
import {sha} from './static-demo-audit-lib.mjs'
const dist=resolve(process.env.STATIC_DIST),out=resolve(process.env.STATIC_SAFE_DIR)
mkdirSync(out,{recursive:true})
const host=await startStaticHost(dist),port=host.httpServer.address().port,results=[],observations=[]
function request(path,method='GET',headers={}){return new Promise((ok,fail)=>{const r=http.request({hostname:'127.0.0.1',port,path,method,headers},s=>{const parts=[];s.on('data',b=>parts.push(b));s.on('end',()=>{const bytes=Buffer.concat(parts);observations.push({path,method,status:s.statusCode,contentType:s.headers['content-type'],cacheControl:s.headers['cache-control'],bodySha256:sha(bytes),setCookie:!!s.headers['set-cookie']});ok({status:s.statusCode,headers:s.headers,bytes})})});r.on('error',fail);r.end()})}
const run=async(name,fn)=>{await fn();results.push({name,status:'PASS'})}
test('loopback host policy against real static output',async()=>{
try {
 await run('H01 all five original bytes, MIME, HEAD and security headers',async()=>{
  const mime={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',svg:'image/svg+xml',txt:'text/plain; charset=utf-8'}
  for(const f of host.files){const r=await request('/'+f.path),h=await request('/'+f.path,'HEAD');assert.equal(r.status,200);assert.equal(h.status,200);assert.equal(h.bytes.length,0);assert.equal(sha(r.bytes),f.sha256);assert.equal(r.headers['content-type'],mime[f.path.split('.').pop()]);assert.ok(!r.headers['set-cookie']);assert.ok(!r.headers['server']&&!r.headers['x-powered-by']);for(const [k,v]of Object.entries(policyHeaders))assert.equal(r.headers[k.toLowerCase()],v)}
 })
 await run('H02 API auth payments and unknown pages never receive SPA HTML',async()=>{
  for(const p of ['/api','/api/05f','/api/05f/','/api/05f/session','/api/05f/auth/register','/api/05f/auth/login','/api/05f/assets','/api/05f/orders','/api/05f/payments','/api/05f/auth/verify','/auth','/auth/login','/payments','/payments/create','/login','/orders','/fusion/studio','/missing-page','/assets/missing.js']){
   for(const method of ['GET','HEAD']){const r=await request(p,method);assert.equal(r.status,404,p);assert.match(r.headers['content-type'],/text\/plain/);assert.equal(r.headers['cache-control'],'no-store');assert.ok(!r.bytes.includes(Buffer.from('<!doctype')))}
  }
 })
 await run('H03 raw traversal encoding and normalization ambiguities rejected',async()=>{
  for(const p of ['/../index.html','/assets/../index.html','/./index.html','//index.html','/%2e%2e/.env','/%252e%252e/.env','/%2fapi/05f','/%61pi/05f','/%5c../index.html','/%00','/%zz','/index.html%3f','/index.html#fragment','/assets\\..\\index.html','http://synthetic.invalid/','/index.html?x=%252e'])assert.ok([400,404].includes((await request(p)).status),p)
 })
 await run('H04 hidden backups sources session database and map paths denied',async()=>{
  for(const p of ['/.env','/.env.production','/.git/config','/.data/05f.sqlite','/server/start.ts','/src/main.tsx','/package.json','/pnpm-lock.yaml','/index.html.bak','/assets/index.js.map','/evidence/log.txt','/backup.zip','/index.html/','/INDEX.HTML','/robots.txt~'])assert.equal((await request(p)).status,404,p)
 })
 await run('H05 unknown Host denied even with spoofed forwarding headers',async()=>{
  for(const Host of ['synthetic.invalid',`127.0.0.1:${port+1}`,`localhost.evil.invalid:${port}`,`user@localhost:${port}`,'[::1]'])assert.equal((await request('/','GET',{Host,'X-Forwarded-Host':`127.0.0.1:${port}`,Forwarded:`host=127.0.0.1:${port}`})).status,403)
  assert.equal((await request('/','GET',{Host:`localhost:${port}`})).status,200)
 })
 await run('H06 foreign Origin and every non-read method denied',async()=>{
  for(const method of ['GET','HEAD','POST','PUT','PATCH','DELETE','OPTIONS','TRACE']){const r=await request('/',method,{Origin:'https://synthetic.invalid'});assert.equal(r.status,403);assert.ok(!r.headers['access-control-allow-origin'])}
  for(const method of ['POST','PUT','PATCH','DELETE','OPTIONS','TRACE']){const r=await request('/',method);assert.equal(r.status,405);assert.equal(r.headers.allow,'GET, HEAD')}
  assert.equal((await request('/','GET',{Origin:'null'})).status,403);assert.equal((await request('/','GET',{'Sec-Fetch-Site':'cross-site'})).status,403)
  assert.equal((await request('/','GET',{Origin:host.origin})).status,200)
 })
 await run('H07 root/hash shell query ETag and split cache policy',async()=>{
  const root=await request('/'),q=await request('/?synthetic=1');assert.equal(sha(root.bytes),sha(q.bytes));assert.equal(root.headers['cache-control'],'no-cache')
  for(const f of host.files){const r=await request('/'+f.path),n=await request('/'+f.path,'GET',{'If-None-Match':r.headers.etag});assert.equal(n.status,304);assert.equal(n.bytes.length,0);assert.equal(n.headers['cache-control'],f.path.startsWith('assets/')?'public, max-age=31536000, immutable':'no-cache');assert.equal((await request('/'+f.path,'GET',{'If-None-Match':'"old-synthetic"'})).status,200)}
 })
 await run('H08 duplicate Host CONNECT and upgrade do not bypass policy',async()=>{
  const raw=payload=>new Promise((ok,fail)=>{const s=net.connect({host:'127.0.0.1',port},()=>s.end(payload));let b='';s.setTimeout(2000,()=>s.destroy(Error('timeout')));s.on('data',x=>b+=x);s.on('end',()=>ok(b));s.on('error',fail)})
  for(const payload of [`GET / HTTP/1.1\r\nHost: 127.0.0.1:${port}\r\nHost: synthetic.invalid\r\nConnection: close\r\n\r\n`,`CONNECT synthetic.invalid:443 HTTP/1.1\r\nHost: 127.0.0.1:${port}\r\n\r\n`,`GET / HTTP/1.1\r\nHost: 127.0.0.1:${port}\r\nConnection: Upgrade\r\nUpgrade: websocket\r\n\r\n`])assert.match(await raw(payload),/^HTTP\/1\.1 (400|403|405) /)
 })
 await run('H09 unexpected build files or symlinks prevent host startup',async()=>{
  const tmp=mkdtempSync(join(tmpdir(),'yunbi-static-synthetic-'));try{cpSync(dist,join(tmp,'dist'),{recursive:true});writeFileSync(join(tmp,'dist','.env'),'SYNTHETIC_ONLY');await assert.rejects(startStaticHost(join(tmp,'dist')));rmSync(join(tmp,'dist','.env'));symlinkSync(join(tmp,'dist','index.html'),join(tmp,'dist','private-link'));await assert.rejects(startStaticHost(join(tmp,'dist')),/STATIC_SYMLINK/)}finally{rmSync(tmp,{recursive:true,force:true})}
 })
}finally{await host.close();writeFileSync(join(out,'http-policy.json'),JSON.stringify({author:'李斌',complete:results.length===9,results,observations,headers:policyHeaders,files:host.files,scope:'Actual loopback requests and synthetic build copies. Only synthetic paths, response hashes and selected headers; no raw secrets. No production listener or external HTTP request.'},null,2))}
})

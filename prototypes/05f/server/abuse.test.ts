// Author: 李斌. Loopback/SQLite/Mock only; no credentials in logs.
import {request as httpRequest, createServer as portProbe} from 'node:http'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,existsSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {Worker} from 'node:worker_threads'
import {DatabaseSync} from 'node:sqlite'
import {spawnSync} from 'node:child_process'
import {Store} from './database.ts'
import {Engine} from './engine.ts'
import {AssetStore} from './assets.ts'
import {MockProvider} from './mock.ts'
import {createApp} from './http.ts'
import {networkIdentity} from './network.ts'
import {ABUSE,AbuseLimit,consume,pair,requestLimit,assertProviderMode} from './abuse.ts'
import type {GenerationInput} from './policy.ts'
const input:GenerationInput={kind:'copy',prompt:'仅免费安全测试',count:1,platforms:['小红书'],versions:1}
const fixed=Date.parse('2026-10-26T04:00:00Z')
async function fixture(trusted=false) {
 const dir=mkdtempSync(join(tmpdir(),'05f-c01-'));let now=fixed;const store=new Store(join(dir,'db'),()=>now),assets=new AssetStore(store,join(dir,'assets')),mock=new MockProvider()
 const engine=new Engine(store,{copy:mock,image:mock,solution:mock},assets,{enabled:true,dailyBudgetMicros:100000,userDailyBudgetMicros:100000,globalConcurrent:32,requestsPerMinute:1000})
 const probe=portProbe();await new Promise<void>(r=>probe.listen(0,'127.0.0.1',r));const port=(probe.address() as {port:number}).port;await new Promise<void>(r=>probe.close(()=>r()))
 const origin=`http://127.0.0.1:${port}`,server=createApp(store,engine,assets,{origin,network:networkIdentity(trusted?{TRUSTED_PROXY:'127.0.0.1',TRUSTED_PROXY_HOPS:'1'}:{})})
 await new Promise<void>(r=>server.listen(port,'127.0.0.1',r))
 const client=(source='203.0.113.1')=>({cookie:'',csrf:'',async call(path:string,method='GET',value?:unknown,headers:Record<string,string>={}){
  return new Promise<{status:number;data:any;retry:string|undefined}>((resolve,reject)=>{
   const req=httpRequest(origin+'/api/05f'+path,{method,headers:{Origin:origin,'Content-Type':'application/json',Cookie:this.cookie,'X-CSRF-Token':this.csrf,'X-Forwarded-For':source,...headers}},r=>{
    const chunks:Buffer[]=[];r.on('data',x=>chunks.push(x));r.on('end',()=>{try{const cookie=r.headers['set-cookie']?.[0];if(cookie)this.cookie=cookie.split(';')[0];const data=JSON.parse(Buffer.concat(chunks).toString());if(data.csrf)this.csrf=data.csrf;resolve({status:r.statusCode!,data,retry:r.headers['retry-after']})}catch(e){reject(e)}})
   });req.on('error',reject);req.end(value===undefined?undefined:JSON.stringify(value))
  })
 }})
 return {store,engine,client,advance:(ms:number)=>{now+=ms},async close(){await new Promise<void>(r=>server.close(()=>r()));store.close();rmSync(dir,{recursive:true,force:true})}}
}
test('C01 受信代理 21 个真实来源独立；同 NAT 11 人仍可各生成一份',async()=>{
 const f=await fixture(true)
 try {
  for(let i=1;i<=21;i++){const c=f.client(`203.0.113.${i}`);assert.equal((await c.call('/session')).status,200)}
  for(let i=0;i<11;i++){const c=f.client('198.51.100.1');assert.equal((await c.call('/session')).status,200);const j=await c.call('/jobs','POST',input,{'Idempotency-Key':`nat-test-${i}`});assert.equal(j.status,202);await f.engine.process(f.store.all<{owner:string}>('SELECT owner FROM jobs WHERE id=?',j.data.id)[0].owner,j.data.id)}
 }finally{await f.close()}
})
test('C01 换 Cookie 不重置来源预算；失败不能写入 job/配额；次日可恢复',async()=>{
 const f=await fixture(true)
 try {
  for(let i=0;i<20;i++){const c=f.client();await c.call('/session');const j=await c.call('/jobs','POST',{...input,count:2,versions:2},{'Idempotency-Key':`cookie-${i}`});assert.equal(j.status,202)}
  const c=f.client();const s=await c.call('/session');assert.equal(s.data.gates.copy.limit,2)
  const before=f.store.all('SELECT * FROM jobs').length,r=await c.call('/jobs','POST',input,{'Idempotency-Key':'cookie-blocked'})
  assert.equal(r.status,429);assert.equal(r.data.error.code,'ANONYMOUS_SOURCE_LIMIT');assert.ok(Number(r.retry)>0);assert.equal(f.store.all('SELECT * FROM jobs').length,before);assert.equal((await c.call('/entitlements')).data.gates.copy.reserved,0)
  const other=f.client('203.0.113.2');await other.call('/session');assert.equal((await other.call('/jobs','POST',input,{'Idempotency-Key':'other-source'})).status,202)
  f.advance(86400000);assert.equal((await c.call('/jobs','POST',input,{'Idempotency-Key':'next-day-ok'})).status,202)
 }finally{await f.close()}
})
test('C01 不可信连接伪造不同 XFF，仍共用 TCP 来源上限',async()=>{
 const f=await fixture(false)
 try{for(let i=0;i<60;i++){const c=f.client(`203.0.113.${i}`);assert.equal((await c.call('/session')).status,200)}const c=f.client('192.0.2.9');assert.equal((await c.call('/session')).status,429);assert.equal(f.store.all('SELECT * FROM users').length,60)}finally{await f.close()}
})
test('C01 注册/登录使用可信解析后的来源，保持格式注册但不冒充已验证',async()=>{
 const f=await fixture(true)
 try {
  for(let i=0;i<12;i++){const c=f.client(`192.0.2.${i}`);await c.call('/session');const r=await c.call('/auth/register','POST',{contact:`mock${i}@local.test`,password:'mock-password-123',nickname:'测试用户'});assert.equal(r.status,200);assert.equal(r.data.user.tier,'free');assert.equal(r.data.gates.copy.limit,30)}
  const c=f.client('198.51.100.4');await c.call('/session');for(let i=0;i<10;i++)assert.equal((await c.call('/auth/login','POST',{contact:' MOCK0@LOCAL.TEST ',password:'wrong'})).status,401)
  assert.equal((await c.call('/auth/login','POST',{contact:'mock0@local.test',password:'mock-password-123'})).status,429)
 }finally{await f.close()}
})
test('C01 请求/上传/写入全局与来源层逐个封顶，拒绝不回滚既有保护',()=>{
 const s=new Store(':memory:',()=>fixed)
 try{for(const scope of ['api','jobs','upload','write'] as const){for(let i=0;i<ABUSE[scope][0];i++)requestLimit(s,'same',scope);assert.throws(()=>requestLimit(s,'same',scope),AbuseLimit);requestLimit(s,'other',scope)}
  for(let i=0;i<3;i++)s.transaction(()=>pair(s,'small',`ip${i}`,[2,3]));assert.throws(()=>s.transaction(()=>pair(s,'small','new',[2,3])),AbuseLimit)
  assert.equal(s.all("SELECT * FROM limits WHERE key LIKE 'abuse:small:source:%'").length,3)
 }finally{s.close()}
})
test('C01 发放日/小时/匿名全局安全限额固定时钟边界、原子回滚',()=>{
 let now=Date.parse('2026-10-26T15:59:59Z');const s=new Store(':memory:',()=>now)
 try{
  for(let i=0;i<2;i++)consume(s,'day',2,1,86400000,true);assert.throws(()=>consume(s,'day',2,1,86400000,true),AbuseLimit);now+=1000;consume(s,'day',2,1,86400000,true)
  for(const [name,limits,ms,daily] of [['guest-day',ABUSE.guestDay,86400000,true],['register',ABUSE.registerHour,3600000,false]] as const){s.transaction(()=>pair(s,name,'ip',limits,limits[0],ms,daily));assert.throws(()=>s.transaction(()=>pair(s,name,'ip',limits,1,ms,daily)),AbuseLimit)}
  const owner=s.guest('new-source').user.id;consume(s,'anonymous-units:global',ABUSE.anonymousUnitsDay[1],ABUSE.anonymousUnitsDay[1],86400000,true)
  assert.throws(()=>s.reserve(owner,'global-budget',input),(e:any)=>e.code==='ANONYMOUS_GLOBAL_LIMIT');assert.equal(s.entitlement(owner).gates.copy.reserved,0);assert.equal(s.all('SELECT * FROM jobs').length,0)
 }finally{s.close()}
})
test('C01 来源轮换不能逃离原访客绑定，幂等重放与0图不再次消耗安全预算',()=>{
 const s=new Store(':memory:',()=>fixed)
 try{const owner=s.guest('source-a').user.id,j=s.reserve(owner,'stable-key',input,'source-b');const before=JSON.stringify(s.all('SELECT * FROM limits'));assert.equal(s.reserve(owner,'stable-key',input,'source-c').id,j.id);assert.equal(JSON.stringify(s.all('SELECT * FROM limits')),before)
  assert.equal(s.all("SELECT * FROM limits WHERE key LIKE 'anonymous-units:%'").length,3)
  const zero=s.guest('zero').user.id;const limitRows=JSON.stringify(s.all("SELECT * FROM limits WHERE key LIKE 'anonymous-units:%'"));s.reserve(zero,'zero-images',{kind:'image',prompt:'零图',count:0});assert.equal(JSON.stringify(s.all("SELECT * FROM limits WHERE key LIKE 'anonymous-units:%'")),limitRows)
  const old=s.guest('old').user.id;s.run('DELETE FROM guest_sources WHERE owner=?',old);s.reserve(old,'legacy-job',input,'current');assert.ok(s.get("SELECT * FROM limits WHERE key='anonymous-units:legacy-unbound'"))
 }finally{s.close()}
})
test('C01 多 worker SQLite 原子限流与匿名预占不越界；重开数据库仍有效',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'05f-race-')),path=join(dir,'db');new Store(path).close()
 const storeURL=new URL('./database.ts',import.meta.url).href
 const run=(mode:string)=>Promise.all(Array.from({length:4},()=>new Promise<number>((resolve,reject)=>{
  const worker=new Worker(`const {parentPort,workerData}=require('node:worker_threads');(async()=>{const {Store}=await import(workerData.url);const s=new Store(workerData.path,()=>workerData.now);let accepted=0;for(let i=0;i<12;i++){try{if(workerData.mode==='rate')s.rate('race',17);else{const u=s.guest('race-ip').user.id;s.reserve(u,'race-'+i,workerData.input)}accepted++}catch(e){if(e.status!==429)throw e}}s.close();parentPort.postMessage(accepted)})().catch(e=>{throw e})`,{eval:true,workerData:{url:storeURL,path,now:fixed,mode,input}})
  worker.once('message',resolve);worker.once('error',reject);worker.once('exit',code=>{if(code)reject(new Error('worker failed'))})
 })))
 try{assert.equal((await run('rate')).reduce((a,b)=>a+b,0),17);assert.equal((await run('guest')).reduce((a,b)=>a+b,0),40);const s=new Store(path,()=>fixed);try{assert.equal(s.all('SELECT * FROM jobs').length,40);assert.equal(Number(s.get('SELECT SUM(reserved) n FROM quotas')?.n),40);assert.throws(()=>s.rate('race',17))}finally{s.close()}}finally{rmSync(dir,{recursive:true,force:true})}
})
test('C01 原安全边界保留：CSRF/Host/Origin/owner/额度、关闭开关、0图零供应商',async()=>{
 const f=await fixture(true)
 try{const a=f.client(),b=f.client('203.0.113.2');const ar=await a.call('/session');await b.call('/session')
  for(const headers of ([{Origin:'https://evil.invalid'},{Host:'evil.invalid'},{'X-CSRF-Token':'invalid'}] as Record<string,string>[]))assert.equal((await a.call('/jobs','POST',input,{'Idempotency-Key':'reject-job',...headers})).status,403)
  assert.equal((await b.call('/jobs','POST',input,{'Idempotency-Key':'reject-owner','X-05F-Owner':ar.data.user.id})).status,409)
  const j=await a.call('/jobs','POST',{...input,count:2,versions:2},{'Idempotency-Key':'guest-two'});assert.equal(j.status,202);await f.engine.process(ar.data.user.id,j.data.id);assert.equal((await b.call('/jobs/'+j.data.id)).status,404);assert.equal((await a.call('/jobs','POST',input,{'Idempotency-Key':'guest-over'})).status,409)
  f.engine.config.enabled=false;assert.equal((await b.call('/jobs','POST',input,{'Idempotency-Key':'disabled-job'})).status,503)
  const costs=f.store.all('SELECT * FROM provider_costs').length;const zero=await b.call('/jobs','POST',{kind:'image',prompt:'零图',count:0},{'Idempotency-Key':'zero-disabled'});assert.equal(zero.status,202);assert.equal(zero.data.delivered,0);assert.equal(f.store.all('SELECT * FROM provider_costs').length,costs)
  await b.call('/auth/logout','POST',{});assert.equal((await b.call('/entitlements')).status,401)
 }finally{await f.close()}
})
test('C01 真实入口 fail closed：未验证的付费模式/非法代理在数据库和监听之前退出',()=>{
 assertProviderMode(false,false,true);assertProviderMode(false,true,false)
 for(const [live,mock,prod] of [[true,false,false],[true,false,true],[true,true,false],[false,true,true]])assert.throws(()=>assertProviderMode(live,mock,prod))
 const dir=mkdtempSync(join(tmpdir(),'05f-entry-'))
 try{for(const config of [{ENABLE_PAID_PROVIDERS:'true'},{TRUSTED_PROXY:'*',TRUSTED_PROXY_HOPS:'1'}]){
  const result=spawnSync(process.execPath,['--experimental-strip-types',fileURLToPath(new URL('./start.ts',import.meta.url))],{env:{PATH:process.env.PATH,DATA_DIR:join(dir,'data'),...config},encoding:'utf8',timeout:10000});assert.notEqual(result.status,0);assert.match(result.stderr,/CONTACT_VERIFICATION_REQUIRED|TRUSTED_PROXY_CONFIG/);assert.equal(existsSync(join(dir,'data')),false)
 }}finally{rmSync(dir,{recursive:true,force:true})}
})

test('C01 并发启动先安装 busy_timeout；外部锁释放后再初始化 WAL/表结构',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'05f-open-lock-')),path=join(dir,'db'),lock=new DatabaseSync(path)
 lock.exec('PRAGMA journal_mode=DELETE; BEGIN EXCLUSIVE; CREATE TABLE startup_probe(id INTEGER)')
 let released=false,timer:ReturnType<typeof setTimeout>|undefined
 try{
  await new Promise<void>((resolve,reject)=>{
   const worker=new Worker(`const {parentPort,workerData}=require('node:worker_threads');(async()=>{const {Store}=await import(workerData.url);parentPort.postMessage('starting');const s=new Store(workerData.path);const timeout=s.get('PRAGMA busy_timeout').timeout;s.close();parentPort.postMessage(timeout)})().catch(e=>{throw e})`,{eval:true,workerData:{url:new URL('./database.ts',import.meta.url).href,path}})
   worker.on('message',value=>{if(value==='starting')timer=setTimeout(()=>{lock.exec('COMMIT');released=true},200);else{try{assert.equal(released,true);assert.equal(value,5000);resolve()}catch(e){reject(e)}}})
   worker.once('error',reject);worker.once('exit',code=>{if(code)reject(new Error('startup worker failed'))})
  })
 }finally{if(timer)clearTimeout(timer);if(!released)lock.exec('ROLLBACK');lock.close();rmSync(dir,{recursive:true,force:true})}
})

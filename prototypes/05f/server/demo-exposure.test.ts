// Author: 李斌. Issue35: synthetic loopback attacks; no real identity or provider.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {realpathSync,mkdtempSync,writeFileSync,mkdirSync,rmSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {createServer} from 'node:net'
import {request} from 'node:http'
import {spawn,spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
import {Store} from './database.ts'
import {Engine} from './engine.ts'
import {MockProvider} from './mock.ts'
import {AssetStore} from './assets.ts'
import {createApp} from './http.ts'
async function port(){const p=createServer();await new Promise<void>(r=>p.listen(0,'127.0.0.1',r));const n=(p.address() as {port:number}).port;await new Promise<void>(r=>p.close(()=>r()));return n}
const cleanEnv=()=>({PATH:process.env.PATH,HOME:process.env.HOME,TMPDIR:process.env.TMPDIR,NODE_ENV:'test',ENABLE_PAID_PROVIDERS:'false',CONTACT_VERIFICATION_REQUIRED:'true'})
const start=fileURLToPath(new URL('./start.ts',import.meta.url)),guard=fileURLToPath(new URL('../tests/ci-network-guard.mjs',import.meta.url))
async function fixture(){
 const dir=mkdtempSync(join(tmpdir(),'05f-exposure-')),s=new Store(join(dir,'db'));mkdirSync(join(dir,'public'));writeFileSync(join(dir,'public/index.html'),'<h1>Synthetic shell</h1>')
 const a=new AssetStore(s,join(dir,'assets')),mock=new MockProvider(),e=new Engine(s,{copy:mock,image:mock,solution:mock},a,{enabled:true,dailyBudgetMicros:1000,userDailyBudgetMicros:1000,globalConcurrent:4,requestsPerMinute:100})
 const origin=`http://127.0.0.1:${await port()}`,server=createApp(s,e,a,{origin,staticDir:join(dir,'public')});await new Promise<void>(r=>server.listen(Number(new URL(origin).port),'127.0.0.1',r))
 const client=()=>({cookie:'',csrf:'',async call(path:string,method='GET',input?:unknown,extra:Record<string,string>={}){const r=await fetch(origin+'/api/05f'+path,{method,headers:{Cookie:this.cookie,Origin:origin,'Content-Type':'application/json','X-CSRF-Token':this.csrf,...extra},...(input===undefined?{}:{body:JSON.stringify(input)})});const c=r.headers.get('set-cookie');if(c)this.cookie=c.split(';')[0];const data=await r.json();if(data.csrf)this.csrf=data.csrf;return {status:r.status,data,cors:r.headers.get('access-control-allow-origin')}}})
 return {s,a,e,origin,server,client,async close(){await new Promise<void>(r=>server.close(()=>r()));s.close();rmSync(dir,{recursive:true,force:true})}}
}

test('D35-01 foreign Host cannot read static shell or API (DNS-rebinding boundary)',async()=>{const f=await fixture();try{for(const path of ['/','/unknown-route','/api/05f/session']){const status=await new Promise<number>(resolve=>{const r=request(f.origin+path,{headers:{Host:'foreign.invalid'}},res=>{res.resume();resolve(res.statusCode!)});r.end()});assert.equal(status,403,path)}assert.equal(f.s.all('SELECT * FROM sessions').length,0)}finally{await f.close()}})
test('D35-02 forged cookie/tier/owner/CSRF never changes server identity or creates a task',async()=>{const f=await fixture();try{
 const a=f.client();const session=await a.call('/session');assert.equal(session.data.user.tier,'guest');const owner=session.data.user.id
 const input={kind:'image',prompt:'Synthetic only',count:1,tier:'merchant',owner:'foreign-owner'}
 for(const headers of ([{Cookie:'yb05f=forged-synthetic'},{'X-CSRF-Token':'forged'},{'X-05F-Owner':'foreign-owner'},{Origin:'https://foreign.invalid'}] as Record<string,string>[])){const r=await a.call('/jobs','POST',input,{'Idempotency-Key':'synthetic-attack',...headers});assert.ok([401,403,409].includes(r.status))}
 assert.equal((await a.call('/jobs','POST',input,{'Idempotency-Key':'synthetic-tier'})).status,403)
 const after=await a.call('/entitlements');assert.equal(after.data.user.id,owner);assert.equal(after.data.user.tier,'guest');assert.equal(after.data.paymentEnabled,false);assert.equal(f.s.all('SELECT * FROM jobs').length,0);assert.equal(f.s.all('SELECT * FROM assets').length,0)
 const preflight=await a.call('/jobs','OPTIONS',undefined,{Origin:'https://foreign.invalid'});assert.equal(preflight.status,403);assert.equal(preflight.cors,null)
}finally{await f.close()}})
test('D35-03 hidden registration remains reachable, creates free unverified synthetic identity only; no upgrade/payment',async()=>{const f=await fixture();try{
 const a=f.client();await a.call('/session');const x=await a.call('/auth/register','POST',{contact:'exposure@local.test',password:'synthetic-password',nickname:'合成审计账户',tier:'merchant'});assert.equal(x.status,200);assert.equal(x.data.user.tier,'free')
 for(const path of ['/payments','/upgrade','/auth/verify'])assert.equal((await a.call(path,'POST',{tier:'merchant'})).status,404)
 assert.equal((await a.call('/auth/logout','POST',{})).status,200);assert.equal((await a.call('/entitlements')).status,401);await a.call('/session');assert.equal((await a.call('/auth/login','POST',{contact:'exposure@local.test',password:'synthetic-password'})).data.user.tier,'free')
}finally{await f.close()}})
test('D35-04 owner-scoped uploaded asset and Mock job remain inaccessible to another session',async()=>{const f=await fixture();try{
 const a=f.client(),b=f.client();await a.call('/session');await b.call('/session');await a.call('/auth/register','POST',{contact:'owner@local.test',password:'synthetic-password',nickname:'合成甲'})
 const asset=await a.call('/assets','POST',{base64:readFileSync(new URL('./fixtures/mock.png',import.meta.url)).toString('base64')});assert.equal(asset.status,201);assert.equal((await b.call('/assets/'+asset.data.assetId)).status,404)
 const j=await a.call('/jobs','POST',{kind:'copy',count:1,versions:1,platforms:['微博'],prompt:'合成测试文案'},{'Idempotency-Key':'synthetic-job'});assert.equal(j.status,202);assert.equal((await b.call('/jobs/'+j.data.id)).status,404);assert.equal((await b.call('/jobs/'+j.data.id+'/cancel','POST',{})).status,404)
}finally{await f.close()}})
test('D35-05 paid flags, disabled verification flag and production Mock cannot bypass startup gate',()=>{
 for(const flags of [{ENABLE_PAID_PROVIDERS:'true',CONTACT_VERIFICATION_REQUIRED:'false'},{ENABLE_PAID_PROVIDERS:'true',MOCK_PROVIDERS:'true'},{MOCK_PROVIDERS:'true',NODE_ENV:'production'}]){
  const dir=mkdtempSync(join(tmpdir(),'05f-denied-start-'));try{const r=spawnSync(process.execPath,['--import',guard,'--experimental-strip-types',start],{env:{...cleanEnv(),...flags,DATA_DIR:dir},encoding:'utf8',timeout:10000});assert.notEqual(r.status,0);assert.match(r.stderr,/CONTACT_VERIFICATION_REQUIRED|Mock is restricted/)}finally{rmSync(dir,{recursive:true,force:true})}
 }
})
test('D35-06 actual start defaults to providers disabled; zero-budget Mock delivers nothing',async()=>{
 for(const mock of [false,true]){
  const dir=mkdtempSync(join(realpathSync(tmpdir()),'05f-default-start-')),n=await port(),origin=`http://127.0.0.1:${n}`
  const env={...cleanEnv(),DATA_DIR:dir,PORT:String(n),...(mock?{MOCK_PROVIDERS:'true',DAILY_PROVIDER_BUDGET_MICRO_USD:'0',USER_DAILY_BUDGET_MICRO_USD:'0',MONTHLY_PROVIDER_BUDGET_MICRO_USD:'0',LIFETIME_PROVIDER_BUDGET_MICRO_USD:'0',USER_MONTHLY_BUDGET_MICRO_USD:'0',USER_LIFETIME_PROVIDER_BUDGET_MICRO_USD:'0'}:{})}
  const bindProbe='data:text/javascript,'+encodeURIComponent("import net from 'node:net';const emit=net.Server.prototype.emit;net.Server.prototype.emit=function(...a){if(a[0]==='listening')console.log('D35_BIND='+JSON.stringify(this.address()));return Reflect.apply(emit,this,a)}")
  const child=spawn(process.execPath,['--import',guard,'--import',bindProbe,'--experimental-strip-types',start],{env,stdio:['ignore','pipe','pipe']});let log='';child.stdout.on('data',b=>log+=b);child.stderr.on('data',b=>log+=b)
  try{await Promise.race([new Promise<void>((resolve,reject)=>{const t=setInterval(()=>{if(log.includes('listening on')){clearInterval(t);resolve()}else if(child.exitCode!==null){clearInterval(t);reject(Error('startup failed: '+log))}},20)}),new Promise((_,reject)=>{setTimeout(()=>reject(Error('startup timeout')),10000).unref()})])
   assert.ok(log.includes(mock?'MOCK — no paid calls':'providers disabled'));assert.equal(JSON.parse(log.split('D35_BIND=')[1].split('\n')[0]).address,'127.0.0.1');const r=await fetch(origin+'/api/05f/session'),data=await r.json();assert.equal(data.user.tier,'guest')
   const denied=await fetch(origin+'/api/05f/jobs',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',Cookie:r.headers.get('set-cookie')!.split(';')[0],'X-CSRF-Token':data.csrf,'Idempotency-Key':'default-disabled'},body:JSON.stringify({kind:'copy',count:1,versions:1,platforms:['微博'],prompt:'合成文案'})});if(!mock){assert.equal(denied.status,503)}else{assert.equal(denied.status,202);const job=await denied.json();let result;for(let i=0;i<60;i++){const poll=await fetch(origin+'/api/05f/jobs/'+job.id,{headers:{Cookie:r.headers.get('set-cookie')!.split(';')[0]}});result=await poll.json();if(result.state==='failed')break;await new Promise(r=>setTimeout(r,50))}assert.equal(result.state,'failed');assert.equal(result.outputs.length,0)}
  }finally{child.kill('SIGTERM');await new Promise<void>(r=>{if(child.exitCode!==null)r();else child.once('exit',()=>r())});rmSync(dir,{recursive:true,force:true})}
 }
})

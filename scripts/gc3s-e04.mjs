// Author: 李斌. Synthetic-only, test-harness tracing; no product instrumentation.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {resolve,join} from 'node:path'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {performance} from 'node:perf_hooks'
const root=resolve('prototypes/05f'),require=createRequire(join(root,'package.json'))
const {build,preview}=await import('file://'+require.resolve('vite'))
const {chromium}=require('playwright')
const out=resolve(process.env.GC3S_OUTPUT??'evidence/gc3s'),fixture=join(root,'evidence/gc3s-fixture.html'),dist=join(out,'private-fixture')
mkdirSync(join(root,'evidence'),{recursive:true});mkdirSync(out,{recursive:true})
const fixtureText=readFileSync(join(root,'index.html'),'utf8').replace('</body>',`<script type="module">import {salesActions05F} from '/src/candidates/c05f/salesStore05f.ts';import {initialRecords05F} from '/src/candidates/c05f/sales05f.ts';window.recovery={salesActions05F,seedCount:initialRecords05F.length};</script></body>`)
writeFileSync(fixture,fixtureText)
await build({root,build:{outDir:dist,rolldownOptions:{input:fixture}}})
const server=await preview({root,build:{outDir:dist},preview:{host:'127.0.0.1',port:0,strictPort:true}})
const origin=`http://127.0.0.1:${server.httpServer.address().port}`,browser=await chromium.launch({headless:true,args:['--disable-background-networking']})
const schedules=['concurrent','a-first','b-first','split-first'],key='yunbi-v2-p02-snapshot-v1',summary=[]
const script=({key})=>{
 let sequence=0;const log=[];window.__gc3sLog=log
 const snapshot=raw=>{try{const v=JSON.parse(raw);return v?.payload?.records?{revision:v.revision,count:v.payload.records.length}:null}catch{return null}}
 const emit=(event,details={})=>log.push({event,seq:++sequence,t:Math.round((performance.timeOrigin+performance.now())*1000)/1000,...details})
 const locks=navigator.locks,request=locks.request.bind(locks)
 locks.request=(name,options,callback)=>{if(name!==key)return callback===undefined?request(name,options):request(name,options,callback)
  const cb=callback===undefined?options:callback,opts=callback===undefined?undefined:options;emit('lock_request')
  const wrapped=lock=>{emit('lock_acquired');try{const result=cb(lock);if(result&&typeof result.then==='function')return result.finally(()=>emit('lock_callback_exit'));emit('lock_callback_exit');return result}catch(e){emit('lock_callback_error',{type:e?.name});throw e}}
  const p=opts===undefined?request(name,wrapped):request(name,opts,wrapped)
  return p.then(value=>{emit('lock_released');return value},error=>{emit('lock_request_error',{type:error?.name});throw error})
 }
 const original=Storage.prototype.setItem
 Storage.prototype.setItem=function(k,value){if(k!==key)return original.call(this,k,value)
  const oldRaw=this.getItem(k),old=snapshot(oldRaw),next=snapshot(value);let added=[]
  try{const before=new Set((JSON.parse(oldRaw||'null')?.payload?.records??[]).map(r=>r.id));added=(JSON.parse(value)?.payload?.records??[]).map(r=>r.id).filter(id=>!before.has(id)&&/^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(id))}catch{}
  emit('snapshot_write_begin',{before:old,after:next,added});const result=original.call(this,k,value);emit('snapshot_write_done',{after:next,added});return result
 }
 window.addEventListener('storage',e=>{if(e.key===key)emit('storage_event',{before:snapshot(e.oldValue),after:snapshot(e.newValue)})})
 emit('document_init')
}
async function run(schedule,iteration){
 const ctx=await browser.newContext({viewport:{width:1600,height:1400},serviceWorkers:'block'});await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());await ctx.addInitScript(script,{key});const a=await ctx.newPage(),b=await ctx.newPage();let outcome='FAIL',reason='UNKNOWN',result=[],preA=[],preB=[],matched=[],forensics=null;const timings=[],clock=performance.now(),url=origin+'/evidence/gc3s-fixture.html#/fusion/analytics'
 const marker=(stage,detail={})=>timings.push({stage,elapsedMs:Math.round(performance.now()-clock),...detail})
 try{
  marker('a_navigation_begin');await a.goto(url);marker('a_navigation_end');const aInitial=await a.evaluate(k=>({seed:window.recovery?.seedCount??null,snapshot:(()=>{let s=JSON.parse(localStorage.getItem(k)||'null');return s?{count:s.payload.records.length,revision:s.revision}:null})()}),key)
  marker('b_navigation_begin');await b.goto(url);marker('b_navigation_end');const bInitial=await b.evaluate(k=>({seed:window.recovery?.seedCount??null,snapshot:(()=>{let s=JSON.parse(localStorage.getItem(k)||'null');return s?{count:s.payload.records.length,revision:s.revision}:null})()}),key)
  const before=await a.evaluate(k=>{let s=JSON.parse(localStorage.getItem(k)||'null');return s?{count:s.payload.records.length,revision:s.revision}:null},key);marker('before_actions',{aInitial,bInitial,before})
  const add=(page,n)=>page.evaluate(async n=>Promise.all(Array.from({length:n},()=>window.recovery.salesActions05F.add({date:'2026-10-18',productId:'p1',qty:1,orders:1,amount:10}))),n)
  let x,y;marker('actions_begin')
  if(schedule==='a-first'){const p=add(a,10);await new Promise(r=>setTimeout(r,25));[x,y]=await Promise.all([p,add(b,10)])}
  else if(schedule==='b-first'){const p=add(b,10);await new Promise(r=>setTimeout(r,25));[y,x]=await Promise.all([p,add(a,10)])}
  else if(schedule==='split-first'){const first=await add(a,1);[x,y]=await Promise.all([add(a,9),add(b,10)]);x=[...first,...x]}
  else [x,y]=await Promise.all([add(a,10),add(b,10)])
  result=[...x,...y];marker('actions_complete',{results:result.length,successful:result.filter(Boolean).length,unique:new Set(result.filter(Boolean).map(r=>r.id)).size})
  const ids=result.filter(Boolean).map(r=>r.id);const snap=await a.evaluate(([k,ids])=>{const s=JSON.parse(localStorage.getItem(k));const saved=new Set(s.payload.records.map(r=>r.id));return {count:s.payload.records.length,revision:s.revision,matched:ids.map(id=>saved.has(id))}},[key,ids]);matched=snap.matched;marker('before_reload',{count:snap.count,revision:snap.revision,matched:matched.filter(Boolean).length})
  assert.ok(result.every(Boolean),'returned operation');assert.equal(new Set(ids).size,20,'unique returned ids');assert.equal(snap.count,308,'original 308 before reload');assert.equal(snap.matched.filter(Boolean).length,20,'returned ids persisted')
  preB=await b.evaluate(()=>window.__gc3sLog??[]);await b.reload();const after=await b.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));return {count:s.payload.records.length,revision:s.revision}},key);marker('after_reload',after);assert.equal(after.count,308,'original 308 after reload');outcome='PASS';reason=null
 }catch(e){reason=e?.code==='ERR_ASSERTION'?'ASSERTION':e?.name==='TimeoutError'?'TIMEOUT':'OTHER';marker('failed',{type:reason});await a.screenshot({path:join(out,`${schedule}-${iteration}-failure.png`)}).catch(()=>{})
  if(result.length===20&&result.every(Boolean)){
   const ids=result.map(r=>r.id),observe=page=>page.evaluate(([k,ids])=>{const s=JSON.parse(localStorage.getItem(k)||'null');if(!s)return null;const saved=new Set(s.payload.records.map(r=>r.id));return {count:s.payload.records.length,revision:s.revision,matched:ids.filter(id=>saved.has(id)).length}},[key,ids]);
   forensics={immediateA:await observe(a),immediateB:await observe(b)};marker('failure_observed_immediate',forensics)
   try{await a.waitForFunction(k=>{const s=JSON.parse(localStorage.getItem(k)||'null');return s?.revision>=20},key,{timeout:2000});forensics.propagated=true}catch{forensics.propagated=false}
   forensics.eventualA=await observe(a);forensics.eventualB=await observe(b);marker('failure_observed_eventual',forensics)
   preA=await a.evaluate(()=>window.__gc3sLog??[]);preB=await b.evaluate(()=>window.__gc3sLog??[]);await a.reload();await b.reload();forensics.reloadedA=await observe(a);forensics.reloadedB=await observe(b);marker('failure_observed_after_reload',forensics)
  }
 }
 const rawA=await a.evaluate(()=>window.__gc3sLog??[]).catch(()=>[]),rawB=await b.evaluate(()=>window.__gc3sLog??[]).catch(()=>[])
 const labels=new Map();let next=0;const anon=id=>{if(!labels.has(id))labels.set(id,`id-${String(++next).padStart(2,'0')}`);return labels.get(id)}
 const events=[...[...preA,...rawA].map(e=>({...e,tab:'A'})),...[...preB,...rawB].map(e=>({...e,tab:'B'}))].sort((x,y)=>x.t-y.t||x.tab.localeCompare(y.tab)||x.seq-y.seq).map(e=>({...e,...(e.added?{added:e.added.map(anon)}:{})}))
 const detail={schema:1,syntheticOnly:true,schedule,iteration,outcome,reason,node:process.versions.node,browser:browser.version(),platform:process.platform,arch:process.arch,fixtureSha256:createHash('sha256').update(fixtureText).digest('hex'),returned:result.filter(Boolean).map((r,i)=>({id:anon(r.id),persisted:matched[i]??null})),timings,forensics,events}
 writeFileSync(join(out,`${schedule}-${iteration}.json`),JSON.stringify(detail,null,2));summary.push({schedule,iteration,outcome,reason});console.log(JSON.stringify(summary.at(-1)));await ctx.close()
}
try{for(const schedule of schedules)for(let i=1;i<=5;i++)await run(schedule,i)}finally{writeFileSync(join(out,'summary.json'),JSON.stringify({schema:1,syntheticOnly:true,summary},null,2));await browser.close();await new Promise(r=>server.httpServer.close(r))}
if(summary.some(x=>x.outcome!=='PASS'))process.exitCode=1

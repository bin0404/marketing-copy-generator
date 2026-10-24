import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Store } from './database.ts'
import { Engine, ProviderError } from './engine.ts'
import { APIMart, DeepSeek, type HTTP } from './providers.ts'
import { AssetStore, safeDownload, publicIPv4, inspectImage } from './assets.ts'
import { generationInput } from './policy.ts'
const fixture=readFileSync(new URL('./fixtures/mock.png',import.meta.url)),json=(v:unknown,status=200)=>new Response(JSON.stringify(v),{status,headers:{'Content-Type':'application/json'}})
const input=(count=1,referenceIds:string[]=[])=>({kind:'image',prompt:'完整商品描述，不改变包装比例',count,referenceIds,size:'3:4',resolution:'2K'})
const config={key:'mock-only-not-a-secret',live:true,unitBudgetMicros:100000,costUnit:'USD' as const}
const engineConfig={enabled:true,dailyBudgetMicros:10000000,userDailyBudgetMicros:10000000,globalConcurrent:20,requestsPerMinute:100}
function setup(http:HTTP){const dir=mkdtempSync(join(tmpdir(),'05f-api-'));const store=new Store(join(dir,'db'));const owner=store.register('test@local.example','password123','测试账户','local').user.id;store.grant(owner,'professional');const assets=new AssetStore(store,join(dir,'assets'),async()=>fixture);const provider=new APIMart(config,http);const engine=new Engine(store,{image:provider},assets,{...engineConfig});return {dir,store,owner,assets,engine,provider,close:()=>{store.close();rmSync(dir,{recursive:true,force:true})}}}
test('无 Key / 未开启 live 时零网络；0 张返回 [] 且不预占/不收费',async()=>{
 let calls=0;const http:HTTP=async()=>{calls++;throw Error()};const p=new APIMart({...config,key:undefined},http)
 await assert.rejects(p.submit(generationInput(input()),1,[]),/NOT_CONFIGURED/);assert.equal(new APIMart({...config,live:false},http).enabled(),false)
 const x=setup(http);try{const j=x.engine.create(x.owner,'zero-key',input(0));assert.deepEqual(x.engine.view(x.owner,j.id).outputs,[]);assert.equal(j.state,'completed');assert.equal(x.store.entitlement(x.owner).gates.image.remaining,25);assert.equal(calls,0);await x.engine.process(x.owner,j.id);assert.equal(x.engine.create(x.owner,'zero-key',input(0)).id,j.id);assert.equal(x.store.all('SELECT * FROM parts').length,0);assert.equal(x.store.all('SELECT * FROM provider_costs').length,0);assert.equal(x.store.entitlement(x.owner).gates.image.used,0);assert.equal(x.store.entitlement(x.owner).gates.image.reserved,0);assert.equal(calls,0)}finally{x.close()}
})
for(const n of [1,9])test(`无参考图 ${n} 张 Mock：恰好 ${n} 个 n=1 提交，幂等预占与结算`,async()=>{
 let posts=0;const polls=new Map<string,number>(),submitted:any[]=[]
 const x=setup(async(url,init)=>{
  assert.match(url,/^https:\/\/api\.apimart\.ai\/v1\//)
  if(init.method==='POST'){posts++;const body=JSON.parse(String(init.body));submitted.push(body);assert.equal(body.n,1);assert.equal(body.image_urls,undefined);return json({code:200,data:[{task_id:`task_${posts}`}]})}
  const id=url.split('/').at(-1)!;polls.set(id,(polls.get(id)??0)+1)
  return json({code:200,data:{id,status:polls.get(id)!<2?'processing':'completed',cost:.02,credits_cost:.2,result:{images:[{url:[`https://upload.apimart.ai/${id}.png`]}]}}})
 })
 try{
 const j=x.engine.create(x.owner,'image-key',input(n));assert.equal(x.store.entitlement(x.owner).gates.image.reserved,n)
 assert.equal(x.engine.create(x.owner,'image-key',input(n)).id,j.id);assert.equal(x.store.entitlement(x.owner).gates.image.reserved,n)
 await x.engine.process(x.owner,j.id)
 assert.equal(posts,n);assert.equal(x.store.all('SELECT * FROM parts').length,n)
 assert.equal(x.store.get('SELECT sum(reserved) n FROM provider_costs')?.n,n*100000)
 await x.engine.recover();await x.engine.process(x.owner,j.id);await x.engine.recover()
 const result=x.engine.view(x.owner,j.id);assert.equal(posts,n);assert.equal(polls.size,n)
 for(const body of submitted){assert.equal(body.prompt,input().prompt);assert.equal(body.model,'seedream-4-5');assert.equal(body.resolution,'2K')}
 assert.equal(result.delivered,n);assert.equal(result.state,'completed');assert.equal(result.outputs.length,n)
 assert.equal(x.store.entitlement(x.owner).gates.image.used,n);assert.equal(x.store.entitlement(x.owner).gates.image.reserved,0)
 assert.equal(x.store.all('SELECT * FROM usage_ledger').length,1)
 assert.equal(x.store.get('SELECT sum(actual) n FROM provider_costs')?.n,n*20000)
 for(const out of result.outputs){assert.equal(out.url,`/api/05f/assets/${out.assetId}`);assert.deepEqual(x.assets.read(x.owner,out.assetId).bytes,fixture);assert.throws(()=>x.assets.read('another-owner',out.assetId))}
 assert.equal(x.engine.create(x.owner,'image-key',input(n)).id,j.id);await x.engine.process(x.owner,j.id);assert.equal(posts,n)
 assert.throws(()=>x.engine.create(x.owner,'image-key',input(n===1?9:1)),/幂等/)
 }finally{x.close()}
})
test('APIMart 防御性拒绝无参考图多张直调；有参考图允许 n=9',async()=>{
 let posts=0;const p=new APIMart(config,async(_url,init)=>{posts++;const body=JSON.parse(String(init.body));assert.equal(body.n,9);assert.equal(body.image_urls.length,1);return json({code:200,data:[{task_id:'group'}]})})
 for(let n=2;n<=9;n++)await assert.rejects(p.submit(generationInput(input(n)),n,[]),/PROVIDER_BATCH/)
 assert.equal(posts,0);await p.submit(generationInput(input(9,['owned'])),9,['data:image/png;base64,mock']);assert.equal(posts,1)
})
test('14 张授权参考图时 9 张结果拆为九次，每批 refs+n<=15',async()=>{
 let posts=0;const x=setup(async(_url,init)=>{const b=JSON.parse(String(init.body));assert.equal(b.image_urls.length,14);assert.equal(b.n,1);posts++;return json({code:200,data:[{task_id:`task_${posts}`} ]})})
 try{const ids=Array.from({length:14},()=>x.assets.save(x.owner,fixture).assetId);const j=x.engine.create(x.owner,'split-key',input(9,ids));await x.engine.process(x.owner,j.id);assert.equal(posts,9);assert.throws(()=>x.engine.create(x.owner,'wrong-owner',input(1,['unowned'])),/不存在/)}finally{x.close()}
})
for(const status of [401,402,429])test(`HTTP ${status} 明确失败释放用户预占，重复请求不重复调用`,async()=>{
 let calls=0;const x=setup(async()=>{calls++;return json({},status)})
 try{const j=x.engine.create(x.owner,`status-${status}`,input());await x.engine.process(x.owner,j.id);await x.engine.process(x.owner,j.id);assert.equal(x.engine.view(x.owner,j.id).state,'failed');assert.equal(x.store.entitlement(x.owner).gates.image.used,0);assert.equal(x.store.entitlement(x.owner).gates.image.reserved,0);assert.equal(calls,1)}finally{x.close()}
})
for(const fault of ['timeout','500','malformed'])test(`${fault} 提交结果不确定：禁止自动重发；取消不抹去供应商成本预留`,async()=>{
 let calls=0;const x=setup(async()=>{calls++;if(fault==='timeout')throw Error('network');return fault==='500'?json({},500):json({data:[]})})
 try{const j=x.engine.create(x.owner,'unknown-key',input());await x.engine.process(x.owner,j.id);await x.engine.recover();assert.equal(x.engine.view(x.owner,j.id).state,'unknown');assert.equal(calls,1);x.engine.cancel(x.owner,j.id);assert.equal(x.store.entitlement(x.owner).gates.image.reserved,0);assert.equal(x.store.get('SELECT reserved FROM provider_costs')?.reserved,100000)}finally{x.close()}
})
test('部分成功只结算成功张数；审核失败不收用户额度',async()=>{
 let failed=false,posts=0;const x=setup(async(_u,i)=>i.method==='POST'?json({code:200,data:[{task_id:`partial_${++posts}`}]}):json({code:200,data:{status:failed||!_u.endsWith('/partial_1')?'failed':'completed',error:{code:'content_moderation'},cost:.02,result:{images:[{url:['https://upload.apimart.ai/one.png']}]}}}))
 try{const j=x.engine.create(x.owner,'partial-key',input(3));await x.engine.process(x.owner,j.id);await x.engine.process(x.owner,j.id);assert.equal(x.engine.view(x.owner,j.id).state,'partial');assert.equal(x.store.entitlement(x.owner).gates.image.used,1);failed=true;const k=x.engine.create(x.owner,'moderation-key',input());await x.engine.process(x.owner,k.id);await x.engine.process(x.owner,k.id);assert.equal(x.engine.view(x.owner,k.id).error,'CONTENT_REJECTED');assert.equal(x.store.entitlement(x.owner).gates.image.used,1)}finally{x.close()}
})
test('服务重启后根据已落库 task ID 轮询，无新 POST',async()=>{
 let posts=0;const http:HTTP=async(_u,i)=>i.method==='POST'?(posts++,json({code:200,data:[{task_id:'task_restart'}]})):json({code:200,data:{id:'task_restart',status:'completed',cost:.01,result:{images:[{url:['https://upload.apimart.ai/one.png']}]}}})
 const x=setup(http);let replacement:Store|undefined
 try{const j=x.engine.create(x.owner,'restart-key',input());await x.engine.process(x.owner,j.id);x.store.close();replacement=new Store(join(x.dir,'db'));const a=new AssetStore(replacement,join(x.dir,'assets'),async()=>fixture),engine=new Engine(replacement,{image:new APIMart(config,http)},a,engineConfig);await engine.recover();assert.equal(engine.view(x.owner,j.id).delivered,1);assert.equal(posts,1);replacement.close();replacement=undefined;rmSync(x.dir,{recursive:true,force:true})}catch(e){replacement?.close();throw e}
})
test('预算、关停、跨用户任务、格式与 SSRF 边界',async()=>{
 let calls=0;const x=setup(async()=>{calls++;throw Error()})
 try{const j=x.engine.create(x.owner,'budget-key',input());x.engine.config.dailyBudgetMicros=0;await x.engine.process(x.owner,j.id);assert.equal(calls,0);assert.equal(x.engine.view(x.owner,j.id).state,'failed');assert.throws(()=>x.engine.view('other',j.id));x.store.run("INSERT INTO settings VALUES('emergency-stop','true')");assert.throws(()=>x.engine.create(x.owner,'stop-key',input()),/暂停/)
 for(const address of ['127.0.0.1','10.0.0.1','169.254.169.254','172.16.1.1','192.168.0.1','100.64.0.1','::1','::ffff:127.0.0.1'])assert.equal(publicIPv4(address),false)
 for(const url of ['http://upload.apimart.ai/a','https://127.0.0.1/a','https://upload.apimart.ai.evil.test/a','https://user:pass@upload.apimart.ai/a'])await assert.rejects(safeDownload(url,['upload.apimart.ai']))
 assert.throws(()=>inspectImage(Buffer.from('<svg onload="x"/>')));assert.throws(()=>generationInput({...input(),resolution:'1K'}));assert.throws(()=>generationInput(input(10)))
 }finally{x.close()}
})
test('DeepSeek 单条输出保留完整上下文，格式失败不冒充交付',async()=>{
 let request:any;const p=new DeepSeek({...config},async(_u,i)=>{request=JSON.parse(String(i.body));return json({choices:[{finish_reason:'stop',message:{content:JSON.stringify({title:'标题',paragraphs:['正文'],tags:[]})}}]})})
 const v=await p.submit(generationInput({kind:'copy',count:1,prompt:'完整需求',platforms:['小红书'],versions:1,context:{product:'用户商品',brandRevision:'v7'}}),1)
 assert.equal(v.outputs?.length,1);assert.match(request.messages[1].content,/用户商品/);assert.match(request.messages[1].content,/v7/);assert.equal((await new DeepSeek({...config},async()=>json({choices:[]})).submit(generationInput({kind:'solution',count:1,prompt:'方案'}),1)).state,'failed')
})
test('转存部分失败在有界恢复后仅结算已保存原件',async()=>{
 let posts=0;const x=setup(async(_u,i)=>i.method==='POST'?json({code:200,data:[{task_id:`retention_${++posts}`}]}):json({code:200,data:{status:'completed',result:{images:[{url:[_u.endsWith('/retention_1')?'https://upload.apimart.ai/good.png':'https://upload.apimart.ai/bad.png']}]}}}))
 let now=Date.now();x.store.clock=()=>now
 const a=new AssetStore(x.store,join(x.dir,'assets'),async url=>{if(url.includes('bad'))throw Error('offline');return fixture});x.engine.assets=a
 try{const j=x.engine.create(x.owner,'retention-key',input(2));await x.engine.process(x.owner,j.id);await x.engine.process(x.owner,j.id);assert.equal(x.engine.view(x.owner,j.id).state,'running');now+=150001;await x.engine.process(x.owner,j.id);now+=150001;await x.engine.process(x.owner,j.id);assert.equal(x.engine.view(x.owner,j.id).state,'partial');assert.equal(x.engine.view(x.owner,j.id).delivered,1);assert.equal(x.store.entitlement(x.owner).gates.image.used,1);assert.equal(x.store.entitlement(x.owner).gates.image.reserved,0)}finally{x.close()}
})
test('两个 worker 同时处理同一任务只提交一次，租约释放后可恢复',async()=>{
 let posts=0,release!:()=>void,started!:()=>void;const ready=new Promise<void>(r=>started=r),blocked=new Promise<void>(r=>release=r)
 const x=setup(async(_u,i)=>{if(i.method==='POST'){posts++;started();await blocked;return json({code:200,data:[{task_id:'lease'}]})}return json({code:200,data:{status:'completed',result:{images:[{url:['https://upload.apimart.ai/a.png']}]}}})})
 try{const j=x.engine.create(x.owner,'worker-key',input());const processing=x.engine.process(x.owner,j.id);await ready;const other=new Store(join(x.dir,'db'));try{const worker=new Engine(other,{image:x.provider},x.assets,engineConfig);await worker.process(x.owner,j.id);assert.equal(posts,1)}finally{other.close()}release();await processing;await x.engine.process(x.owner,j.id);assert.equal(x.engine.view(x.owner,j.id).delivered,1);assert.equal(posts,1)}finally{x.close()}
})
test('无参考图 9 张在并发上限 4 下分轮推进，仍只有九次提交和一次结算',async()=>{
 let posts=0;const x=setup(async(url,init)=>init.method==='POST'?json({code:200,data:[{task_id:`limited_${++posts}`}]}):json({code:200,data:{status:'completed',cost:.01,result:{images:[{url:[`https://upload.apimart.ai/${url.split('/').at(-1)}.png`]}]}}}))
 try{
 x.engine.config.globalConcurrent=4
 const job=x.engine.create(x.owner,'limited-nine',input(9))
 await x.engine.process(x.owner,job.id);assert.equal(posts,4)
 assert.equal(x.store.entitlement(x.owner).gates.image.reserved,9)
 for(let round=0;round<4;round++)await x.engine.recover()
 const result=x.engine.view(x.owner,job.id);assert.equal(result.delivered,9);assert.equal(result.state,'completed')
 assert.equal(posts,9);assert.equal(x.store.all('SELECT * FROM usage_ledger').length,1)
 assert.equal(x.store.entitlement(x.owner).gates.image.used,9);assert.equal(x.store.entitlement(x.owner).gates.image.reserved,0)
 }finally{x.close()}
})

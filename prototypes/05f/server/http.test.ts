import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync,rmSync,readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Store } from './database.ts'
import { AssetStore } from './assets.ts'
import { Engine } from './engine.ts'
import { MockProvider } from './mock.ts'
import { createApp } from './http.ts'
import { validateState } from './resources.ts'
const dir=mkdtempSync(join(tmpdir(),'05f-http-'))
const sales={records:[{id:'r1',date:'2026-10-25',qty:2,orders:1,amount:12.34,productId:'p1',source:'manual'}],closed:[],products:[{id:'p1',name:'商品',short:'商品',spec:'规格',cat:'c1',price:10,upo:1,weight:1}],categories:[{id:'c1',name:'品类',color:'#ffffff'}],brief:null}
const style={traits:{warm:60,restrained:60,visual:60,pro:60,friendly:60},rules:[],words:[],bans:[],sample:''}
const brand={id:'brand1',name:'品牌',kind:'主品牌',color:'#ffffff',positioning:'定位',audience:'受众',intro:'简介',createdAt:'2026-10-25',updatedAt:'2026-10-25',owner:'伪造作者',role:'owner',files:[],currentId:'version1',draft:null,versions:[{id:'version1',label:'v1',createdAt:'2026-10-25',author:'伪造作者',source:'manual',note:'首次',pieces:0,style}]}
const brandState={brands:[brand],selectedId:'brand1',brief:{brandId:'brand1',name:'品牌',kind:'主品牌',color:'#ffffff',version:'v1',versionDate:'2026-10-25',linkedAt:'10/25',words:[],rules:0,bans:0,pieces:0,traits:[]}}
const editor={workId:null,versionId:null,baseLabel:null,savedAt:null,platform:'小红书',kind:'种草笔记',campaign:'活动',product:'商品',reason:'新草稿',title:'标题',paragraphs:[[{t:'正文'}]],tags:[],images:[],annotated:false,dirty:true,origin:'edit'}
test('HTTP 身份/CSRF/越权/权益门禁；P02 P03 P04 持久化及历史保护',async()=>{
 const store=new Store(join(dir,'db')),assets=new AssetStore(store,join(dir,'assets')),mock=new MockProvider(),engine=new Engine(store,{copy:mock,image:mock,solution:mock},assets,{enabled:true,dailyBudgetMicros:1000,userDailyBudgetMicros:1000,globalConcurrent:4,requestsPerMinute:100})
 // Bind a temporary port first, then construct the origin-checked application on the selected port.
 const net=await import('node:net');const probe=net.createServer();await new Promise<void>(r=>probe.listen(0,'127.0.0.1',r));const port=(probe.address() as {port:number}).port;await new Promise<void>(r=>probe.close(()=>r()))
 const origin=`http://127.0.0.1:${port}`,server=createApp(store,engine,assets,{origin});await new Promise<void>(r=>server.listen(port,'127.0.0.1',r))
 const client=()=>({cookie:'',csrf:'',async call(path:string,method='GET',value?:unknown,headers:Record<string,string>={}){const res=await fetch(origin+'/api/05f'+path,{method,headers:{Cookie:this.cookie,Origin:origin,'Content-Type':'application/json','X-CSRF-Token':this.csrf,...headers},...(value===undefined?{}:{body:JSON.stringify(value)})});const c=res.headers.get('set-cookie');if(c)this.cookie=c.split(';')[0];const data=await res.json();if(data.csrf)this.csrf=data.csrf;return {status:res.status,data}}})
 try{
 const a=client(),b=client();await a.call('/session');await b.call('/session')
 assert.equal((await a.call('/state/sales','PUT',{rev:0,value:sales},{'Idempotency-Key':'guest-save'})).status,403)
 const ar=await a.call('/auth/register','POST',{contact:'a@local.test',password:'password123',nickname:'账户甲',tier:'merchant'});assert.equal(ar.data.user.tier,'free');const owner=ar.data.user.id
 await b.call('/auth/register','POST',{contact:'b@local.test',password:'password123',nickname:'账户乙'})
 // Simulate cookie switching to B after A captured a draft: reject before job/quota/asset mutation.
 const beforeJobs=store.all('SELECT * FROM jobs').length, beforeAssets=store.all('SELECT * FROM assets').length
 const staleJob=await b.call('/jobs','POST',{kind:'copy',prompt:'账户甲私密内容',count:1,platforms:['小红书'],versions:1},{'Idempotency-Key':'stale-owner','X-05F-Owner':owner})
 assert.equal(staleJob.status,409);assert.equal(staleJob.data.error.code,'ACCOUNT_CHANGED')
 assert.equal((await b.call('/assets','POST',{base64:'ignored'},{'X-05F-Owner':owner})).status,409)
 assert.equal(store.all('SELECT * FROM jobs').length,beforeJobs);assert.equal(store.all('SELECT * FROM assets').length,beforeAssets)
 assert.equal((await b.call('/entitlements')).data.gates.copy.reserved,0)
 assert.equal((await a.call('/profile','PUT',{nickname:'恶意'}, {Origin:'https://evil.invalid'})).status,403)
 assert.equal((await a.call('/profile','PUT',{nickname:'恶意'}, {'X-CSRF-Token':'invalid'})).status,403)
 assert.equal((await a.call('/jobs','POST',{kind:'image',count:1,prompt:'图片'}, {'Idempotency-Key':'free-image'})).status,403)
 const jobsBeforeEstimate=store.all('SELECT * FROM jobs').length
 const estimate=await a.call('/creation/estimate','POST',{platforms:['小红书','微博'],versions:2,imageCount:0,tier:'merchant'})
 assert.equal(estimate.status,200);assert.equal(estimate.data.allowed,true);assert.deepEqual(estimate.data.required,{copy:4,image:0});assert.equal(estimate.data.owner,owner)
 assert.equal((await a.call('/creation/estimate','POST',{platforms:['小红书'],versions:1,imageCount:1})).data.allowed,false)
 assert.equal((await a.call('/creation/estimate','POST',{platforms:['小红书'],versions:1,imageCount:10})).status,400)
 assert.equal((await b.call('/creation/estimate','POST',{platforms:['小红书'],versions:1,imageCount:0},{'X-05F-Owner':owner})).status,409)
 assert.equal(store.all('SELECT * FROM jobs').length,jobsBeforeEstimate);assert.equal(store.entitlement(owner).gates.copy.reserved,0)
 const policies=(await a.call('/entitlements')).data;assert.equal(policies.plans.professional.monthCny,39);assert.equal(policies.plans.professional.yearCny,329);assert.equal(policies.plans.merchant.monthCny,99);assert.equal(policies.plans.merchant.yearCny,899);assert.equal(policies.paymentEnabled,false)
 assert.equal((await a.call('/upgrade','POST',{tier:'merchant'})).status,404);assert.equal((await a.call('/payments','POST',{plan:'merchant'})).status,404);assert.equal(store.entitlement(owner).user.tier,'free')
 const save=await a.call('/state/sales','PUT',{rev:0,value:sales},{'Idempotency-Key':'save-sales'});assert.equal(save.status,200);assert.equal(save.data.value.records[0].amountCents,1234)
 assert.equal((await b.call('/state/sales')).data.value,null)
 assert.equal((await a.call('/state/sales','PUT',{rev:0,value:sales},{'Idempotency-Key':'conflict-sales'})).status,409)
 const sb=await a.call('/state/brands','PUT',{rev:0,value:brandState},{'Idempotency-Key':'save-brands'});assert.equal(sb.status,200);assert.equal(sb.data.value.brands[0].versions[0].author,'账户甲')
 assert.equal((await b.call('/resources/brands/brand1')).status,404)
 const mutated=structuredClone(sb.data.value);mutated.brands[0].versions[0].style.sample='篡改历史'
 assert.equal((await a.call('/state/brands','PUT',{rev:1,value:mutated},{'Idempotency-Key':'alter-version'})).status,409)
 assert.equal((await a.call('/state/brands','PUT',{rev:1,value:{...sb.data.value,brands:[...sb.data.value.brands,{...brand,id:'brand2'}]}},{'Idempotency-Key':'over-brands'})).status,403)
 const version={id:'wv1',label:'v1',title:'标题',paragraphs:[[{t:'正文'}]],tags:[],images:[],savedAt:'2026-10-25',author:'假名',note:'初版',origin:'edit'}
 const work={id:'work1',platform:'小红书',kind:'种草',campaign:'活动',product:'商品',brand:'品牌',owner:'假名',role:'owner',createdAt:'2026-10-25',favorite:false,currentId:'wv1',versions:[version]}
 const lib={works:[work],stash:[],editor}
 const sl=await a.call('/state/library','PUT',{rev:0,value:lib},{'Idempotency-Key':'save-library'});assert.equal(sl.status,200);assert.equal(sl.data.value.works[0].versions[0].author,'账户甲')
 assert.equal((await b.call('/resources/library/work1')).status,404)
 await a.call('/profile','PUT',{nickname:'账户改名'});const next=structuredClone(sl.data.value);next.works[0].versions.push({...version,id:'wv2',label:'v2'});next.works[0].currentId='wv2'
 const v2=await a.call('/state/library','PUT',{rev:1,value:next},{'Idempotency-Key':'append-version'});assert.equal(v2.status,200);assert.deepEqual(v2.data.value.works[0].versions.map((v:any)=>v.author),['账户甲','账户改名'])
 const asset=await a.call('/assets','POST',{base64:readFileSync(new URL('./fixtures/mock.png',import.meta.url)).toString('base64')});assert.equal(asset.status,201);assert.equal((await b.call(`/assets/${asset.data.assetId}`)).status,404)
 const j=await a.call('/jobs','POST',{kind:'copy',prompt:'完整需求',count:1,platforms:['小红书'],versions:1,brandId:'brand1',brandRevision:'version1'},{'Idempotency-Key':'copy-job'});assert.equal(j.status,202);assert.equal((await b.call(`/jobs/${j.data.id}`)).status,404);await engine.process(owner,j.data.id);assert.equal((await a.call('/entitlements')).data.gates.copy.remaining,29);const delivered=engine.view(owner,j.data.id).outputs[0];assert.equal(delivered.platform,'小红书');assert.equal(delivered.versionIndex,0);const generated={...v2.data.value,editor:{...editor,title:delivered.title,paragraphs:delivered.paragraphs.map((t:string)=>[{t}]),tags:delivered.tags,generationVersion:'A'}};assert.equal((await a.call('/state/library','PUT',{rev:2,value:generated},{'Idempotency-Key':'save-generated'})).status,200);assert.equal((await a.call('/entitlements')).data.gates.copy.remaining,29)
 assert.equal((await a.call('/jobs','POST',{kind:'copy',prompt:'完整需求',count:1,platforms:['小红书'],versions:1,brandId:'brand1',brandRevision:'version1'},{'Idempotency-Key':'copy-job'})).data.id,j.data.id)
 await a.call('/auth/logout','POST',{});assert.equal((await a.call('/state/sales')).status,401);await a.call('/session');await a.call('/auth/login','POST',{contact:'a@local.test',password:'password123'});assert.equal((await a.call('/state/sales')).data.value.records[0].id,'r1')
 }finally{await new Promise<void>(r=>server.close(()=>r()));store.close();rmSync(dir,{recursive:true,force:true})}
})
test('U07/U11/U26 服务端对应验收：重启恢复销售/目录/品牌修订；北京时间跨日刷新',()=>{
 const dir=mkdtempSync(join(tmpdir(),'05f-contract-'));let now=Date.parse('2026-10-24T15:59:59Z'),s=new Store(join(dir,'db'),()=>now)
 try{const owner=s.register('persist@local.test','password123','账户甲','local').user.id;const guest=s.guest('guest').user.id
 s.saveState(owner,'sales',0,sales,'save-sales', (p,n,u)=>validateState(s,'sales',p,n,u));s.saveState(owner,'brands',0,brandState,'save-brands',(p,n,u)=>validateState(s,'brands',p,n,u))
 const j=s.reserve(guest,'daily-job',{kind:'copy',prompt:'需求',count:1,platforms:['小红书'],versions:1});s.settle(guest,j.id,[{}],'completed');s.close();now+=2000;s=new Store(join(dir,'db'),()=>now)
 assert.equal((s.state(owner,'sales').value as any).records[0].amountCents,1234);const b=s.state(owner,'brands').value as any;assert.equal(b.brief.version,b.brands[0].versions[0].label);assert.equal(s.entitlement(guest).gates.copy.used,0);assert.equal(s.entitlement(guest).gates.copy.remaining,2)
 }finally{s.close();rmSync(dir,{recursive:true,force:true})}
})

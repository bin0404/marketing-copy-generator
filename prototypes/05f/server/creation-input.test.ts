// Author: 李斌. No live credentials or network: exercise the production contract and adapters.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { buildCreationInput05F, createCreationDraft05F, type CreationDraft05F } from '../src/shared/creationInput05f.ts'
import { generationInput } from './policy.ts'
import { APIMart, DeepSeek } from './providers.ts'
import { Store } from './database.ts'
import { Engine } from './engine.ts'
const fields:CreationDraft05F={
  prompt:'完整自然语言第一行：不要删减。\n第二行：商品名称以用户输入为准。\n尾行保留！',
  product:'手工瓷杯',topic:'新品发布',keywords:['窑变','手作'],tags:['#新茶器'],goal:'引导收藏',wordCount:'500–600 字',
  specification:'300ml',sellingPoints:['手工制作'],audience:'茶爱好者',tone:['自然','克制'],toneTraits:[{label:'自然',value:80}],
  imageStyle:'自然光',imageDimensions:{width:1080,height:1440},references:['asset_1'],imageCount:9,
}
const selection={platforms:['小红书','微博'],versions:2,campaign:'上新季',contentKind:'笔记',platformRequirements:[{platform:'小红书',kind:'笔记',length:'500–600 字'},{platform:'微博',kind:'短博文',length:'140 字'}],brand:{brandId:'brand_1',revisionId:'revision_1'},marketing:{goal:'提高收藏'}}
const json=(value:unknown)=>new Response(JSON.stringify(value),{headers:{'Content-Type':'application/json'}})

test('账户 A → B → A 销毁私有输入、参考图及扩展字段，迟到输入事件失效',()=>{
 const defaults={prompt:'公开演示需求',references:[],imageCount:3},draft=createCreationDraft05F(defaults)
 let changes=0;const unsubscribe=draft.subscribe(()=>changes++)
 draft.changeOwner('A');const a=draft.epoch();Object.assign(draft.value,fields)
 draft.changeOwner('B');assert.deepEqual(draft.value,defaults);assert.equal(changes,2)
 draft.setPrompt('迟到的甲账户私密需求',a);assert.equal(draft.value.prompt,defaults.prompt)
 assert.throws(()=>draft.assertOwner('A',a),/账户已变化/)
 draft.setPrompt('乙账户的新内容',draft.epoch());draft.changeOwner('B');assert.equal(draft.value.prompt,'乙账户的新内容')
 draft.changeOwner('A');assert.deepEqual(draft.value,defaults);assert.throws(()=>draft.assertOwner('A',a),/账户已变化/)
 unsubscribe();draft.changeOwner('C');assert.equal(changes,3)
})
for(const kind of ['copy','image'] as const)test(`${kind} 同一平级契约完整保留所有已填字段、自然语言、引用和平台要求`,()=>{
 const request=buildCreationInput05F(kind,fields,selection),parsed=generationInput(JSON.parse(JSON.stringify(request)))
 for(const [key,value] of Object.entries(fields).filter(([key])=>!['references','imageCount'].includes(key)))assert.deepEqual(parsed[key as keyof typeof parsed],value,key)
 assert.equal(parsed.count,kind==='copy'?4:9);assert.deepEqual(parsed.referenceIds,fields.references)
 assert.deepEqual(parsed.platforms,selection.platforms);assert.equal(parsed.versions,2)
 assert.deepEqual(parsed.marketing,selection.marketing);assert.equal(parsed.brandId,'brand_1');assert.equal(parsed.brandRevision,'revision_1')
 assert.deepEqual(parsed.platformRequirements,selection.platformRequirements);assert.equal(parsed.campaign,'上新季');assert.equal(parsed.contentKind,'笔记')
 assert.equal(parsed.context,undefined)
 request.keywords!.push('修改快照');assert.deepEqual(fields.keywords,['窑变','手作'])
})
test('输入字段冲突明确报错；不从自然语言猜测或覆盖商品、目标、字数',()=>{
 assert.throws(()=>buildCreationInput05F('copy',{...fields,campaign:'旧活动'},selection),/创作字段冲突：campaign/)
 const request=generationInput(buildCreationInput05F('copy',{...fields,prompt:'请写另一个商品的 100 字导购，不要收藏'},selection))
 assert.equal(request.product,'手工瓷杯');assert.equal(request.wordCount,'500–600 字');assert.equal(request.goal,'引导收藏');assert.match(request.prompt,/100 字/)
 for(const bad of [{keywords:'bad'},{goal:4},{imageDimensions:{width:0,height:1440}},{platformRequirements:[{}]}])assert.throws(()=>generationInput({...request,...bad}))
})
test('APIMart 同一 prompt 槽无损承载完整平级创作契约，不只传自然语言',async()=>{
 let body:any;const adapter=new APIMart({key:'mock-only',live:true,unitBudgetMicros:1,costUnit:'unknown'},async(_url,init)=>{body=JSON.parse(String(init.body));return json({code:200,data:[{task_id:'contract'}]})})
 const input=generationInput(buildCreationInput05F('image',fields,selection));await adapter.submit(input,9,['data:image/png;base64,test'])
 const brief=JSON.parse(body.prompt)
 for(const key of ['prompt','product','topic','keywords','tags','goal','wordCount','tone','sellingPoints','platformRequirements','marketing','brandRevision','platforms','versions'])assert.deepEqual(brief[key],input[key as keyof typeof input],key)
 assert.equal(body.n,9);assert.equal(body.image_urls.length,1)
})

test('Engine → DeepSeek 批次与品牌解析不覆盖原字段；冲突结果无用户额度扣减',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'05f-brief-')),store=new Store(join(dir,'db'))
 try{
 const owner=store.register('contract@local.test','password123','李斌','local').user.id
 store.saveState(owner,'brands',0,{brands:[{id:'brand_1',versions:[{id:'revision_1',style:{sample:'品牌语气样例'}}]}]},'brand-seed',(_p,n)=>n)
 store.saveState(owner,'sales',0,{brief:selection.marketing},'sales-seed',(_p,n)=>n)
 let conflict=false;const submitted:any[]=[]
 const provider=new DeepSeek({key:'mock-only',live:true,unitBudgetMicros:1,pricing:{version:'input-contract-fixture-only',currency:'USD',effectiveFrom:0,expiresAt:4102444800000,inputMicrosPerMillion:1,outputMicrosPerMillion:1,maxInputBytes:100000,maxOutputTokens:4000}},async(_url,init)=>{
  const body=JSON.parse(String(init.body));assert.match(body.messages[0].content,/fields are peers/)
  submitted.push(JSON.parse(body.messages[1].content))
  return json({choices:[{finish_reason:'stop',message:{content:JSON.stringify(conflict?{conflicts:['字数要求同时为 100 字和 500–600 字']}:{title:'测试',paragraphs:['测试正文'],tags:[]})}}]})
 })
 const engine=new Engine(store,{copy:provider},{references:()=>[],retain:async()=>{throw Error('unused')}},{enabled:true,dailyBudgetMicros:1000,userDailyBudgetMicros:1000,globalConcurrent:10,requestsPerMinute:100})
 const raw={...buildCreationInput05F('copy',fields,selection),context:{legacy:'原有上下文'}}
 const job=engine.create(owner,'contract-job',raw);await engine.process(owner,job.id)
 assert.equal(submitted.length,4);assert.equal(engine.view(owner,job.id).delivered,4)
 for(const [index,body] of submitted.entries()){
  for(const [key,value] of Object.entries(generationInput(raw)))assert.deepEqual(body[key],value,key)
  assert.deepEqual(body.brandSnapshot,{id:'revision_1',style:{sample:'品牌语气样例'}})
  assert.equal(body.targetPlatform,selection.platforms[Math.floor(index/2)]);assert.equal(body.batchVersion,index%2+1);assert.equal(body.deliveryCount,1)
 }
 conflict=true;const next=engine.create(owner,'conflict-job',{...raw,prompt:'只写 100 字'})
 await engine.process(owner,next.id);const result=engine.view(owner,next.id)
 assert.equal(result.state,'failed');assert.match(result.error!,/创作要求冲突/);assert.equal(result.delivered,0)
 assert.equal(store.entitlement(owner).gates.copy.used,4);assert.equal(store.entitlement(owner).gates.copy.reserved,0)
 }finally{store.close();rmSync(dir,{recursive:true,force:true})}
})

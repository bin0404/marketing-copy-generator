// Author: 李斌. Phase one only: controlled data, persistence, protocol and quota Mock tests.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createCreationDraft05F, buildCreationInput05F, draftKey05F } from '../src/shared/creationInput05f.ts'
import { creationAmounts05F, estimateCreation05F } from '../src/shared/creationEstimate05f.ts'
import { createMembershipDisplay05F, membershipView05F, type ServerMembership05F } from '../src/shared/membershipView05f.ts'
import { generationInput, PLANS } from './policy.ts'
import { Store } from './database.ts'
import { Engine } from './engine.ts'
import { MockProvider } from './mock.ts'
class MemoryStorage {
  data=new Map<string,string>();fail=false
  getItem(key:string){if(this.fail)throw Error('denied');return this.data.get(key)??null}
  setItem(key:string,value:string){if(this.fail)throw Error('full');this.data.set(key,value)}
  removeItem(key:string){if(this.fail)throw Error('denied');this.data.delete(key)}
}
const initial={prompt:'',references:[],imageCount:3}
const selection={platforms:['小红书','微博'],versions:2}
const copy=(prompt='需求')=>({kind:'copy',prompt,count:1,platforms:['小红书'],versions:1})
function fixture() {
  const store=new Store(':memory:'),owner=store.register('prepare@local.test','password123','李斌','test').user.id
  store.grant(owner,'professional')
  const provider=new MockProvider(),engine=new Engine(store,{copy:provider,image:provider},{references:()=>[],retain:async(_o,_j,slot)=>({assetId:slot,url:'/mock-owned'})},{enabled:true,dailyBudgetMicros:1000,userDailyBudgetMicros:1000,globalConcurrent:4,requestsPerMinute:100})
  return {store,owner,engine}
}
test('全部可编辑字段通过受控更新、快照及服务端校验，无损传递粘贴的多行内容',()=>{
 const draft=createCreationDraft05F(initial);draft.changeOwner('A')
 const fields={prompt:' 首行\n\n粘贴第二行\t末行 ',product:'瓷杯',topic:'新品',keywords:['手工','窑变'],tags:['#茶器'],audience:'茶爱好者',goal:'收藏',writingStyle:'叙事',tone:['克制'],facts:'来源：客户确认\n容量 300ml，未经确认不写价格',minWords:100,maxWords:300,imageCount:9,imageSize:'16:9',imageResolution:'4K'}
 for(const [key,value] of Object.entries(fields))draft.update(key as keyof typeof fields,value as never)
 const payload=buildCreationInput05F('image',draft.forRequest(),selection),parsed=generationInput(payload)
 for(const [key,value] of Object.entries(fields))if(!['imageCount','imageSize','imageResolution'].includes(key))assert.deepEqual(parsed[key as keyof typeof parsed],value)
 assert.equal(parsed.size,'16:9');assert.equal(parsed.resolution,'4K');assert.equal(parsed.count,9)
 const snapshot=draft.snapshot();snapshot.value.prompt='外部篡改';assert.equal(draft.value.prompt,fields.prompt)
 assert.throws(()=>draft.update('tier' as never,'merchant' as never),/未知/)
})
test('字数单侧为空、上下限、不限和非法数字；保留原始非法编辑直到用户修正',()=>{
 const draft=createCreationDraft05F(initial);draft.changeOwner('A');draft.update('product','商品')
 draft.setNumeric('minWords','100');draft.setNumeric('maxWords','');assert.equal(draft.forRequest().minWords,100);assert.equal(draft.forRequest().maxWords,undefined)
 draft.setNumeric('minWords','');draft.setNumeric('maxWords','200');assert.equal(draft.forRequest().minWords,undefined)
 draft.setNumeric('minWords','201');assert.throws(()=>draft.forRequest(),/上限不能小于下限/)
 draft.update('unlimitedWords',true);assert.throws(()=>draft.forRequest(),/不能同时设置/);assert.equal(draft.value.maxWords,200)
 draft.setNumeric('minWords','');draft.setNumeric('maxWords','');assert.equal(draft.forRequest().unlimitedWords,true)
 draft.update('unlimitedWords',false)
 for(const raw of ['-1','1.5','abc','NaN','Infinity','1e3',' 12 ','9007199254740992']){draft.setNumeric('minWords',raw);assert.equal(draft.snapshot().numbers.minWords,raw);assert.throws(()=>draft.forRequest())}
 draft.setNumeric('minWords','0');assert.equal(draft.forRequest().minWords,0)
 for(const invalid of [{minWords:3,maxWords:2},{minWords:'3'},{unlimitedWords:true,maxWords:20},{unlimitedWords:'true'}])assert.throws(()=>generationInput({...copy(),...invalid}))
})
test('字段缺省与长度边界：结构化字段可单独创作，空请求拒绝，长文本不静默截断',()=>{
 assert.equal(generationInput({...copy(''),product:'仅商品'}).product,'仅商品')
 assert.equal(generationInput({...copy(),prompt:undefined,topic:'仅主题'}).prompt,'')
 assert.throws(()=>generationInput(copy('   ')))
 for(const [key,max] of [['prompt',16000],['facts',16000],['product',2000],['writingStyle',2000]] as const){assert.equal((generationInput({...copy(),[key]:'字'.repeat(max)}) as any)[key].length,max);assert.throws(()=>generationInput({...copy(),[key]:'字'.repeat(max+1)}))}
 assert.throws(()=>generationInput({...copy(),keywords:Array(101).fill('词')}));assert.throws(()=>generationInput({...copy(),tags:['字'.repeat(1001)]}))
 for(const platforms of [[],[''],[' '],['甲','甲']])assert.throws(()=>buildCreationInput05F('copy',{...initial,prompt:'需求'},{platforms,versions:1}))
 assert.throws(()=>generationInput({...copy(),platforms:[' ']}))
})
test('刷新恢复全部草稿和非法数字编辑；A→B、登出销毁旧数据，迟到事件无效',()=>{
 const storage=new MemoryStorage(),messages:string[]=[],options={storage:()=>storage,notice:(x:string)=>messages.push(x)}
 const a=createCreationDraft05F(initial,options);a.changeOwner('A');a.setPrompt('私有\n粘贴内容',a.epoch());a.update('facts','真实素材');a.update('references',['asset_A']);a.setNumeric('imageCount','abc')
 const reload=createCreationDraft05F(initial,options);reload.changeOwner('A');assert.equal(reload.value.prompt,'私有\n粘贴内容');assert.equal(reload.snapshot().numbers.imageCount,'abc');assert.throws(()=>reload.forRequest())
 reload.setNumeric('imageCount','0');reload.update('facts',undefined);const second=createCreationDraft05F(initial,options);second.changeOwner('A');assert.equal(second.value.facts,undefined);assert.equal(second.value.imageCount,0)
 const epoch=second.epoch();second.changeOwner('B');assert.deepEqual(second.value,initial);assert.equal(storage.getItem(draftKey05F('A')),null);second.setPrompt('迟到的 A',epoch);assert.equal(second.value.prompt,'')
 second.setPrompt('B 私密',second.epoch());second.changeOwner('guest');assert.equal(storage.getItem(draftKey05F('B')),null);assert.deepEqual(second.value,initial);assert.equal(messages.length,0)
})
test('存储拒写明确失败且保留内存；损坏/伪造账户草稿不恢复、不覆盖原始记录',()=>{
 const storage=new MemoryStorage(),messages:string[]=[],options={storage:()=>storage,notice:(x:string)=>messages.push(x)},draft=createCreationDraft05F(initial,options)
 draft.changeOwner('A');storage.fail=true;draft.setPrompt('内存输入',draft.epoch());assert.equal(draft.save(),false);assert.equal(draft.value.prompt,'内存输入');assert.match(messages.at(-1)!,/保存失败/)
 storage.fail=false;assert.equal(draft.save(),true)
 for(const raw of ['{bad',JSON.stringify({version:1,owner:'B',value:initial,numbers:{}}),JSON.stringify({version:1,owner:'A',value:{...initial,tier:'merchant'},numbers:{}})]){
 storage.setItem(draftKey05F('A'),raw);const restored=createCreationDraft05F(initial,options);restored.changeOwner('A');assert.deepEqual(restored.value,initial);assert.equal(restored.save(),false);assert.equal(storage.getItem(draftKey05F('A')),raw)
 }
})
test('图片 0–9 受控数量、键盘数字与步进边界；规格独立，不假称精确像素输出',()=>{
 const draft=createCreationDraft05F(initial);draft.changeOwner('A');draft.update('product','商品')
 for(const n of [0,1,9]){draft.setNumeric('imageCount',String(n));assert.equal(buildCreationInput05F('image',draft.forRequest(),selection).count,n)}
 draft.stepImages(1);assert.equal(draft.value.imageCount,9);draft.update('imageCount',0);draft.stepImages(-1);assert.equal(draft.value.imageCount,0)
 for(const raw of ['','10','-1','1.5','abc']){draft.setNumeric('imageCount',raw);assert.throws(()=>draft.forRequest());assert.equal(draft.stepImages(1),false)}
 draft.setNumeric('imageCount','1');draft.update('imageSize','auto');assert.throws(()=>draft.forRequest(),/参考图/);draft.update('references',['asset']);assert.equal(draft.forRequest().imageSize,'auto')
 draft.update('imageDimensions',{width:500,height:700});assert.equal(buildCreationInput05F('image',draft.forRequest(),selection).size,'auto')
 draft.update('imageResolution','1K');assert.throws(()=>draft.forRequest(),/2K/)
})
test('多平台×版本和图片预估，账户不匹配或畸形余额拒绝；预估不占用额度',()=>{
 const {store,owner}=fixture();try{
 for(const [platforms,versions,imageCount] of [[['甲'],1,0],[['甲','乙'],3,1],[['甲','乙','丙'],5,9]] as const){const quantities={platforms:[...platforms],versions,imageCount};const estimate=estimateCreation05F(quantities,store.entitlement(owner),owner);assert.deepEqual(estimate.required,{copy:platforms.length*versions,image:imageCount});assert.equal(estimate.allowed,true);assert.equal(estimate.currencyCost,null)}
 assert.equal(store.all('SELECT * FROM jobs').length,0);assert.equal(store.entitlement(owner).gates.copy.reserved,0)
 assert.throws(()=>estimateCreation05F({...selection,imageCount:0},store.entitlement(owner),'other'))
 for(const q of [{...selection,imageCount:10},{...selection,imageCount:0,versions:0},{...selection,imageCount:0,platforms:['甲','甲']}])assert.throws(()=>creationAmounts05F(q))
 const bad=store.entitlement(owner);bad.gates.copy.remaining=999;assert.throws(()=>estimateCreation05F({...selection,imageCount:0},bad,owner),/不一致/)
 }finally{store.close()}
})
test('预估不是预留：余额竞争和权限下降后由服务端拒绝；降级后零图片仍零调用',async()=>{
 const {store,owner,engine}=fixture();try{
 assert.equal(estimateCreation05F({...selection,imageCount:9},store.entitlement(owner),owner).allowed,true)
 store.grant(owner,'free');assert.throws(()=>engine.create(owner,'after-downgrade',{kind:'image',prompt:'图',count:9}),/权益/)
 const first=engine.create(owner,'copy-current',copy());await engine.process(owner,first.id)
 const guest=store.guest('g').user.id;assert.equal(estimateCreation05F({platforms:['甲'],versions:2,imageCount:0},store.entitlement(guest),guest).allowed,true)
 const used=engine.create(guest,'use-before-submit',copy());await engine.process(guest,used.id)
 assert.throws(()=>engine.create(guest,'stale-estimate',{...copy(),count:2,versions:2}),/额度不足/)
 store.grant(owner,'professional');const image=engine.create(owner,'image-before-downgrade',{kind:'image',prompt:'图',count:1});await engine.process(owner,image.id);store.grant(owner,'free')
 const zero=engine.create(owner,'zero-after-downgrade',{kind:'image',prompt:'',count:0});assert.equal(engine.view(owner,zero.id).delivered,0);assert.equal(engine.view(owner,zero.id).state,'completed');assert.equal(store.entitlement(owner).gates.image.used,1)
 }finally{store.close()}
})
test('四档服务端策略精确映射，月/年只显示；权益、剩余和北京时间重置不乘 12',()=>{
 const {store,owner}=fixture();try{
 const server=store.entitlement(owner) as ServerMembership05F,display=createMembershipDisplay05F()
 const monthly=display.view(server,owner);assert.deepEqual(monthly.cards.map(x=>x.name),['访客','免费','个人专业','商家进阶'])
 assert.deepEqual(monthly.cards.map(x=>x.amountCents),[0,0,3900,9900]);assert.deepEqual(monthly.cards.map(x=>x.quotas),Object.values(PLANS).map(p=>({copy:p.copy,image:p.image,solution:p.solution,brands:p.brands})))
 display.setBilling('year');const annual=display.view(server,owner);assert.deepEqual(annual.cards.map(x=>x.amountCents),[0,0,32900,89900]);assert.equal(annual.cards[2].priceLabel,'¥329/年');assert.equal(annual.cards[2].monthlyEquivalentCents,2742)
 assert.deepEqual(annual.gates,monthly.gates);assert.deepEqual(annual.cards.map(x=>x.quotas),monthly.cards.map(x=>x.quotas));assert.equal(annual.cards[0].quotaPeriod,'day');assert.equal(annual.cards[2].quotaPeriod,'month')
 assert.deepEqual(display.purchase(),{ok:false,code:'PAYMENT_NOT_AVAILABLE',message:'尚未开放'});assert.equal(store.entitlement(owner).user.tier,'professional');assert.equal(store.all('SELECT * FROM jobs').length,0)
 assert.throws(()=>membershipView05F(server,'year','other'));assert.throws(()=>membershipView05F({...server,plans:{} as any},'month',owner));assert.throws(()=>display.setBilling('forever' as any))
 store.grant(owner,'free');assert.equal(display.view(store.entitlement(owner) as ServerMembership05F,owner).cards[1].selected,true)
 }finally{store.close()}
})

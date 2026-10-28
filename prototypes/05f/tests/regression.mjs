import {setMaxListeners} from 'node:events';
import assert from 'node:assert/strict';import fs from 'node:fs';
class Storage {m=new Map();getItem(k){return this.m.get(k)??null}setItem(k,v){this.m.set(k,String(v))}removeItem(k){this.m.delete(k)}clear(){this.m.clear()}}
let oscillators=0;
let lockQueue=Promise.resolve();Object.defineProperty(globalThis.navigator,'locks',{configurable:true,value:{request:(_key,fn)=>{const next=lockQueue.then(fn);lockQueue=next.catch(()=>{});return next}}});
class AudioContext {state='running';currentTime=0;destination={};createGain(){return{gain:{value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){}}}createOscillator(){return{frequency:{value:0},connect(){},start(){oscillators++},stop(){}}}}
const ev=new EventTarget();setMaxListeners(0,ev);globalThis.window={sessionStorage:new Storage(),localStorage:new Storage(),addEventListener:ev.addEventListener.bind(ev),AudioContext};globalThis.document={documentElement:{dataset:{}}};
const sale=await import('../src/candidates/c05f/sales05f.ts');
const sales=await import('../src/candidates/c05f/salesStore05f.ts');
const brand=await import('../src/candidates/c05f/brand05f.ts');
const brands=await import('../src/candidates/c05f/brandStore05f.ts');
const libdata=await import('../src/candidates/c05f/library05f.ts');
const lib=await import('../src/candidates/c05f/libraryStore05f.ts');
const account=await import('../src/candidates/c05f/accountStore05f.ts');
const sound=await import('../src/candidates/c05f/sound05f.ts');
const router=await import('../src/app/router.ts');
const results=[];
const a=lib.libraryActions05F;const snapshot=lib.useLibrary05F;
async function test(id,name,fn){try{const detail=await fn();results.push({id,name,status:'PASS',detail});console.log('PASS',id,name);}catch(e){results.push({id,name,status:'FAIL',detail:e.message});console.log('FAIL',id,name,e.message)}}
await test('U01','所有主路由和账户子页解析往返',async()=>{for(const h of ['#/fusion','#/fusion/analytics','#/fusion/brand','#/fusion/library','#/fusion/account','#/fusion/account/plan','#/fusion/account/prefs','#/fusion/account/help'])assert.equal(router.routeHref(router.parseHash(h)),h);assert.equal(router.parseHash('#/fusion/account/bad').section,'profile');});
await test('U02','销售筛选汇总与原始记录求和一致',async()=>{for(const f of [sale.defaultFilters05F,{...sale.defaultFilters05F,cat:sale.categories05F[0].id},{...sale.defaultFilters05F,minAmount:500}]){const s=sale.summarize(sales.useSalesStore05F(),f);const rows=sale.initialRecords05F.filter(r=>sale.inRange(r.date,f)&&sale.matchesScope(r,f));assert.ok(Math.abs(s.totals.amount-rows.reduce((x,r)=>x+r.amount,0))<1e-6);assert.equal(s.totals.qty,rows.reduce((x,r)=>x+r.qty,0));}});
await test('U03','CSV示例识别7条有效和1条无效',async()=>{const r=sale.parseSalesCsv(sale.sampleCsv05F.text);assert.equal(r.rows.filter(r=>r.record).length,7);assert.equal(r.rows.filter(r=>r.issue).length,1)});
await test('U04','CSV不可能日期、负数和商品品类冲突被拒绝',async()=>{for(const row of ['2026-02-30,桂花乌龙冷泡茶礼盒,冷泡茶,1,2,1','2026-10-18,桂花乌龙冷泡茶礼盒,冷泡茶,-1,2,1','2026-10-18,桂花乌龙冷泡茶礼盒,袋泡茶,1,2,1'])assert.ok(!sale.parseSalesCsv(sale.csvColumns05F.join(',')+'\n'+row).rows[0].record)});
await test('U05','CSV显式非法订单量不能静默替换',async()=>{const r=['-1','abc','1.5'].map(x=>sale.parseSalesCsv(sale.csvColumns05F.join(',')+'\n2026-10-18,桂花乌龙冷泡茶礼盒,冷泡茶,14,1792,'+x).rows[0]);assert.ok(r.every(x=>!x.record),JSON.stringify(r.map(x=>({input:x.cells.orders,orders:x.record?.orders,note:x.note}))));});
await test('U06','录入销售自动取消当天零销售标记',async()=>{await sales.salesActions05F.markZero('2026-10-18','验收');const r=await sales.salesActions05F.add({date:'2026-10-18',productId:sale.products05F[0].id,qty:1,orders:1,amount:88});assert.ok(!sales.useSalesStore05F().closed.some(x=>x.date===r.date));});
await test('U07','销售新增记录刷新后保留',async()=>{const before=sales.useSalesStore05F().records.length;const fresh=await import('../src/candidates/c05f/salesStore05f.ts?reload-sales');assert.equal(fresh.useSalesStore05F().records.length,before,'新增记录刷新后丢失');});
await test('U08','仅销量变更应使营销建议标记过期',async()=>{const original=sales.useSalesStore05F();const f=sale.defaultFilters05F;const s=sale.summarize(original,f);const row=s.records[0];const altered={...original,records:original.records.map(r=>r.id===row.id?{...r,qty:r.qty+7}:r)};const t=sale.summarize(altered,f);assert.notEqual(sale.analysisKey05F(original,f),sale.analysisKey05F(altered,f));;});
await test('U09','品牌发布与历史版本恢复不覆盖旧版本',async()=>{const b=await brands.brandActions05F.create({name:'验收品牌',kind:'子品牌',color:'#123456',positioning:'定位',audience:'人群',intro:'介绍'});await brands.brandActions05F.startDraft(b.id);const v1=await brands.brandActions05F.publish(b.id,'初版');await brands.brandActions05F.startDraft(b.id);await brands.brandActions05F.editDraft(b.id,s=>({...s,sample:'新样本'}));const v2=await brands.brandActions05F.publish(b.id,'二版');await brands.brandActions05F.setCurrent(b.id,v1.id);const final=brands.useBrandStore05F().brands.find(x=>x.id===b.id);assert.equal(final.versions.length,2);assert.equal(final.currentId,v1.id);assert.notEqual(v1.style.sample,v2.style.sample);await brands.brandActions05F.setBrief(brands.briefOf05F(final,v1));});
await test('U10','品牌关联快照在发布新版后保持原版本',async()=>{const state=brands.useBrandStore05F();const b=state.brands.find(x=>x.id===state.brief.brandId);const old=JSON.stringify(state.brief);await brands.brandActions05F.startDraft(b.id);await brands.brandActions05F.publish(b.id,'第三版');assert.equal(JSON.stringify(brands.useBrandStore05F().brief),old);});
await test('U11','品牌档案与P01关联卡刷新后引用一致',async()=>{const fresh=await import('../src/candidates/c05f/brandStore05f.ts?reload-brand');const st=fresh.useBrandStore05F();assert.ok(st.brands.some(b=>b.id===st.brief.brandId),'品牌消失，但P01关联卡保留：'+st.brief.name);});
await test('U12','P04收藏去重、暂存去重与30项上限',async()=>{a.reset();const initial=snapshot();const w=initial.works.find(w=>!w.favorite);a.toggleFavorite(w.id);assert.ok(snapshot().works.find(x=>x.id===w.id).favorite);assert.equal(snapshot().works.length,initial.works.length);assert.equal(a.addStash('title',{text:'验收唯一片段'},'test'),'ok');assert.equal(a.addStash('title',{text:'验收唯一片段'},'test'),'dup');for(let i=0;i<40;i++)a.addStash('title',{text:'验收片段'+i},'test');assert.equal(snapshot().stash.length,30);assert.equal(a.addStash('title',{text:'超上限'},'test'),'full');});
await test('U13','编辑保存追加版本，原内容不变',async()=>{const s=snapshot(),base=s.works.find(x=>x.id===s.editor.workId),original=JSON.stringify(base.versions);a.editEditor('验收新标题',['第一段','第二段']);const r=a.saveEditor();assert.equal(JSON.stringify(r.work.versions.slice(1)),original);assert.equal(r.work.versions.length,base.versions.length+1);assert.equal(r.version.title,'验收新标题');assert.equal(snapshot().editor.dirty,false);});
await test('U14','恢复旧版不改历史，保存时追加新版本',async()=>{const s=snapshot(),w=s.works.find(x=>x.id===s.editor.workId),old=JSON.stringify(w.versions),v=w.versions.at(-1);assert.ok(a.restore(w.id,v.id));assert.equal(JSON.stringify(snapshot().works.find(x=>x.id===w.id).versions),old);assert.equal(snapshot().editor.dirty,true);const r=a.saveEditor();assert.equal(r.work.versions.length,w.versions.length+1);assert.equal(r.version.title,v.title);});
await test('U15','共享作品复制不覆盖他人作品',async()=>{const w=snapshot().works.find(w=>w.role==='viewer'),old=JSON.stringify(w);a.restore(w.id,w.currentId);a.editEditor('副本',['正文']);const r=a.saveEditor();assert.equal(r.created,true);assert.notEqual(r.work.id,w.id);assert.equal(JSON.stringify(snapshot().works.find(x=>x.id===w.id)),old);});
await test('U16','组合暂存与删除原作后继续编辑',async()=>{a.openComposition({title:'组合',bodies:['文案'],images:[],platform:'小红书'});const r=a.saveEditor();a.removeWork(r.work.id);assert.equal(snapshot().editor.title,'组合');assert.equal(snapshot().editor.workId,null);assert.equal(snapshot().editor.dirty,true);assert.ok(!snapshot().works.some(x=>x.id===r.work.id));});
await test('U17','P04刷新恢复全部作品、暂存和编辑器',async()=>{const before=snapshot();const fresh=await import('../src/candidates/c05f/libraryStore05f.ts?reload-library');const after=fresh.useLibrary05F();for(const k of ['works','stash','editor'])assert.deepEqual(after[k],JSON.parse(JSON.stringify(before[k])));});
await test('U18','账户身份、资料与偏好刷新恢复',async()=>{account.accountActions05F.simulate('free');account.accountActions05F.saveProfile({...account.getAccount05F().profile,nickname:'验收甲'});account.prefsActions05F.set('bg',false);const fresh=await import('../src/candidates/c05f/accountStore05f.ts?reload-account');assert.equal(fresh.getAccount05F().tier,'free');assert.equal(fresh.getAccount05F().profile.nickname,'验收甲');assert.equal(fresh.getPrefs05F().bg,false);assert.equal(document.documentElement.dataset.ybBg,'off');});
await test('U19','模拟失败标记只消费一次',async()=>{account.accountActions05F.setFailNext(true);assert.equal(account.accountActions05F.takeFailure(),true);assert.equal(account.accountActions05F.takeFailure(),false);});
await test('U20','音效总开关/分类开关及试听例外',async()=>{account.prefsActions05F.reset();oscillators=0;assert.equal(sound.playCue05F('success'),true);assert.equal(oscillators,2);account.prefsActions05F.set('success',false);assert.equal(sound.playCue05F('success'),false);assert.equal(oscillators,2);account.prefsActions05F.set('sound',false);assert.equal(sound.playCue05F('error'),false);assert.equal(sound.previewCue05F('info'),true);assert.equal(oscillators,3);});
await test('U21','改名后作品作者与当前账户一致',async()=>{a.openComposition({title:'身份验收',bodies:['正文'],images:[],platform:'小红书'});const r=a.saveEditor();assert.equal(r.version.author,account.getAccount05F().profile.nickname,`作者=${r.version.author}，账户=${account.getAccount05F().profile.nickname}`);});
await test('U22','损坏P02简报数据应被拒绝',async()=>{const saved=window.localStorage.getItem(sales.SALES_SNAPSHOT_KEY05F);window.localStorage.removeItem(sales.SALES_SNAPSHOT_KEY05F);window.sessionStorage.setItem('yunbi-v2-p02-brief','{}');const x=await import('../src/candidates/c05f/salesStore05f.ts?corrupt');assert.equal(x.useSalesStore05F().brief,null);window.localStorage.setItem(sales.SALES_SNAPSHOT_KEY05F,saved);});
await test('U23','损坏P03简报数据应被拒绝',async()=>{const saved=window.localStorage.getItem(brands.BRAND_SNAPSHOT_KEY05F);window.localStorage.removeItem(brands.BRAND_SNAPSHOT_KEY05F);window.sessionStorage.setItem('yunbi-v2-p03-brand','{}');const x=await import('../src/candidates/c05f/brandStore05f.ts?corrupt');assert.equal(x.useBrandStore05F().brief,null);window.localStorage.setItem(brands.BRAND_SNAPSHOT_KEY05F,saved);});
await test('U24','损坏P04编辑器应回退有效初值',async()=>{window.sessionStorage.setItem(lib.LIB_KEY,JSON.stringify({schema:2,works:[],stash:[],editor:{}}));const x=await import('../src/candidates/c05f/libraryStore05f.ts?corrupt');assert.ok(Array.isArray(x.useLibrary05F().editor.paragraphs),'editor={} 被接受');});
await test('U25','存储写入失败应向调用者报告保存失败',async()=>{const original=window.sessionStorage.setItem;window.sessionStorage.setItem=()=>{throw new Error('QuotaExceededError')};try{a.openComposition({title:'保存失败验收',bodies:['正文'],images:[],platform:'小红书'});const result=a.saveEditor();assert.equal(result,null,'存储写入全部失败，但仍返回保存成功对象');}finally{window.sessionStorage.setItem=original}});
await test('U26','北京时间访客按日、免费按月；真实刷新读取并保留同月用量',async()=>{
 const RealDate=Date;let now=Date.parse('2026-10-30T15:59:59.000Z');globalThis.Date=class extends RealDate{constructor(...args){super(...(args.length?args:[now]))}static now(){return now}};
 try{
  // A fixture with an explicit period, never an assertion that free quota is daily.
  const saved={...account.getAccount05F(),schema:1,periods:{guest:'2026-10-30',free:'2026-10',member:'2026-10'},usage:{guest:{copy:1,image:0,solution:0},free:{copy:7,image:0,solution:0},member:{copy:9,image:2,solution:1}}};window.localStorage.setItem('yunbi-v2-account',JSON.stringify(saved));
  now=Date.parse('2026-10-30T16:00:00.000Z');const day=await import('../src/candidates/c05f/accountStore05f.ts?u26-day');assert.equal(day.getAccount05F().usage.guest.copy,0);assert.equal(day.getAccount05F().usage.free.copy,7);assert.equal(day.getAccount05F().usage.member.copy,9);
  now=Date.parse('2026-10-31T16:00:00.000Z');const month=await import('../src/candidates/c05f/accountStore05f.ts?u26-month');assert.equal(month.getAccount05F().usage.free.copy,0);assert.equal(month.getAccount05F().usage.member.copy,0);
 }finally{globalThis.Date=RealDate}
});
await test('U27','旧版deco偏好迁移至动物和植物开关',async()=>{window.localStorage.setItem('yunbi-v2-prefs',JSON.stringify({schema:1,deco:false}));const fresh=await import('../src/candidates/c05f/accountStore05f.ts?legacy-prefs');assert.equal(fresh.getPrefs05F().fauna,false);assert.equal(fresh.getPrefs05F().flora,false);assert.equal(fresh.getPrefs05F().sound,true);});

await test('R01','建议指纹覆盖同总额重分布、比较期、零销售备注和目录',async()=>{
 const d={records:structuredClone(sale.initialRecords05F),closed:structuredClone(sale.initialClosed05F)};
 const f=sale.defaultFilters05F,key=sale.analysisKey05F(d,f);
 const swap=structuredClone(d);[swap.records[swap.records.length-1].amount,swap.records[swap.records.length-2].amount]=[swap.records[swap.records.length-2].amount,swap.records[swap.records.length-1].amount];
 assert.notEqual(sale.analysisKey05F(swap,f),key);
 const prev=structuredClone(d);prev.records.find(r=>r.date>=sale.summarize(d,f).prev.from&&r.date<=sale.summarize(d,f).prev.to).qty++;assert.notEqual(sale.analysisKey05F(prev,f),key);
 const zero=structuredClone(d);zero.closed[0].note+='修正';assert.notEqual(sale.analysisKey05F(zero,f),key);
 const old=sale.products05F[0].name;sale.products05F[0].name+='修正';assert.notEqual(sale.analysisKey05F(d,f),key);sale.products05F[0].name=old;
 assert.equal(sale.analysisKey05F(structuredClone(d),{...f}),key);
 const unrelated=structuredClone(d);unrelated.records[0].qty++;assert.equal(sale.analysisKey05F(unrelated,f),key,'范围之外的记录不应使建议过期');
});
await test('R02','CSV只为空值估算；非法整数、非数字和单位-only拒绝',async()=>{
 for(const x of ['-1','1.5','abc','NaN','Infinity','单']){const r=sale.parseSalesCsv(sale.csvColumns05F.join(',')+'\n2026-10-18,桂花乌龙冷泡茶礼盒,冷泡茶,14,1792,'+x).rows[0];assert.equal(r.record,undefined,x);assert.match(r.issue,/订单量/);}
 const row=x=>sale.parseSalesCsv(sale.csvColumns05F.join(',')+'\n2026-10-18,桂花乌龙冷泡茶礼盒,冷泡茶,14,1792,'+x).rows[0];
 assert.ok(row('').record);assert.match(row('').note,/估算/);assert.equal(row('0').record.orders,0);assert.equal(row('14').record.orders,14);assert.equal(row('15').record,undefined);
});
const validation=await import('../src/candidates/c05f/storageValidation05f.ts');
const storage=await import('../src/shared/storage.ts');
await test('R03','完整P04种子、保存和刷新快照通过校验',async()=>{a.reset();a.editEditor('校验标题',['正文']);a.saveEditor();assert.ok(validation.validLibrary05F(JSON.parse(window.sessionStorage.getItem(lib.LIB_KEY))));});
await test('R04','P04嵌套损坏及悬空引用全部拒绝且保留原始备份',async()=>{
 const good=JSON.parse(window.sessionStorage.getItem(lib.LIB_KEY));
 const mutations=[v=>v.works[0].versions=[],v=>v.works[0].versions[0].paragraphs=[[{}]],v=>v.works[0].versions[0].images=[{}],v=>v.works[0].currentId='missing',v=>v.works.push(v.works[0]),v=>v.stash=[{id:'bad',kind:'image'}],v=>v.editor.workId='missing',v=>v.editor.tags={},v=>v.editor.origin='bad',v=>v.schema=99];
 let i=0;for(const mutate of mutations){const bad=structuredClone(good);mutate(bad);const raw=JSON.stringify(bad);assert.equal(validation.validLibrary05F(bad),false);window.sessionStorage.setItem(lib.LIB_KEY,raw);const fresh=await import('../src/candidates/c05f/libraryStore05f.ts?bad-'+i++);assert.deepEqual(fresh.useLibrary05F().editor,libdata.seedEditor05F());assert.equal(window.sessionStorage.getItem(lib.LIB_KEY),null);assert.ok([...window.sessionStorage.m.entries()].some(([k,v])=>k.startsWith(lib.LIB_KEY+':recovery:')&&v===raw));}
});
await test('R05','P02/P03嵌套结构损坏恢复；有效简报刷新保留',async()=>{
 const sb={scope:'test',totals:{amount:1,qty:1,orders:1,count:1},top:{name:'tea',share:1},strategies:[{label:'x',title:'t',fact:'f'}],caveat:'c',createdAt:'now'};
 assert.ok(validation.validSalesBrief05F(sb));assert.ok(!validation.validSalesBrief05F({...sb,strategies:[null]}));assert.ok(!validation.validSalesBrief05F({...sb,totals:{...sb.totals,qty:'1'}}));
 const b=brands.useBrandStore05F().brands.find(x=>x.versions.length);const bb=brands.briefOf05F(b,b.versions[0]);assert.ok(validation.validBrandBrief05F(bb));assert.ok(!validation.validBrandBrief05F({...bb,traits:[{}]}));assert.ok(!validation.validBrandBrief05F({...bb,words:{}}));
 assert.ok(await sales.salesActions05F.setBrief(sb));assert.ok(await brands.brandActions05F.setBrief(bb));
 assert.deepEqual((await import('../src/candidates/c05f/salesStore05f.ts?valid')).useSalesStore05F().brief,sb);
 assert.deepEqual((await import('../src/candidates/c05f/brandStore05f.ts?valid')).useBrandStore05F().brief,bb);
 for(const [key,valid] of [['yunbi-v2-p02-brief',validation.validSalesBrief05F],['yunbi-v2-p03-brand',validation.validBrandBrief05F]])for(const raw of ['{','null','[]','{"strategies":[{}]}']){window.sessionStorage.setItem(key,raw);assert.equal(storage.readValidated(key,valid),null);}
});
await test('R06','所有P04写入失败均不提交内存、不追加版本、可重试',async()=>{
 a.reset();a.editEditor('未保存编辑',['保留正文']);const original=snapshot();const raw=JSON.stringify(original);const set=window.sessionStorage.setItem,remove=window.sessionStorage.removeItem;const notices=[];const unsub=storage.subscribeStorageNotices(m=>notices.push(m));
 window.sessionStorage.setItem=window.sessionStorage.removeItem=()=>{throw Error('QuotaExceededError')};
 try{
 const w=original.works[0],c={title:'组合',bodies:['文案'],images:[],platform:'小红书'};
 assert.equal(a.saveEditor(),null);assert.equal(a.toggleFavorite(w.id),null);assert.equal(a.removeWork(w.id),false);assert.equal(a.addStash('title',{text:'写失败'},'test'),'failed');assert.equal(a.removeStash(original.stash[0].id),false);assert.equal(a.restore(w.id,w.currentId),false);assert.equal(a.editEditor('改坏',['正文']),null);assert.equal(a.openComposition(c),false);assert.equal(a.saveComposition(c),null);assert.equal(a.reset(),false);assert.equal(a.markGenerated(8),false);
 assert.equal(JSON.stringify(snapshot()),raw);assert.equal(notices.at(-1),storage.STORAGE_FAILURE);
 }finally{window.sessionStorage.setItem=set;window.sessionStorage.removeItem=remove;unsub();}
 const saved=a.saveEditor();assert.ok(saved);assert.equal(saved.version.title,'未保存编辑');assert.equal(saved.work.versions.length,original.works.find(w=>w.id===original.editor.workId).versions.length+1);
});
await test('R07','P02/P03存储失败阻止关联、解除、关联品牌编辑/删除/发布',async()=>{
 const s0=sales.useSalesStore05F().brief,b0=brands.useBrandStore05F().brief,b=brands.useBrandStore05F().brands.find(b=>b.id===b0.brandId);await brands.brandActions05F.startDraft(b.id);const before=brands.useBrandStore05F();
 const set=window.localStorage.setItem,remove=window.localStorage.removeItem;window.localStorage.setItem=window.localStorage.removeItem=()=>{throw Error('SecurityError')};
 try{assert.equal(await sales.salesActions05F.setBrief(null),false);assert.equal(await brands.brandActions05F.setBrief(null),false);assert.equal(await brands.brandActions05F.update(b.id,{name:'不应更新',kind:b.kind,color:b.color,positioning:b.positioning,audience:b.audience,intro:b.intro}),false);assert.equal(await brands.brandActions05F.remove(b.id),false);assert.equal(await brands.brandActions05F.publish(b.id,'失败',true),null);assert.deepEqual(brands.useBrandStore05F(),before);assert.deepEqual(sales.useSalesStore05F().brief,s0);}finally{window.localStorage.setItem=set;window.localStorage.removeItem=remove;}
});
await test('R08','账户/偏好拒写不提交状态且一次性失败开关不依赖存储',async()=>{
 const before=account.getAccount05F(),prefs=account.getPrefs05F(),set=window.localStorage.setItem;
 window.localStorage.setItem=()=>{throw Error('QuotaExceededError')};
 try{for(const result of [account.accountActions05F.saveProfile({...before.profile,nickname:'失败'}),account.accountActions05F.login(),account.accountActions05F.logout(),account.accountActions05F.register({nickname:'新',contact:'a@b.c'}),account.accountActions05F.upgrade(),account.accountActions05F.use('copy'),account.accountActions05F.reset(),account.accountActions05F.resetUsage(),account.accountActions05F.simulate('guest'),account.prefsActions05F.set('bg',!prefs.bg),account.prefsActions05F.reset()])assert.equal(result,false);assert.equal(account.getAccount05F(),before);assert.equal(account.getPrefs05F(),prefs);account.accountActions05F.setFailNext(true);assert.equal(account.accountActions05F.takeFailure(),true);assert.equal(account.accountActions05F.takeFailure(),false);}finally{window.localStorage.setItem=set;}
});
await test('R09','新作品/组合/品牌/版本使用当前身份；历史作者不变',async()=>{
 account.accountActions05F.simulate('member');account.accountActions05F.saveProfile({...account.getAccount05F().profile,nickname:'新作者'});a.reset();const old=JSON.stringify(snapshot().works);
 const c={title:'新作',bodies:['正文'],images:[],platform:'小红书'};const w=a.saveComposition(c);assert.equal(w.owner,'新作者');assert.equal(w.versions[0].author,'新作者');assert.equal(JSON.stringify(snapshot().works.slice(1)),old);
 const b=await brands.brandActions05F.create({name:'新品牌',kind:'子品牌',color:'#123456',positioning:'',audience:'',intro:''});assert.equal(b.owner,'新作者');await brands.brandActions05F.startDraft(b.id);assert.equal((await brands.brandActions05F.publish(b.id,'初版')).author,'新作者');
 account.accountActions05F.simulate('guest');assert.equal(a.saveComposition(c).owner,'访客');account.accountActions05F.simulate('free');assert.equal(a.saveComposition(c).owner,'新作者');
});
await test('R10','读取权限/恢复备份失败不崩溃，不删除损坏原文',async()=>{
 const key='test-damaged';window.sessionStorage.setItem(key,'{bad');const set=window.sessionStorage.setItem,get=window.sessionStorage.getItem;window.sessionStorage.setItem=()=>{throw Error('QuotaExceededError')};try{assert.equal(storage.readValidated(key,validation.validSalesBrief05F),null);assert.equal(window.sessionStorage.getItem(key),'{bad');}finally{window.sessionStorage.setItem=set;}
 window.sessionStorage.getItem=()=>{throw Error('SecurityError')};try{assert.equal(storage.readValidated(key,validation.validSalesBrief05F),null);}finally{window.sessionStorage.getItem=get;}
});
fs.writeFileSync(new URL('../evidence/unit-results.json',import.meta.url),JSON.stringify({environment:'actual TypeScript modules via transpile loader; React subscription hook replaced with getSnapshot for store tests; in-memory Web Storage and Web Audio spies; not browser E2E',results},null,2));console.log('TOTAL',results.length,'PASS',results.filter(x=>x.status==='PASS').length,'FAIL',results.filter(x=>x.status==='FAIL').length);

process.exitCode=results.some(r=>r.status==='FAIL')?1:0;

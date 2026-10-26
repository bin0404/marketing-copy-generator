// Author: 李斌. Additional real-browser contracts using only the disposable Mock server.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { startHarness } from './stage-b-harness.ts'
import { validateState } from '../server/resources.ts'
const {chromium}=await import(process.env.PLAYWRIGHT_PACKAGE?pathToFileURL(process.env.PLAYWRIGHT_PACKAGE).href:'playwright')
const dir=resolve(process.env.EVIDENCE_DIR??'evidence/stage-b-links');mkdirSync(dir,{recursive:true})
const h=await startHarness(),browser=await chromium.launch({headless:true,...(process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{})}),results=[]
const style={traits:{warm:60,restrained:60,visual:60,pro:60,friendly:60},rules:[],words:[],bans:[],sample:''}
const brand={id:'brand1',name:'品牌链路测试',kind:'主品牌',color:'#ffffff',positioning:'定位',audience:'受众',intro:'简介',createdAt:'2026-10-25',updatedAt:'2026-10-25',owner:'李斌',role:'owner',files:[],currentId:'version1',draft:null,versions:[{id:'version1',label:'v1',createdAt:'2026-10-25',author:'李斌',source:'manual',note:'首次',pieces:0,style}]}
const brief={scope:'本账户确认的销售摘要',totals:{amount:12.34,qty:2,orders:1,count:1},top:{name:'商品',share:1},strategies:[{label:'测试策略',title:'完整策略',fact:'订单为1'}],caveat:'仅测试',createdAt:'2026-10-25'}
const sales={records:[{id:'r1',date:'2026-10-25',qty:2,orders:1,amount:12.34,productId:'p1',source:'manual'}],closed:[],products:[{id:'p1',name:'商品',short:'商品',spec:'规格',cat:'c1',price:10,upo:1,weight:1}],categories:[{id:'c1',name:'品类',color:'#ffffff'}],brief}
for(const [kind,value] of [['brands',{brands:[brand],selectedId:'brand1',brief:null}],['sales',sales]])h.store.saveState(h.users.professional,kind,0,value,'seed-'+kind,(p,n,u)=>validateState(h.store,kind,p,n,u))
const context=await browser.newContext({viewport:{width:1600,height:1400}}),session=h.store.session(h.users.professional)
await context.addCookies([{name:'yb05f',value:session.token,domain:'127.0.0.1',path:'/api/05f',httpOnly:true,sameSite:'Strict'}]);await context.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort())
const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message))
const jobs=()=>h.store.all('SELECT * FROM jobs ORDER BY created,rowid')
const ready=()=>page.getByRole('region',{name:'额度预估'}).getByText(/文案：剩余/).waitFor()
const done=()=>page.locator('.st-ready-msg').filter({hasText:/^成功/}).waitFor({timeout:30000})
const check=async(name,fn)=>{await fn();results.push({name,status:'PASS'});console.log('PASS',name)}
try{
 await page.goto(h.origin+'/#/fusion/studio');await ready()
 await check('B25 品牌版本与 P02 摘要真实传递，5 版本及其他渠道不丢失',async()=>{
  for(const [label,value] of [['商品名称','测试产品'],['主题','完整链路'],['补充需求','完整品牌与营销摘要'],['新增商品事实','唯一已确认事实']])await page.getByLabel(label,{exact:true}).fill(value)
  await page.getByLabel('新增商品事实',{exact:true}).press('Enter');await page.getByRole('button',{name:'品牌链路测试',exact:true}).click();await page.getByRole('switch',{name:'参考营销数据'}).click();await page.getByText('本账户确认的销售摘要',{exact:true}).waitFor();await page.getByRole('button',{name:/^小红书 种草笔记/}).click()
  for(let i=0;i<4;i++)await page.getByRole('button',{name:'增加版本'}).click()
  await page.getByText('完整创作字段与平台附加要求',{exact:true}).click();await page.getByLabel('其他平台（逗号分隔，最多共 8 个）').fill('知乎');await ready();await page.getByRole('button',{name:'配 1 张图',exact:true}).click();await ready()
  await page.getByLabel('补充需求',{exact:true}).press('ControlOrMeta+Enter');await done()
  const input=JSON.parse(jobs()[0].input);assert.equal(input.brandId,'brand1');assert.equal(input.brandRevision,'version1');assert.deepEqual(input.marketing,brief);assert.deepEqual(input.platforms,['小红书','知乎']);assert.equal(input.versions,5);assert.equal(jobs()[0].success,10);assert.equal(jobs()[1].success,1)
  await page.getByLabel('查看交付平台与版本').selectOption('知乎:4');await page.getByRole('region',{name:'服务端交付结果'}).scrollIntoViewIfNeeded();assert.ok(await page.getByAltText('已交付配图 1').isVisible());await page.waitForFunction(()=>Array.from(document.querySelectorAll('img[alt^=已交付配图]')).every(img=>img.complete&&img.naturalWidth>0));await page.screenshot({path:join(dir,'actual-copy-and-image.png'),fullPage:true});writeFileSync(join(dir,'brand-marketing-input.json'),JSON.stringify(input,null,2))
 })
 await check('B26 跨账户品牌和销售摘要提交被服务端拒绝',async()=>{
  const other=await browser.newContext(),s=h.store.session(h.users.merchant);await other.addCookies([{name:'yb05f',value:s.token,domain:'127.0.0.1',path:'/api/05f',httpOnly:true,sameSite:'Strict'}]);const own=await(await other.request.get(h.origin+'/api/05f/session')).json()
  for(const extra of [{brandId:'brand1',brandRevision:'version1'},{marketing:brief}]){const res=await other.request.post(h.origin+'/api/05f/jobs',{headers:{Origin:h.origin,'X-CSRF-Token':own.csrf,'X-05F-Owner':own.user.id,'Idempotency-Key':extra.brandId?'foreign-brand':'foreign-marketing'},data:{kind:'copy',prompt:'跨账户拒绝',count:1,platforms:['小红书'],versions:1,...extra}});assert.ok([403,404].includes(res.status()),String(res.status())+' '+await res.text())}await other.close()
 })
 await check('B27 快速连击及切页重返仅生成一次；输入撤销与键盘提交',async()=>{
  await page.getByLabel('补充需求',{exact:true}).fill('键盘撤销验证');await page.getByLabel('补充需求',{exact:true}).press('End');await page.getByLabel('补充需求',{exact:true}).pressSequentially('Z');await page.getByLabel('补充需求',{exact:true}).press('ControlOrMeta+z');assert.equal(await page.getByLabel('补充需求',{exact:true}).inputValue(),'键盘撤销验证');await page.getByRole('button',{name:'不配图',exact:true}).click();await ready();h.setMode('success',1200);const n=jobs().length
  await page.getByLabel('补充需求',{exact:true}).press('ControlOrMeta+Enter');await page.getByLabel('补充需求',{exact:true}).press('ControlOrMeta+Enter');await page.getByRole('link',{name:'P05 · 线框 会员方案'}).click();await page.goBack();await ready();await page.getByLabel('补充需求',{exact:true}).press('ControlOrMeta+Enter');for(let i=0;i<200&&!['completed','partial','failed'].includes(jobs().at(-1).state);i++)await page.waitForTimeout(100);await page.reload();await page.getByLabel('查看交付平台与版本').waitFor();assert.equal(jobs().length,n+1);h.setMode('success')
 })
 await check('B28 账户总额度不足阻止提交，保留完整输入',async()=>{
  h.store.grant(h.users.professional,'free');await page.reload();await ready();const n=jobs().length;await page.getByRole('button',{name:'增加版本'}).isEnabled();await page.getByText('完整创作字段与平台附加要求',{exact:true}).click();await page.getByLabel('其他平台（逗号分隔，最多共 8 个）').fill('知乎,抖音,淘宝,微信公众号');await ready();await page.getByLabel('补充需求',{exact:true}).press('ControlOrMeta+Enter');await page.waitForTimeout(300);assert.equal(jobs().length,n);assert.equal(await page.getByLabel('补充需求',{exact:true}).inputValue(),'键盘撤销验证')
 })
 assert.deepEqual(errors,[])
} catch(e){await page.screenshot({path:join(dir,'failure.png'),fullPage:true});throw e} finally{writeFileSync(join(dir,'results.json'),JSON.stringify({results,errors,providerCalls:h.calls},null,2));await browser.close();await h.close()}

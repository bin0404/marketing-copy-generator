// Author: 李斌. Issue25 browser flow, no real credential, provider or order.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {startHarness} from './stage-b-harness.ts'
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_PACKAGE).href)
const out=resolve(process.env.EVIDENCE_DIR);mkdirSync(out,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_EXECUTABLE}),results=[],errors=[],network=[],localMockEvidence=[]
let h,page,context,mode
const key='yunbi-v2-demo-identity',usage='yunbi-v2-demo-usage'
const state=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)||'null')?.tier??'guest',key)
const goto=async route=>{await page.goto(h.origin+'/#/fusion/'+route);await page.locator('main').first().waitFor()}
const action=name=>page.getByRole('group',{name:'演示账户按钮'}).getByRole('button',{name,exact:true}).click()
const shot=name=>page.screenshot({path:join(out,mode+'-'+name+'.png'),fullPage:true})
const check=async(name,fn)=>{try{await fn();results.push({name:mode+' '+name,status:'PASS'});console.log('PASS',mode,name)}catch(e){results.push({name:mode+' '+name,status:'FAIL',error:e.message});await shot('failure');throw e}}
const confirm=()=>page.getByRole('button',{name:'确认模拟开通（无需付款）',exact:true})
const choose=async name=>{await page.getByRole('button',{name:'选择'+name,exact:true}).click();await confirm().click()}
const trial=gate=>page.locator('.p05-gate').filter({hasText:gate}).getByRole('button',{name:'试用（免费 Mock）',exact:true}).click()
try {for(mode of ['prototype','service']){
 h=await startHarness(8865,resolve(process.env.BUILD_ROOT??'../../..','final-'+mode+'-dist'));context=await browser.newContext({viewport:{width:1600,height:1400},reducedMotion:'reduce'})
 await context.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort())
 if(mode==='service'){const s=h.store.session(h.users.free);await context.addCookies([{name:'yb05f',value:s.token,domain:'127.0.0.1',path:'/api/05f',httpOnly:true,sameSite:'Strict'}])}
 page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>network.push({mode,method:r.method(),path:new URL(r.url()).pathname,containsCredential:r.postData()?.includes('I25-INPUT-SENTINEL')??false}))
 try{
 await goto('account');await page.getByRole('group',{name:'演示账户按钮'}).waitFor()
 const realBefore=mode==='service'?await (await context.request.get(h.origin+'/api/05f/session')).json():null
 await check('F01 login navigates first, refresh/deep link remain guest, cancel/back/forward do not authenticate',async()=>{
  await action('登录');await page.getByRole('region',{name:'独立演示登录页面'}).waitFor();assert.match(page.url(),/#\/fusion\/login/);assert.equal(await state(),'guest');await shot('login-before-confirm')
  await page.getByLabel('账号（可留空）').fill('I25-INPUT-SENTINEL-account');await page.getByLabel('密码（可留空）').fill('I25-INPUT-SENTINEL-password');await page.reload();await page.getByLabel('账号（可留空）').waitFor();assert.equal(await page.getByLabel('账号（可留空）').inputValue(),'');assert.equal(await state(),'guest')
  await page.getByRole('button',{name:'取消返回'}).click();assert.match(page.url(),/#\/fusion\/account$/);await page.goBack();await page.getByLabel('账号（可留空）').waitFor();assert.equal(await state(),'guest');await page.goForward();assert.equal(await state(),'guest')
 })
 await check('F02 optional credentials are ignored and never persist or leave browser; empty confirmation logs in',async()=>{
  await action('登录');await page.getByLabel('账号（可留空）').fill('I25-INPUT-SENTINEL-account');await page.getByLabel('密码（可留空）').fill('I25-INPUT-SENTINEL-password');await page.getByRole('button',{name:'进入演示',exact:true}).click();assert.equal(await state(),'free')
  const stores=await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]));assert.ok(!stores.includes('I25-INPUT-SENTINEL'));await action('登出');await action('登录');await page.getByRole('button',{name:'进入演示',exact:true}).click();assert.equal(await state(),'free')
 })
 await check('F03 pay only navigates, explicit selection/confirmation; monthly/yearly no activation',async()=>{
  await action('付费');assert.match(page.url(),/#\/fusion\/plans$/);await confirm().waitFor();assert.equal(await state(),'free');assert.equal(await confirm().isDisabled(),true)
  await page.getByRole('button',{name:'选择个人专业版',exact:true}).click();assert.equal(await state(),'free');await page.getByRole('button',{name:'按年付',exact:true}).click();assert.match(await page.locator('.w-table').innerText(),/¥329/);assert.match(await page.locator('.w-table').innerText(),/¥899/);await page.reload();await confirm().waitFor();assert.equal(await state(),'free');await shot('plans-selected-unconfirmed');await confirm().click();assert.equal(await state(),'professional')
 })
 await check('F04 professional actually executes image and solution Mock; usage persists, no server calls',async()=>{
  await goto('account/plan');await trial('AI 图片生成');await page.getByRole('dialog').waitFor();await page.getByAltText('已交付配图 1').waitFor();assert.ok(await page.getByAltText('已交付配图 1').evaluate(img=>img.complete&&img.naturalWidth>0));await shot('image-mock-result');await page.getByRole('button',{name:'关闭结果',exact:true}).click()
  await trial('营销解决方案');await page.getByRole('heading',{name:'Mock 营销方案',exact:true}).waitFor();await shot('solution-mock-result');await page.getByRole('button',{name:'关闭结果',exact:true}).click();const before=await page.evaluate(usage=>localStorage.getItem(usage),usage);localMockEvidence.push({mode,scenario:'F04 successful image and solution',usage:JSON.parse(before),serverJobs:h.store.all('SELECT * FROM jobs').length,serverProviderCalls:h.calls.length});await page.reload();assert.equal(await page.evaluate(usage=>localStorage.getItem(usage),usage),before)
 })
 await check('F05 merchant requires explicit confirmation; logout revokes Mock immediately',async()=>{
  await action('付费');await page.getByRole('button',{name:'选择商家进阶版',exact:true}).click();assert.equal(await state(),'professional');await confirm().click();assert.equal(await state(),'merchant');await goto('account/plan');await action('登出');assert.equal(await state(),'guest');await trial('AI 图片生成');await page.getByText(/当前演示身份无此权限/).waitFor();assert.equal(await page.getByRole('dialog').count(),0);await shot('logout-revoked')
 })
 await check('F06 guest plan prompts login, returns to Plans, no implicit activation',async()=>{
  await action('付费');await page.getByRole('link',{name:'请先进入演示登录',exact:true}).click();await page.getByRole('button',{name:'进入演示',exact:true}).click();assert.match(page.url(),/#\/fusion\/plans$/);assert.equal(await state(),'free');assert.equal(await confirm().isDisabled(),true);await choose('个人专业版')
 })
 await check('F07 Mock quota exhaustion fails; storage failure does not report successful result',async()=>{
  const date=new Date(Date.now()+8*3600_000).toISOString().slice(0,7)
  await page.evaluate(({usage,date})=>localStorage.setItem(usage,JSON.stringify({schema:1,periods:{[date]:{copy:0,image:25,solution:0}}})),{usage,date});await goto('account/plan');await trial('AI 图片生成');await page.getByText(/本地 Mock 演示额度不足/).waitFor();assert.equal(await page.getByRole('dialog').count(),0)
  await page.evaluate(()=>{window.__set=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw Error('Mock storage denied')}});await trial('营销解决方案');await page.getByText(/Mock storage denied/).waitFor();assert.equal(await page.getByRole('dialog').count(),0);await page.evaluate(()=>{Storage.prototype.setItem=window.__set})
 })
 await check('F08 login rejection and return URL injection remain local; no credentials/real auth/payment mutations',async()=>{
  await action('登出');await goto('login?return=https%3A%2F%2Fevil.test');await page.getByRole('button',{name:'取消返回'}).click();assert.match(page.url(),/#\/fusion\/account$/)
  await action('登录');await page.evaluate(()=>{window.__set=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw Error('test')}});await page.getByRole('button',{name:'进入演示',exact:true}).click();await page.getByRole('alert').getByText(/演示状态保存失败/).waitFor();assert.equal(await state(),'guest');await page.evaluate(()=>{Storage.prototype.setItem=window.__set})
  assert.deepEqual(network.filter(x=>x.mode===mode&&(x.containsCredential||/\/api\/05f\/(auth|payments|upgrade)/.test(x.path)||x.path.startsWith('/api/05f')&&x.method!=='GET')),[]);assert.equal(h.calls.length,0);assert.equal(h.store.all('SELECT * FROM jobs').length,0)
  if(realBefore){const after=await (await context.request.get(h.origin+'/api/05f/session')).json();assert.deepEqual(after,realBefore)}
 })
 if(mode==='prototype')await check('F09 existing Studio and legacy workbench execute gated local Mock, marketing gate uses same identity',async()=>{
  await page.getByRole('button',{name:'进入演示',exact:true}).click();await action('付费');await choose('商家进阶版');await goto('studio');await page.getByLabel('商品名称',{exact:true}).fill('Mock 演示商品');await page.getByLabel('主题',{exact:true}).fill('仅免费模拟');await page.getByLabel('新增商品事实').fill('固定测试事实');await page.getByLabel('新增商品事实').press('Enter');await page.getByRole('button',{name:/^小红书 种草笔记/}).click();await page.getByRole('button',{name:'配 1 张图',exact:true}).click();await page.locator('.st-launch .c05f-gen').click();await page.getByRole('region',{name:'免费 Mock 交付结果'}).waitFor();await shot('studio-local-mock')
  await goto('');await page.getByRole('button',{name:'重新生成',exact:true}).click();await page.getByText(/已交付 3 张免费 Mock 固定图片/).waitFor();await shot('workbench-local-mock')
  await goto('account');await action('登出');await goto('');await page.getByRole('button',{name:'重新生成',exact:true}).click();await page.getByText(/当前演示身份无此权限/).waitFor()
 })
 if(mode==='prototype')await check('F10 P02 marketing denies guest then executes professional Mock with existing result UI',async()=>{
  await goto('analytics');await page.getByRole('tab',{name:'营销方案',exact:true}).click();await page.getByRole('button',{name:'生成营销建议',exact:true}).click();await page.getByText(/当前演示身份无此权限/).waitFor()
  await goto('account');await action('登录');await page.getByRole('button',{name:'进入演示',exact:true}).click();await action('付费');await choose('个人专业版')
  await goto('analytics');await page.getByRole('tab',{name:'营销方案',exact:true}).click();await page.getByRole('button',{name:'生成营销建议',exact:true}).click();await page.getByRole('button',{name:'重新生成',exact:true}).waitFor();await shot('marketing-local-mock')
 })
 await check('F11 another tab logout closes Mock delivery and revokes subsequent operations',async()=>{
  await goto('account');await action('登录');await page.getByRole('button',{name:'进入演示',exact:true}).click();await action('付费')
  const pick=page.getByRole('button',{name:/^(选择|已选：)商家进阶版$/});await pick.click();await confirm().click();await goto('account/plan');await trial('AI 图片生成');await page.getByRole('dialog').waitFor()
  const tab=await context.newPage();await tab.goto(h.origin+'/#/fusion/account');await tab.getByRole('button',{name:'登出',exact:true}).click();await page.getByRole('dialog').waitFor({state:'hidden'});assert.equal(await state(),'guest');await trial('AI 图片生成');await page.getByText(/当前演示身份无此权限/).waitFor();await tab.close()
 })
 await check('F12 two tabs serialize the last Mock image quota, one succeeds and one is denied',async()=>{
  await goto('account');await action('登录');await page.getByRole('button',{name:'进入演示',exact:true}).click();await action('付费');await choose('个人专业版')
  const date=new Date(Date.now()+8*3600_000).toISOString().slice(0,7);await page.evaluate(({usage,date})=>localStorage.setItem(usage,JSON.stringify({schema:1,periods:{[date]:{copy:0,image:24,solution:0}}})),{usage,date});await goto('account/plan')
  const tab=await context.newPage();await tab.goto(h.origin+'/#/fusion/account/plan')
  const button=p=>p.locator('.p05-gate').filter({hasText:'AI 图片生成'}).getByRole('button',{name:'试用（免费 Mock）',exact:true})
  await Promise.all([button(page).click(),button(tab).click()]);await page.waitForFunction(({usage,date})=>JSON.parse(localStorage.getItem(usage)).periods[date].image===25,{usage,date});await page.waitForTimeout(100)
  assert.equal(await page.getByRole('dialog').count()+await tab.getByRole('dialog').count(),1)
  assert.equal((await page.getByText(/本地 Mock 演示额度不足/).count())+(await tab.getByText(/本地 Mock 演示额度不足/).count()),1);await tab.close()
 })
 }finally{await context.close();await h.close()}
 }assert.deepEqual(errors,[])
}finally{await browser.close();writeFileSync(join(out,'results.json'),JSON.stringify({author:'李斌',results,errors,network,localMockEvidence,actualPaidCalls:false},null,2))}

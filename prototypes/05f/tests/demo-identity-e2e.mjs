// Author: 李斌. Issue #23 only. Disposable DB, local static builds, all network loopback.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {startHarness} from './stage-b-harness.ts'
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_PACKAGE).href)
const dir=resolve(process.env.EVIDENCE_DIR??'evidence/demo-identity');mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_EXECUTABLE}),results=[],errors=[],network=[]
const key='yunbi-v2-demo-identity'
let page,context,h,mode
const check=async(name,fn)=>{try{await fn();results.push({name:mode+' '+name,status:'PASS'});console.log('PASS',mode,name)}catch(e){results.push({name:mode+' '+name,status:'FAIL',error:e.message});await page.screenshot({path:join(dir,mode+'-failure.png'),fullPage:true});throw e}}
const tier=async expected=>{await page.waitForFunction(({key,expected})=>(JSON.parse(localStorage.getItem(key)||'null')?.tier??'guest')===expected,{key,expected});assert.match(await page.getByLabel('本地演示身份操作').innerText(),new RegExp(({guest:'访客',free:'注册免费',professional:'个人专业版',merchant:'商家进阶版'})[expected]));assert.match(await page.getByLabel('本地演示身份操作').innerText(),/未实际付款/)}
// Preserve the Issue23 scenarios, traversing the Issue25 confirmation pages.
const click=async name=>{
 await page.getByRole('group',{name:'演示账户按钮'}).getByRole('button',{name,exact:true}).click()
 if(name==='登录'){await page.getByRole('button',{name:'进入演示',exact:true}).click()}
 if(name==='付费'){
  const confirm=page.getByRole('button',{name:'确认模拟开通（无需付款）',exact:true});await confirm.waitFor()
  if(await confirm.isEnabled())await confirm.click()
  else {const state=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)||'null'),key);if(!state||state.tier==='guest')await page.getByRole('link',{name:'请先进入演示登录',exact:true}).waitFor();else assert.equal(state.selected,null)}
  await account()
 }
}
const account=async()=>{await page.goto(h.origin+'/#/fusion/account');await page.getByRole('group',{name:'演示账户按钮'}).waitFor()}
const select=async name=>{await page.goto(h.origin+'/#/fusion/plans');await page.getByRole('button',{name:'选择'+name,exact:true}).click()}
const shot=name=>page.screenshot({path:join(dir,mode+'-'+name+'.png'),fullPage:true})
try {for(mode of ['prototype','service']){
 h=await startHarness(8864,resolve(process.env.BUILD_ROOT??'../../..','final-'+mode+'-dist'))
 try {
 context=await browser.newContext({viewport:{width:1600,height:1400},reducedMotion:'reduce'})
 await context.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort())
 if(mode==='service'){const s=h.store.session(h.users.free);await context.addCookies([{name:'yb05f',value:s.token,domain:'127.0.0.1',path:'/api/05f',httpOnly:true,sameSite:'Strict'}])}
 page=await context.newPage();page.on('pageerror',e=>errors.push({mode,message:e.message}));page.on('request',r=>{if(r.url().includes('/api/05f/'))network.push({mode,method:r.method(),path:new URL(r.url()).pathname})})
 await account();await page.waitForTimeout(400)
 const beforeStorage=await page.evaluate(key=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>k!==key)),key)
 const beforeActual=mode==='service'?await (await context.request.get(h.origin+'/api/05f/session')).json():null
 const beforeDb=()=>Object.fromEntries(['users','sessions','states','state_history','quotas','jobs','usage_ledger','provider_costs'].map(table=>[table,h.store.all('SELECT * FROM '+table)]))
 const initialDb=beforeDb()
 await check('D10 fresh guest, exactly three account buttons; no auth or identity-test entries',async()=>{
  await tier('guest');assert.deepEqual(await page.getByRole('group',{name:'演示账户按钮'}).getByRole('button').allTextContents(),['登录','登出','付费'])
  for(const name of ['注册','注册新账户','免费注册','退出登录','升级会员','编辑资料','重置账户','试用'])assert.equal(await page.getByRole('button',{name,exact:true}).count(),0)
  assert.equal(await page.getByRole('radio').count(),0);assert.equal(await page.getByRole('dialog').count(),0);await shot('guest')
 })
 await check('D11 guest cannot pay; repeated login remains free; no default paid plan',async()=>{
  await click('付费');await tier('guest');assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)||'null')?.tier??'guest',key),'guest')
  await click('登录');await click('登录');await tier('free');await click('付费');await tier('free');assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).selected,key),null);await shot('free-no-selection')
 })
 await check('D12 monthly/yearly display and explicit professional selection do not pay',async()=>{
  await select('个人专业版');const text=await page.locator('.w-table').innerText();for(const v of ['¥39','¥99','300 篇','1,000 篇'])assert.ok(text.includes(v),v)
  await page.getByRole('button',{name:'按年付',exact:true}).click();for(const v of ['¥329','¥899'])assert.ok((await page.locator('.w-table').innerText()).includes(v),v)
  assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).tier,key),'free');await shot('selected-professional');await account();await click('付费');await tier('professional');await click('付费');await click('登录');await tier('professional');await shot('professional')
 })
 await check('D13 merchant explicitly selected then paid; refresh and route retain demo',async()=>{
  await select('商家进阶版');await account();await tier('professional');await click('付费');await tier('merchant');await page.reload();await tier('merchant');await page.goto(h.origin+'/#/fusion/account/plan');await tier('merchant');assert.match(await page.locator('body').innerText(),/1,000|1000/);await shot('merchant-plan')
 })
 await check('D14 storage rejection leaves tier unchanged and reports failure',async()=>{
  await page.evaluate(()=>{window.__set=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('test','QuotaExceededError')}})
  await click('登出');await tier('merchant');await page.getByText('演示状态保存失败，身份未改变，请重试',{exact:true}).waitFor();await shot('storage-failure')
  await page.evaluate(()=>{Storage.prototype.setItem=window.__set})
 })
 await check('D15 cross-tab logout sync, repeated logout and data preservation',async()=>{
  const tab=await context.newPage();await tab.goto(h.origin+'/#/fusion/account');await tab.getByLabel('本地演示身份操作').waitFor();assert.match(await tab.getByLabel('本地演示身份操作').innerText(),/商家进阶版/)
  await click('登出');await tier('guest');await click('登出');await tab.waitForFunction(key=>JSON.parse(localStorage.getItem(key)).tier==='guest',key);await tab.getByLabel('本地演示身份操作').getByText(/访客/).waitFor();await tab.close()
  assert.deepEqual(await page.evaluate(({key,keys})=>Object.fromEntries(keys.map(k=>[k,localStorage.getItem(k)])),{key,keys:Object.keys(beforeStorage)}),beforeStorage)
  await click('登录');await click('付费');await tier('free');assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).selected,key),null)
 })
 await check('D16 fresh browser isolation and malformed demo storage recovery',async()=>{
  const fresh=await browser.newContext();await fresh.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());const tab=await fresh.newPage();await tab.goto(h.origin+'/#/fusion/account');await tab.getByLabel('本地演示身份操作').getByText(/访客/).waitFor()
  await tab.evaluate(key=>localStorage.setItem(key,'{broken'),key);await tab.reload();await tab.getByLabel('本地演示身份操作').getByText(/访客/).waitFor();await fresh.close()
 })
 await check('D19 all account sections retain only three identity buttons; failed selection does not succeed',async()=>{
  for(const suffix of ['','/plan','/prefs','/help']){
   await page.goto(h.origin+'/#/fusion/account'+suffix);await page.getByRole('group',{name:'演示账户按钮'}).waitFor()
   assert.equal(await page.getByRole('group',{name:'演示账户按钮'}).getByRole('button').count(),3)
   for(const name of ['注册','注册新账户','免费注册','退出登录','升级会员','编辑资料','重置账户','试用'])assert.equal(await page.getByRole('button',{name,exact:true}).count(),0)
  }
  await page.goto(h.origin+'/#/fusion/plans');await page.getByRole('button',{name:'选择个人专业版',exact:true}).waitFor()
  await page.evaluate(()=>{window.__set=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('test','QuotaExceededError')}})
  await page.getByRole('button',{name:'选择个人专业版',exact:true}).click();await page.getByText(/演示状态保存失败，身份未改变，请重试/).waitFor()
  assert.equal(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).selected,key),null)
  await page.evaluate(()=>{Storage.prototype.setItem=window.__set});await account()
 })
 await check('D17 demo actions do not send auth/payment/state mutation or provider calls',async()=>{
  assert.deepEqual(network.filter(x=>x.mode===mode&&(x.method!=='GET'||/auth|pay|upgrade/.test(x.path))),[]);assert.equal(h.calls.length,0)
  // Other fresh browser test creates a guest session; compare existing free user's rows only.
  if(mode==='service'){
   const after=await (await context.request.get(h.origin+'/api/05f/session')).json();assert.deepEqual(after,beforeActual)
   const current=beforeDb();for(const [table,rows] of Object.entries(initialDb))assert.deepEqual(current[table].filter(r=>r.owner===h.users.free||r.id===h.users.free),rows.filter(r=>r.owner===h.users.free||r.id===h.users.free),table)
  }
 })
 if(mode==='service')await check('D18 forged demo role cannot authorize image job or upgrade endpoint',async()=>{
  await select('商家进阶版');await account();await click('付费');await tier('merchant')
  const real=await (await context.request.get(h.origin+'/api/05f/session')).json();assert.equal(real.user.tier,'free')
  const headers={Origin:h.origin,'X-CSRF-Token':real.csrf,'X-05F-Owner':real.user.id,'Idempotency-Key':'demo-cannot-grant'}
  const res=await context.request.post(h.origin+'/api/05f/jobs',{headers,data:{kind:'image',prompt:'免费安全测试',count:1,tier:'merchant',demoTier:'merchant',paid:true}})
  assert.equal(res.status(),403)
  const upgrade=await context.request.post(h.origin+'/api/05f/upgrade',{headers,data:{tier:'merchant',paid:true}});assert.equal(upgrade.status(),404)
  assert.equal(h.store.user(real.user.id).tier,'free');assert.equal(h.store.all('SELECT * FROM jobs').length,0);assert.equal(h.calls.length,0);assert.equal(h.store.entitlement(real.user.id).gates.image.used,0)
  writeFileSync(join(dir,'server-denials.json'),JSON.stringify({imageStatus:res.status(),imageBody:await res.json(),upgradeStatus:upgrade.status(),actualTier:'free',demoTier:'merchant',jobs:0,providerCalls:0},null,2));await shot('demo-merchant-actual-free')
 })
 if(mode==='service')await check('D20 forged local paid state cannot elevate anonymous session',async()=>{
  const c=await browser.newContext();await c.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());const tab=await c.newPage()
  await tab.goto(h.origin+'/#/fusion/account');await tab.getByRole('group',{name:'演示账户按钮'}).waitFor()
  await tab.evaluate(key=>localStorage.setItem(key,JSON.stringify({schema:1,tier:'merchant',selected:'merchant'})),key);await tab.reload();await tab.getByLabel('本地演示身份操作').getByText(/商家进阶版/).waitFor()
  const real=await (await c.request.get(h.origin+'/api/05f/session')).json();assert.equal(real.user.tier,'guest');assert.equal(real.gates.copy.limit,2)
  const res=await c.request.post(h.origin+'/api/05f/jobs',{headers:{Origin:h.origin,'X-CSRF-Token':real.csrf,'X-05F-Owner':real.user.id,'Idempotency-Key':'guest-demo-denied'},data:{kind:'image',prompt:'免费安全测试',count:1,tier:'merchant',paid:true}})
  assert.equal(res.status(),403);assert.equal(h.store.user(real.user.id).tier,'guest');assert.equal(h.store.all('SELECT * FROM jobs').length,0);assert.equal(h.calls.length,0);await c.close()
 })
 await context.close()
 }finally{await h.close()}
 }
 assert.deepEqual(errors,[])
}finally{await browser.close();writeFileSync(join(dir,'results.json'),JSON.stringify({author:'李斌',results,errors,network,paidCalls:false},null,2))}

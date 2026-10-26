// Author: 李斌. Issue35 A/B loopback candidates, real browser with all external requests denied.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {preview} from 'vite'
import {chromium} from 'playwright'
import {startHarness} from './stage-b-harness.ts'
const out=resolve(process.env.EVIDENCE_DIR);mkdirSync(out,{recursive:true})
const results=[],netSummary=[],errors=[]
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_EXECUTABLE,args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
const check=async(name,fn)=>{await fn();results.push({name,status:'PASS'});console.log('PASS',name)}
try{for(const mode of ['prototype','service']){
 let harness,staticServer
 const dir=resolve(process.env.BUILD_ROOT,'final-'+mode+'-dist')
 if(mode==='prototype')staticServer=await preview({build:{outDir:dir},preview:{host:'127.0.0.1',port:0,strictPort:true}})
 else harness=await startHarness(8875,dir)
 const origin=harness?.origin??`http://127.0.0.1:${staticServer.httpServer.address().port}`
 const context=await browser.newContext({viewport:{width:1600,height:1400},reducedMotion:'reduce',serviceWorkers:'block'})
 const requests=[],blocked=[]
 await context.route('**/*',route=>{const u=new URL(route.request().url());if(u.origin===origin)return route.continue();blocked.push(u.hostname);return route.abort()})
 if(harness){const s=harness.store.session(harness.users.free);await context.addCookies([{name:'yb05f',value:s.token,domain:'127.0.0.1',path:'/api/05f',httpOnly:true,sameSite:'Strict'}])}
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message))
 page.on('request',r=>requests.push({method:r.method(),api:new URL(r.url()).pathname.startsWith('/api/05f/'),credentialSent:!!r.postData()?.includes('D35-FAKE-INPUT')}))
 const goto=async route=>{await page.goto(origin+'/#/fusion/'+route);await page.locator('main').first().waitFor()}
 const action=n=>page.getByRole('group',{name:'演示账户按钮'}).getByRole('button',{name:n,exact:true}).click()
 const tier=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('yunbi-v2-demo-identity')||'null')?.tier??'guest')
 try{
 await check(mode+' B01 optional login fields never leave browser; explicit confirmation only',async()=>{
  await goto('account');await action('登录');await page.getByLabel('账号（可留空）').fill('D35-FAKE-INPUT-account');await page.getByLabel('密码（可留空）').fill('D35-FAKE-INPUT-password');assert.equal(await tier(),'guest');await page.getByRole('button',{name:'进入演示',exact:true}).click();assert.equal(await tier(),'free');assert.ok(!(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))).includes('D35-FAKE-INPUT'))
 })
 await check(mode+' B02 plan requires confirmation; image/solution execute local Mock without auth/payment/write API',async()=>{
  await action('付费');await page.getByRole('button',{name:'选择个人专业版',exact:true}).click();assert.equal(await tier(),'free');await page.getByRole('button',{name:'确认模拟开通（无需付款）',exact:true}).click();assert.equal(await tier(),'professional');await goto('account/plan')
  const trial=n=>page.locator('.p05-gate').filter({hasText:n}).getByRole('button',{name:'试用（免费 Mock）',exact:true}).click()
  await trial('AI 图片生成');await page.getByAltText('已交付配图 1').waitFor();assert.ok(await page.getByAltText('已交付配图 1').evaluate(x=>x.complete&&x.naturalWidth>0));await page.screenshot({path:join(out,mode+'-no-external-fonts-mock.png'),fullPage:true});await page.getByRole('button',{name:'关闭结果',exact:true}).click()
  await trial('营销解决方案');await page.getByRole('heading',{name:'Mock 营销方案',exact:true}).waitFor();await page.getByRole('button',{name:'关闭结果',exact:true}).click()
  assert.equal(requests.filter(r=>r.credentialSent||r.api&&r.method!=='GET').length,0);if(mode==='prototype')assert.equal(requests.filter(r=>r.api).length,0)
 })
 await check(mode+' B03 blocked fonts/CDN do not prevent navigation or logout revocation',async()=>{
  assert.ok(blocked.includes('fonts.googleapis.com'));for(const route of ['studio','analytics','brand','library','account'])await goto(route)
  await action('登出');assert.equal(await tier(),'guest');await goto('account/plan');await page.locator('.p05-gate').filter({hasText:'AI 图片生成'}).getByRole('button',{name:'试用（免费 Mock）',exact:true}).click();await page.getByText(/当前演示身份无此权限/).waitFor();assert.equal(await page.getByRole('dialog').count(),0);assert.deepEqual(errors,[])
 })
 await check(mode+' B04 network/backend boundary is distinct from UI identity',async()=>{
  if(!harness){for(const path of ['/api/05f/session','/api/05f/auth/register','/api/05f/assets']){const r=await context.request.get(origin+path);assert.ok(!(r.headers()['content-type']??'').includes('application/json'));const p=await context.request.post(origin+path,{data:{synthetic:true}});assert.equal(p.status(),404)}}
  else{const data=await (await context.request.get(origin+'/api/05f/session')).json();assert.equal(data.user.tier,'free');assert.equal(data.user.id,harness.users.free);assert.equal(harness.calls.length,0);assert.equal(harness.store.all('SELECT * FROM jobs').length,0)
   await page.evaluate(()=>{const k='yunbi-v2-demo-identity',x=JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify({...x,tier:'merchant'}))});const after=await (await context.request.get(origin+'/api/05f/entitlements')).json();assert.equal(after.user.tier,'free');assert.equal(after.user.id,harness.users.free)
  }
 })
 netSummary.push({mode,observedBrowserApiRequests:requests.filter(x=>x.api).length,observedBrowserApiWrites:requests.filter(x=>x.api&&x.method!=='GET').length,credentialSent:false,blockedExternalHosts:[...new Set(blocked)].sort(),externalRequestsAllowed:0,serverProviderCalls:harness?.calls.length??0,scope:'Only this tested path; browser protocol/service workers blocked, not a general OS firewall.'})
 }finally{await context.close();if(harness)await harness.close();if(staticServer)await new Promise(r=>staticServer.httpServer.close(r))}
}
 assert.equal(results.length,8);assert.deepEqual(errors,[])
}finally{await browser.close();writeFileSync(join(out,'summary.json'),JSON.stringify({author:'李斌',complete:results.length===8&&errors.length===0,results,network:netSummary,pageErrors:errors.length,paidCalls:false,syntheticOnly:true},null,2))}

// Author: 李斌. Browser against simulated trusted proxy, isolated SQLite and Mock only.
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync,mkdirSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {Store} from '../server/database.ts'
import {Engine} from '../server/engine.ts'
import {MockProvider} from '../server/mock.ts'
import {AssetStore} from '../server/assets.ts'
import {createApp} from '../server/http.ts'
import {networkIdentity} from '../server/network.ts'
const {chromium}=await import(pathToFileURL(process.env.PLAYWRIGHT_PACKAGE).href)
const out=resolve(process.env.EVIDENCE_DIR),dir=mkdtempSync(join(tmpdir(),'05f-c01-browser-'));mkdirSync(out,{recursive:true})
const store=new Store(join(dir,'db')),assets=new AssetStore(store,join(dir,'assets')),mock=new MockProvider(),engine=new Engine(store,{copy:mock,image:mock,solution:mock},assets,{enabled:true,dailyBudgetMicros:100000,userDailyBudgetMicros:100000,globalConcurrent:32,requestsPerMinute:1000})
const origin='http://127.0.0.1:8798',server=createApp(store,engine,assets,{origin,staticDir:resolve('dist'),network:networkIdentity({TRUSTED_PROXY:'127.0.0.1',TRUSTED_PROXY_HOPS:'1'})})
await new Promise(r=>server.listen(8798,'127.0.0.1',r))
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_EXECUTABLE}),results=[],errors=[]
const check=async(name,fn)=>{await fn();results.push({name,status:'PASS'});console.log('PASS',name)}
async function open(ip){const context=await browser.newContext({viewport:{width:1600,height:1400},extraHTTPHeaders:{'X-Forwarded-For':ip}});await context.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(origin+'/#/fusion/studio');await page.getByRole('region',{name:'额度预估'}).getByText(/文案：剩余/).waitFor();return {context,page}}
async function job(page,key,count=2){return page.evaluate(async({key,count})=>{const session=await fetch('/api/05f/session').then(r=>r.json());const r=await fetch('/api/05f/jobs',{method:'POST',headers:{'Content-Type':'application/json','X-CSRF-Token':session.csrf,'X-05F-Owner':session.user.id,'Idempotency-Key':key},body:JSON.stringify({kind:'copy',prompt:'免费浏览器安全测试',count,platforms:['小红书'],versions:count})});const data=await r.json();return {status:r.status,id:data.id,error:data.error?.code,limit:session.gates.copy.limit,retry:r.headers.get('retry-after')}},{key,count})}
try{
 await check('S01 可信代理21个来源浏览器建立会话，第11个不再误封',async()=>{
  for(let i=1;i<=21;i++){const {context,page}=await open(`203.0.113.${i}`);assert.match(await page.getByRole('region',{name:'额度预估'}).innerText(),/剩余 2/);if(i===11){await page.waitForTimeout(1500);await page.screenshot({path:join(out,'trusted-client-11.png'),fullPage:true})}await context.close()}
 })
 await check('S02 同来源20次全新Cookie共40份，再领Cookie不增加来源预算',async()=>{
  for(let i=0;i<20;i++){const {context,page}=await open('198.51.100.50');const r=await job(page,`browser-cookie-${i}`);assert.equal(r.status,202);const owner=store.get('SELECT owner FROM jobs WHERE id=?',r.id).owner;await engine.process(owner,r.id);await context.close()}
 })
 await check('S03 产品访客权益仍为2；安全预算拒绝复用已有提示，未生成/扣额度',async()=>{
  const {context,page}=await open('198.51.100.50');const r=await job(page,'browser-cookie-blocked');assert.equal(r.status,429);assert.equal(r.error,'ANONYMOUS_SOURCE_LIMIT');assert.equal(r.limit,2);assert.ok(Number(r.retry)>0)
  await page.getByLabel('商品名称',{exact:true}).fill('免费测试商品');await page.getByLabel('主题',{exact:true}).fill('匿名安全测试');await page.getByLabel('新增商品事实',{exact:true}).fill('真实已填测试事实');await page.getByLabel('新增商品事实',{exact:true}).press('Enter');await page.getByLabel('补充需求',{exact:true}).fill('仅执行Mock，不调用真实供应商');await page.getByRole('button',{name:/^小红书 种草笔记/}).click();await page.getByRole('region',{name:'额度预估'}).getByText(/文案：剩余 2 · 预计消耗 1/).waitFor();await page.locator('.st-launch .c05f-gen').click();try{await page.getByText('请求过于频繁，请稍后再试',{exact:false}).first().waitFor()}catch(e){writeFileSync(join(out,'failure-page.txt'),await page.locator('body').innerText());await page.screenshot({path:join(out,'failure.png'),fullPage:true});throw e}await page.waitForTimeout(1000);await page.screenshot({path:join(out,'anonymous-source-blocked.png'),fullPage:true});assert.equal(store.all('SELECT * FROM jobs').length,20);await context.close()
 })
 await check('S04 其他来源仍可生成；所有页面运行错误为零',async()=>{const {context,page}=await open('198.51.100.51');assert.equal((await job(page,'independent-browser')).status,202);await context.close();assert.deepEqual(errors,[])})
}finally{
 writeFileSync(join(out,'results.json'),JSON.stringify({author:'李斌',results,errors,liveProviderCalls:0,scope:'Injected proxy headers on loopback; not a production proxy/network certification',jobs:store.all('SELECT gate,count,state,success FROM jobs')},null,2))
 await browser.close();await new Promise(r=>server.close(r));store.close();rmSync(dir,{recursive:true,force:true})
}

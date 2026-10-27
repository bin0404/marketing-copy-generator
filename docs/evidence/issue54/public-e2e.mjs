// Author: 李斌. Read-only static public deployment QA with synthetic browser data.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
const project=fileURLToPath(new URL('../checkout/prototypes/05f/',import.meta.url));
const require=createRequire(join(project,'package.json'));const {chromium}=require('playwright');
const sha=b=>createHash('sha256').update(b).digest('hex');
const origin='https://yunbi-ai-05f-demo.deepsnipe131.chatgpt.site';
const out=fileURLToPath(new URL('./public-browser/',import.meta.url));mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--disable-background-networking']});
const results=[],errors=[],network=[],blocked=[],contexts=[];let fixedImage={},failedCheck=null;
async function makeContext(init){const c=await browser.newContext({viewport:{width:1600,height:1400},reducedMotion:'reduce',serviceWorkers:'block'});contexts.push(c);
 await c.route('**/*',r=>{const u=new URL(r.request().url());network.push({host:u.hostname,path:u.pathname,type:r.request().resourceType(),method:r.request().method()});if(u.origin===origin||['fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname))return r.continue();blocked.push({host:u.hostname,type:r.request().resourceType()});return r.abort()});
 await c.routeWebSocket('**/*',ws=>{blocked.push({type:'websocket'});ws.close()});c.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
 if(init)await c.addInitScript(init);return c}
const context=await makeContext(),page=await context.newPage();
const check=async(name,fn)=>{failedCheck=name;await fn();results.push({name,status:'PASS'});failedCheck=null;console.log('PASS',name)};
const goto=async(route,p=page)=>{await p.goto(origin+'/#/'+route);await p.locator('main').first().waitFor();await p.evaluate(()=>document.fonts.ready)};
const action=n=>page.getByRole('group',{name:'演示账户按钮'}).getByRole('button',{name:n,exact:true}).click();
const tier=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('yunbi-v2-demo-identity')||'null')?.tier??'guest');
const trial=n=>page.locator('.p05-gate').filter({hasText:n}).getByRole('button',{name:'试用（免费 Mock）',exact:true}).click();
const close=()=>page.getByRole('button',{name:'关闭结果',exact:true}).click();
const sk='yunbi-v2-p02-snapshot-v1',bk='yunbi-v2-p03-snapshot-v1';
const stored=(p,k)=>p.evaluate(k=>localStorage.getItem(k),k);
async function form(p=page){await p.getByRole('button',{name:'录入数据',exact:true}).click();await p.getByLabel('销售日期',{exact:true}).fill('2026-10-18');await p.getByLabel('销售金额（元）',{exact:true}).fill('256');await p.getByLabel('销量（件）',{exact:true}).fill('2');await p.getByLabel('订单量（单）',{exact:true}).fill('1')}
try {
 await check('S01 seven hash routes, refresh, back and forward on actual static bundle',async()=>{
  for(const [i,r]of ['fusion','fusion/studio','fusion/analytics','fusion/brand','fusion/library','fusion/account','fusion/plans'].entries()){await goto(r);await page.reload();await page.locator('main').first().waitFor();assert.equal(new URL(page.url()).hash,'#/'+r);await page.screenshot({path:join(out,`route-${i+1}-online.png`)})}
  await page.goBack();await page.locator('main').first().waitFor();await page.goForward();assert.equal(new URL(page.url()).hash,'#/fusion/plans')
 })
 await check('S02 login navigation does not authenticate; optional inputs discarded on confirmation',async()=>{await goto('fusion/account');await action('登录');assert.equal(await tier(),'guest');await page.getByLabel('账号（可留空）').fill('STATIC41-SYNTHETIC-account');await page.getByLabel('密码（可留空）').fill('STATIC41-SYNTHETIC-password');assert.equal(await tier(),'guest');await page.getByRole('button',{name:'进入演示',exact:true}).click();assert.equal(await tier(),'free');assert.ok(!(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))).includes('STATIC41-SYNTHETIC'));await action('登出');await action('登录');await page.getByRole('button',{name:'进入演示',exact:true}).click();assert.equal(await tier(),'free')})
 await check('S03 professional and merchant require selection and confirmation; prices unchanged',async()=>{await action('付费');const confirm=page.getByRole('button',{name:'确认模拟开通（无需付款）',exact:true});assert.equal(await tier(),'free');assert.ok(await confirm.isDisabled());await page.getByRole('button',{name:'按年付',exact:true}).click();assert.match(await page.locator('.w-table').innerText(),/¥329/);assert.match(await page.locator('.w-table').innerText(),/¥899/);await page.getByRole('button',{name:'选择个人专业版',exact:true}).click();assert.equal(await tier(),'free');await page.screenshot({path:join(out,'plans-before-confirm.png')});await confirm.click();assert.equal(await tier(),'professional');await goto('fusion/account');await action('付费');await page.getByRole('button',{name:'选择商家进阶版',exact:true}).click();assert.equal(await tier(),'professional');await page.getByRole('button',{name:'确认模拟开通（无需付款）',exact:true}).click();assert.equal(await tier(),'merchant')})
 await check('S04 advanced Mock image equals committed fixed PNG, no real image API',async()=>{await goto('fusion/account/plan');await trial('AI 图片生成');const im=page.getByAltText('已交付配图 1');await im.waitFor();assert.ok(await im.evaluate(x=>x.complete&&x.naturalWidth>0));const src=await im.getAttribute('src');let bytes;if(src.startsWith('data:image/png;base64,'))bytes=Buffer.from(src.split(',')[1],'base64');else{const u=new URL(src,origin);assert.equal(u.origin,origin);bytes=await (await context.request.get(u.href)).body()};const fixture=readFileSync(join(project,'server/fixtures/mock.png'));assert.equal(sha(bytes),sha(fixture));fixedImage={sha256:sha(bytes),matchesCommittedFixture:true};await page.screenshot({path:join(out,'fixed-mock-image.png')});await close()})
 await check('S05 copy and marketing solution return explicitly fixed Mock content',async()=>{await trial('文案');await page.getByRole('dialog').waitFor();assert.match(await page.getByRole('dialog').innerText(),/此内容仅验证服务链路/);await close();await trial('营销解决方案');await page.getByRole('heading',{name:'Mock 营销方案',exact:true}).waitFor();assert.match(await page.getByRole('dialog').innerText(),/固定假结果/);await close()})
 await check('S06 logout restores guest and revokes advanced Mock',async()=>{await action('登出');assert.equal(await tier(),'guest');await trial('AI 图片生成');await page.getByText(/当前演示身份无此权限/).waitFor();assert.equal(await page.getByRole('dialog').count(),0)})
 await check('S07 P02 actual UI add survives refresh and a new tab, isolated new profile stays empty',async()=>{await goto('fusion/analytics');await form();await page.getByRole('button',{name:'保存记录',exact:true}).click();await page.getByRole('dialog').waitFor({state:'hidden'});const raw=await stored(page,sk);assert.equal(JSON.parse(raw).payload.records.length,289);await page.reload();await page.locator('main').first().waitFor();assert.equal(await stored(page,sk),raw);const tab=await context.newPage();await goto('fusion/analytics',tab);assert.equal(await stored(tab,sk),raw);await tab.close();const fresh=await makeContext();const p=await fresh.newPage();await goto('fusion/analytics',p);assert.equal(await stored(p,sk),null);await fresh.close()})
 await check('S08 P03 actual UI new brand survives refresh and a new tab',async()=>{await goto('fusion/brand');await page.getByRole('button',{name:'新建品牌',exact:true}).click();await page.getByLabel('品牌名称 *',{exact:true}).fill('静态合成品牌');await page.getByLabel('品牌定位 *',{exact:true}).fill('仅免费本地验证');await page.getByRole('button',{name:'创建档案',exact:true}).click();await page.getByRole('dialog').waitFor({state:'hidden'});const raw=await stored(page,bk);await page.reload();await page.getByText('静态合成品牌',{exact:true}).first().waitFor();assert.equal(await stored(page,bk),raw);const tab=await context.newPage();await goto('fusion/brand',tab);await tab.getByText('静态合成品牌',{exact:true}).first().waitFor();assert.equal(await stored(tab,bk),raw);await tab.close()})

 await check('S09 no application API/provider/payment requests or runtime errors',async()=>{assert.deepEqual(network.filter(x=>x.path.startsWith('/api/')),[]);assert.deepEqual(blocked,[]);assert.deepEqual(errors,[])});
} finally {
 await browser.close();
 writeFileSync(join(out,'summary.json'),JSON.stringify({author:'李斌',origin,complete:results.length===9,results,failedCheck,pageErrors:errors,blocked,network,fixedImage,scope:'Actual public Sites URL, unauthenticated clean Chromium, synthetic browser-only identity/data. Only Site and Google Fonts requests allowed. No paid API, real login or database.'},null,2));
}

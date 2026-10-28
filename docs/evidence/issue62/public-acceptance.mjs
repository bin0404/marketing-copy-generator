// Author: 李斌. Read-only static public deployment QA with synthetic browser data.
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {join} from 'node:path';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
const root=fileURLToPath(new URL('../../../',import.meta.url));
const project=join(root,'prototypes/05f');
const require=createRequire(join(process.env.QA_PLAYWRIGHT_DIR||join(project,'node_modules/playwright'),'package.json'));const {chromium}=require('./');
const sha=b=>createHash('sha256').update(b).digest('hex');
const origin='https://yunbi-ai-05f-demo.deepsnipe131.chatgpt.site';
const out=process.env.QA_OUT||fileURLToPath(new URL('./browser/',import.meta.url));mkdirSync(out,{recursive:true});
const browser=await chromium.launch({headless:true});
const startedAt=new Date().toISOString(),responses=[],pending=[],consoleErrors=[],requestFailures=[],anonymousContexts=[],resourceBodies=new Map(),httpProbes=[];
const manifest=JSON.parse(readFileSync(join(root,'docs/evidence/issue54/source-provenance.json')));
const headerNames=['content-type','content-security-policy','content-security-policy-report-only','x-frame-options','x-content-type-options','referrer-policy','cache-control','strict-transport-security','server'];
const safePath=u=>u.pathname.startsWith('/cdn-cgi/challenge-platform/')?u.pathname.includes('/scripts/')?'/cdn-cgi/challenge-platform/scripts/[platform-script]':'/cdn-cgi/challenge-platform/[verification]':u.pathname;
const whitelistedHeaders=h=>Object.fromEntries(headerNames.filter(k=>h[k]!==undefined).map(k=>[k,h[k]]));
const results=[],errors=[],network=[],blocked=[],contexts=[];let fixedImage={},failedCheck=null;
async function makeContext(){
 const c=await browser.newContext({viewport:{width:1600,height:1400},reducedMotion:'reduce'}); contexts.push(c);
 const initial=await c.storageState();anonymousContexts.push({cookies:initial.cookies.length,origins:initial.origins.length,storageStateImported:false,persistentUserProfile:false});
 assert.deepEqual(initial,{cookies:[],origins:[]});
 c.on('request',q=>{const u=new URL(q.url());if(!['http:','https:'].includes(u.protocol))return;network.push({host:u.hostname,path:safePath(u),type:q.resourceType(),method:q.method(),applicationApi:u.origin===origin&&u.pathname.startsWith('/api/')});});
 c.on('response',q=>{pending.push((async()=>{const u=new URL(q.url()); const h=whitelistedHeaders(await q.allHeaders()); responses.push({host:u.hostname,path:safePath(u),type:q.request().resourceType(),status:q.status(),headers:h});
  if(u.origin===origin&&(u.pathname==='/'||manifest.files.some(f=>'/'+f.path===u.pathname))&&q.status()===200){try{const b=await q.body();resourceBodies.set(u.pathname,{path:u.pathname,bytes:b.length,sha256:sha(b),status:q.status(),headers:h,source:'Actual browser response body'});}catch{}}
 })().catch(e=>requestFailures.push({stage:'response-capture',message:String(e.message).replace(/https?:\/\/[^\s]+/g,'[url]')})));});
 c.on('requestfailed',q=>requestFailures.push({host:new URL(q.url()).hostname,path:safePath(new URL(q.url())),error:q.failure()?.errorText}));
 // Stop unknown egress or business APIs before any transfer. Do not solve, rewrite or bypass platform challenges.
 await c.route('**/*',r=>{const u=new URL(r.request().url()); if((u.origin===origin&&!u.pathname.startsWith('/api/'))||['fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname))return r.continue(); blocked.push({host:u.hostname,path:safePath(u),type:r.request().resourceType()});return r.abort();});
 await c.routeWebSocket('**/*',ws=>{blocked.push({type:'websocket'});ws.close()});
 c.on('page',p=>{p.on('pageerror',e=>errors.push(e.message.replace(/https?:\/\/[^\s]+/g,'[url]')));p.on('console',m=>{if(m.type()==='error')consoleErrors.push(m.text().replace(/https?:\/\/[^\s]+/g,'[url]').slice(0,300));});});
 return c;
}
const context=await makeContext(),page=await context.newPage();
const check=async(name,fn)=>{failedCheck=name;assert.equal(blocked.length,0,'unexpected network, stop');await fn();assert.equal(blocked.length,0,'unexpected network, stop');results.push({name,status:'PASS'});failedCheck=null;console.log('PASS',name)};
const goto=async(route,p=page)=>{await p.goto(origin+'/#/'+route);await p.locator('main').first().waitFor();await p.evaluate(()=>document.fonts.ready)};
const action=n=>page.getByRole('group',{name:'演示账户按钮'}).getByRole('button',{name:n,exact:true}).click();
const tier=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('yunbi-v2-demo-identity')||'null')?.tier??'guest');
const trial=n=>page.locator('.p05-gate').filter({hasText:n}).getByRole('button',{name:'试用（免费 Mock）',exact:true}).click();
const close=()=>page.getByRole('button',{name:'关闭结果',exact:true}).click();
const sk='yunbi-v2-p02-snapshot-v1',bk='yunbi-v2-p03-snapshot-v1';
const stored=(p,k)=>p.evaluate(k=>localStorage.getItem(k),k);
async function form(p=page){await p.getByRole('button',{name:'录入数据',exact:true}).click();await p.getByLabel('销售日期',{exact:true}).fill('2026-10-18');await p.getByLabel('销售金额（元）',{exact:true}).fill('256');await p.getByLabel('销量（件）',{exact:true}).fill('2');await p.getByLabel('订单量（单）',{exact:true}).fill('1')}
try {
 await check('S00 anonymous homepage opens without ChatGPT login',async()=>{await page.goto(origin+'/');await page.getByRole('link',{name:'05F 融合版',exact:true}).waitFor();assert.equal(new URL(page.url()).origin,origin);await page.screenshot({path:join(out,'homepage-anonymous.png')});});
 await check('S01 seven hash routes, refresh, back and forward on actual static bundle',async()=>{
  for(const [i,r]of ['fusion','fusion/studio','fusion/analytics','fusion/brand','fusion/library','fusion/account','fusion/plans'].entries()){await goto(r);await page.reload();await page.locator('main').first().waitFor();assert.equal(new URL(page.url()).hash,'#/'+r);await page.screenshot({path:join(out,`route-${i+1}-online.png`)})}
  await page.goBack();await page.locator('main').first().waitFor();await page.goForward();assert.equal(new URL(page.url()).hash,'#/fusion/plans')
 })
 await check('S02 login navigation does not authenticate; optional inputs discarded on confirmation',async()=>{await goto('fusion/account');await action('登录');assert.equal(await tier(),'guest');await page.getByLabel('账号（可留空）').fill('ISSUE62-SYNTHETIC-account');await page.getByLabel('密码（可留空）').fill('ISSUE62-SYNTHETIC-password');assert.equal(await tier(),'guest');await page.getByRole('button',{name:'进入演示',exact:true}).click();assert.equal(await tier(),'free');assert.ok(!(await page.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))).includes('ISSUE62-SYNTHETIC'));await action('登出');await action('登录');await page.getByRole('button',{name:'进入演示',exact:true}).click();assert.equal(await tier(),'free')})
 await check('S03 professional and merchant require selection and confirmation; prices unchanged',async()=>{await action('付费');const confirm=page.getByRole('button',{name:'确认模拟开通（无需付款）',exact:true});assert.equal(await tier(),'free');assert.ok(await confirm.isDisabled());await page.getByRole('button',{name:'按年付',exact:true}).click();assert.match(await page.locator('.w-table').innerText(),/¥329/);assert.match(await page.locator('.w-table').innerText(),/¥899/);await page.getByRole('button',{name:'选择个人专业版',exact:true}).click();assert.equal(await tier(),'free');await page.screenshot({path:join(out,'plans-before-confirm.png')});await confirm.click();assert.equal(await tier(),'professional');await goto('fusion/account');await action('付费');await page.getByRole('button',{name:'选择商家进阶版',exact:true}).click();assert.equal(await tier(),'professional');await page.getByRole('button',{name:'确认模拟开通（无需付款）',exact:true}).click();assert.equal(await tier(),'merchant')})
 await check('S04 advanced Mock image equals committed fixed PNG, no real image API',async()=>{await goto('fusion/account/plan');await trial('AI 图片生成');const im=page.getByAltText('已交付配图 1');await im.waitFor();assert.ok(await im.evaluate(x=>x.complete&&x.naturalWidth>0));const src=await im.getAttribute('src');let bytes;if(src.startsWith('data:image/png;base64,'))bytes=Buffer.from(src.split(',')[1],'base64');else{const u=new URL(src,origin);assert.equal(u.origin,origin);bytes=await (await context.request.get(u.href)).body()};const fixture=readFileSync(join(project,'server/fixtures/mock.png'));assert.equal(sha(bytes),sha(fixture));fixedImage={sha256:sha(bytes),matchesCommittedFixture:true};await page.screenshot({path:join(out,'fixed-mock-image.png')});await close()})
 await check('S05 copy and marketing solution return explicitly fixed Mock content',async()=>{await trial('文案');await page.getByRole('dialog').waitFor();assert.match(await page.getByRole('dialog').innerText(),/此内容仅验证服务链路/);await close();await trial('营销解决方案');await page.getByRole('heading',{name:'Mock 营销方案',exact:true}).waitFor();assert.match(await page.getByRole('dialog').innerText(),/固定假结果/);await close()})
 await check('S06 logout restores guest and revokes advanced Mock',async()=>{await action('登出');assert.equal(await tier(),'guest');await trial('AI 图片生成');await page.getByText(/当前演示身份无此权限/).waitFor();assert.equal(await page.getByRole('dialog').count(),0)})
 await check('S07 P02 actual UI add survives refresh and a new tab, isolated new profile stays empty',async()=>{await goto('fusion/analytics');await form();await page.getByRole('button',{name:'保存记录',exact:true}).click();await page.getByRole('dialog').waitFor({state:'hidden'});const raw=await stored(page,sk);assert.equal(JSON.parse(raw).payload.records.length,289);await page.reload();await page.locator('main').first().waitFor();assert.equal(await stored(page,sk),raw);const tab=await context.newPage();await goto('fusion/analytics',tab);assert.equal(await stored(tab,sk),raw);await tab.close();const fresh=await makeContext();const p=await fresh.newPage();await goto('fusion/analytics',p);assert.equal(await stored(p,sk),null);await fresh.close()})
 await check('S08 P03 actual UI new brand survives refresh and a new tab',async()=>{await goto('fusion/brand');await page.getByRole('button',{name:'新建品牌',exact:true}).click();await page.getByLabel('品牌名称 *',{exact:true}).fill('Issue62合成品牌');await page.getByLabel('品牌定位 *',{exact:true}).fill('仅免费本地验证');await page.getByRole('button',{name:'创建档案',exact:true}).click();await page.getByRole('dialog').waitFor({state:'hidden'});const raw=await stored(page,bk);await page.reload();await page.getByText('Issue62合成品牌',{exact:true}).first().waitFor();assert.equal(await stored(page,bk),raw);const tab=await context.newPage();await goto('fusion/brand',tab);await tab.getByText('Issue62合成品牌',{exact:true}).first().waitFor();assert.equal(await stored(tab,bk),raw);await tab.close()})

 await check('S09 no application API/provider/payment requests or runtime errors',async()=>{assert.deepEqual(network.filter(x=>x.path.startsWith('/api/')),[]);assert.deepEqual(blocked,[]);assert.deepEqual(errors,[])});

 await check('S10 fresh independent context does not inherit P03 drafts or membership',async()=>{const c=await makeContext(),p=await c.newPage();await goto('fusion/brand',p);assert.equal(await stored(p,bk),null);assert.equal(await p.getByText('Issue62合成品牌',{exact:true}).count(),0);assert.equal(await stored(p,'yunbi-v2-demo-identity'),null);await c.close()});
 await check('S11 Google Fonts loads in actual anonymous browser',async()=>{await goto('fusion/studio');await page.evaluate(()=>document.fonts.ready);const fonts=await page.evaluate(()=>Array.from(document.fonts).filter(f=>f.status==='loaded').map(f=>({family:f.family,status:f.status})));assert.ok(fonts.length>0);await Promise.all(pending);const fontRequests=responses.filter(x=>['fonts.googleapis.com','fonts.gstatic.com'].includes(x.host));assert.ok(fontRequests.some(x=>x.host==='fonts.googleapis.com'&&x.status===200));assert.ok(fontRequests.some(x=>x.host==='fonts.gstatic.com'&&x.status===200));writeFileSync(join(out,'fonts.json'),JSON.stringify({fonts,fontRequests,scope:'Actually loaded faces; not every declared font or every Chinese glyph'},null,2));});
 await check('S12 static assets compare with historical five-file manifest',async()=>{
  await Promise.all(pending);const compared=[];
  for(const f of manifest.files){const path=f.path==='index.html'?'/':'/'+f.path;let actual=resourceBodies.get(path);
   if(!actual){const res=await context.request.get(origin+path);const b=await res.body();actual={path,bytes:b.length,sha256:sha(b),status:res.status(),headers:whitelistedHeaders(res.headers()),source:'Anonymous context HTTP client GET'};}
   const equal=actual.sha256===f.sha256;compared.push({...actual,expectedPath:f.path,expectedBytes:f.size,expectedSha256:f.sha256,equal});assert.equal(actual.status,200);if(f.path!=='index.html')assert.ok(equal,'non-HTML deployed asset differs from reviewed manifest');
  }writeFileSync(join(out,'asset-comparison.json'),JSON.stringify({files:compared,note:'HTML may be modified by platform challenges. Hash match is content evidence, not Sites deployment ID/source commit.'},null,2));
 });
 await check('S13 finite harmless API and missing-path GET/POST do not return application success',async()=>{
  for(const [method,path] of [['GET','/api/05f/session'],['GET','/api/05f/login'],['GET','/api/05f/orders'],['GET','/.env'],['GET','/.git/config'],['GET','/issue62-missing-page'],['POST','/api/05f/issue62-audit-probe']]){
   // POST targets an unimplemented audit-only path, no credentials or request body; never login/orders/payments.
   const res=await context.request.fetch(origin+path,{method,maxRedirects:0});const b=await res.body();httpProbes.push({method,path,status:res.status(),bytes:b.length,sha256:sha(b),headers:whitelistedHeaders(res.headers())});
   assert.equal(res.status(),404,method+' '+path+' expected true HTTP404');
  }
 });
 await check('S14 final runtime and network log remains free of real business APIs',async()=>{assert.deepEqual(blocked,[]);assert.deepEqual(errors,[]);assert.deepEqual(network.filter(x=>x.applicationApi),[]);});

} catch(e){results.push({name:failedCheck||'uncaught',status:'FAIL',message:String(e.message).replaceAll(root,'[checkout]/').slice(0,700)});process.exitCode=1;console.error('FAIL',failedCheck,String(e.message).slice(0,500));
} finally {
 await Promise.all(pending);
 writeFileSync(join(out,'http-probes.json'),JSON.stringify(httpProbes,null,2));
 writeFileSync(join(out,'browser-responses.json'),JSON.stringify(responses,null,2));
 writeFileSync(join(out,'browser-resource-hashes.json'),JSON.stringify([...resourceBodies.values()],null,2));
 await browser.close();
 writeFileSync(join(out,'summary.json'),JSON.stringify({author:'李斌',origin,startedAt,finishedAt:new Date().toISOString(),browserVersion:browser.version(),anonymousContexts,complete:results.length===15&&results.every(x=>x.status==='PASS'),results,failedCheck,pageErrors:errors,consoleErrors,requestFailures,blocked,network,fixedImage,scope:'Actual public Sites URL, new anonymous Chromium contexts, no imported profile/cookies/storage; synthetic browser-only identity/data. Site and Google Fonts only; unknown egress/business API abort stops tests. No challenge bypass, paid API, real login, mutation or deployment. API probes are separate client calls, including a single empty POST to an unimplemented audit path.'},null,2));
}

// Author: 李斌. Issue58: synthetic localhost-only attacks against the actual static build.
// Run after static-demo-readiness.mjs. Never connects to Sites or a provider.
import assert from 'node:assert/strict'
import http from 'node:http'
import {readFileSync,writeFileSync,mkdirSync,readdirSync} from 'node:fs'
import {resolve,join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {createRequire} from 'node:module'
import {sha,inventory} from './static-demo-audit-lib.mjs'
import {seedWorks05F,seedStash05F,seedEditor05F} from '../prototypes/05f/src/candidates/c05f/library05f.ts'
import {initialBrands05F} from '../prototypes/05f/src/candidates/c05f/brand05f.ts'
import {initialRecords05F,initialClosed05F,products05F,categories05F} from '../prototypes/05f/src/candidates/c05f/sales05f.ts'
import {validLibrary05F} from '../prototypes/05f/src/candidates/c05f/storageValidation05f.ts'
import {validSalesSnapshot05F,validBrandSnapshot05F} from '../prototypes/05f/src/candidates/c05f/prototypeValidation05f.ts'

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),project=join(root,'prototypes/05f')
const dist=join(project,'evidence/static-readiness/private-dist'),out=join(project,'evidence/static-security/safe-artifact')
mkdirSync(out,{recursive:true})
const require=createRequire(join(project,'package.json')),{chromium}=require('playwright'),sharp=require('sharp')
const marker='S58-SYNTHETIC',payloads=[
 '<img src="/S58-missing" onerror="window.__xss58=1">',
 '<svg onload="window.__xss58=2"></svg>',
 '<script>window.__xss58=3</script>',
 '\"><img src="/S58-missing" onerror="window.__xss58=4">',
 'javascript:window.__xss58=5',
 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" onload="window.__xss58=6"/>',
 '[恶意链接](javascript:window.__xss58=7)',
 'https://exfil.invalid/S58-SYNTHETIC',
 '<form action="https://exfil.invalid/"><input name="S58-SYNTHETIC"></form>',
 '<iframe srcdoc="<script>parent.__xss58=8</script>"></iframe>',
 '{{constructor.constructor("window.__xss58=9")()}}',
 '<base href="https://exfil.invalid/">',
]
const attack=marker+' '+payloads.join('\n'),keys={library:'yunbi-v2-p04-library',brand:'yunbi-v2-p03-snapshot-v1',sales:'yunbi-v2-p02-snapshot-v1'}
const routes=['fusion','fusion/studio','fusion/analytics','fusion/brand','fusion/library','fusion/account','fusion/plans']
const files=new Map(inventory(dist).map(x=>['/'+x.path,readFileSync(join(dist,x.path))]))
// Deliberately partial: no script-src/connect-src, no fake nonce, no HTTP-header claims.
const meta='<meta name="referrer" content="no-referrer"><meta http-equiv="Content-Security-Policy" content="base-uri \'none\'; object-src \'none\'; form-action \'none\'">'
const observed=[],results=[],errors=[],visual=[],violations=[];let active='setup',browser,failed=null
function start(poc=false){const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost');observed.push({poc,path:u.pathname,method:req.method,referer:req.headers.referer??null})
 if(u.pathname==='/__s58/positive'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><body><img src="/S58-missing" onerror="window.__xss58=99"></body>')}
 if(u.pathname==='/__s58/probe'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><title>probe</title>')}
 const path=u.pathname==='/'?'/index.html':u.pathname
 if(!['GET','HEAD'].includes(req.method)){res.statusCode=405;return res.end('method not allowed')}
 const b=files.get(path);if(!b){res.statusCode=404;return res.end('not found')}
 res.setHeader('Content-Type',path.endsWith('.js')?'text/javascript':path.endsWith('.css')?'text/css':path.endsWith('.svg')?'image/svg+xml':path.endsWith('.html')?'text/html':'text/plain')
 res.end(req.method==='HEAD'?undefined:poc&&path==='/index.html'?b.toString().replace('<head>','<head>'+meta):b)
 });return new Promise(r=>server.listen(0,'127.0.0.1',()=>r({server,origin:`http://127.0.0.1:${server.address().port}`,poc})))}
const control=await start(),candidate=await start(true),network=[],blocked=[]
const check=async(name,fn)=>{active=name;await fn();results.push({name,status:'PASS'});console.log('PASS',name)}
async function context(host=control,seed={},onlineFonts=false){
 const c=await browser.newContext({viewport:{width:1600,height:1400},deviceScaleFactor:1,reducedMotion:'reduce',serviceWorkers:'block',permissions:['clipboard-read','clipboard-write']})
 c.setDefaultTimeout(15000)
 await c.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin===host.origin)return r.continue();if(onlineFonts&&['fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname))return r.continue();blocked.push({test:active,host:u.hostname,type:r.request().resourceType()});return r.abort()})
 await c.routeWebSocket('**/*',ws=>{blocked.push({test:active,host:'websocket',type:'websocket'});ws.close()})
 c.on('request',r=>{const u=new URL(r.url());network.push({test:active,host:u.hostname,path:u.origin===host.origin?u.pathname:'[external]',method:r.method(),type:r.resourceType(),syntheticSent:r.url().includes(marker)||!!r.postData()?.includes(marker)})})
 c.on('page',p=>{p.on('pageerror',e=>errors.push({test:active,message:e.message.slice(0,180)}))})
 await c.addInitScript(({seed})=>{if(location.protocol!=="http:")return;window.__xss58=0;window.__csp58=[];document.addEventListener('securitypolicyviolation',e=>window.__csp58.push(e.effectiveDirective));if(!sessionStorage.getItem('__s58_seeded')){for(const[k,v]of Object.entries(seed.local??{}))localStorage.setItem(k,JSON.stringify(v));for(const[k,v]of Object.entries(seed.session??{}))sessionStorage.setItem(k,JSON.stringify(v));sessionStorage.setItem('__s58_seeded','1')}},{seed})
 return c
}
async function open(c,route,host=control){const p=await c.newPage();await p.goto(host.origin+'/#/'+route);await p.locator('main').first().waitFor();return p}
async function safe(p){assert.equal(await p.evaluate(()=>window.__xss58),0,'PAYLOAD_EXECUTED');assert.equal(await p.locator('img[src="/S58-missing"],iframe[srcdoc],form[action="https://exfil.invalid/"],base[href*="exfil.invalid"],a[href^="javascript:"]').count(),0,'PAYLOAD_BECAME_DOM')}
function libSeed(){const d={schema:2,works:structuredClone(seedWorks05F),stash:structuredClone(seedStash05F),editor:seedEditor05F()};
 for(const w of d.works){for(const k of ['kind','campaign','product','brand','owner'])w[k]=attack;for(const v of w.versions){v.title=attack;v.paragraphs=[[{t:attack}]];v.tags=payloads;v.author=attack;v.note=attack;for(const im of v.images){im.label=attack;im.url='https://exfil.invalid/'+marker;im.assetId='S58'}}}
 d.editor={...d.editor,title:attack,paragraphs:[[{t:attack}]],tags:payloads,annotated:false,images:[{id:'S58-image',scene:'box',ratio:'3:4',label:attack,url:payloads[5],assetId:'S58'}]};d.stash=d.stash.map(x=>({...x,text:attack,from:attack,...(x.image?{image:{...x.image,label:attack,url:payloads[5],assetId:'S58'}}:{})}));assert.ok(validLibrary05F(d));return d}
function brandSeed(){const brands=structuredClone(initialBrands05F);for(const b of brands){for(const k of ['name','positioning','audience','intro','owner'])b[k]=attack;for(const f of b.files){f.name=attack;f.text=attack}for(const v of b.versions){v.author=attack;v.note=attack;v.style.sample=attack;v.style.words=payloads;for(const r of v.style.rules)r.text=attack;for(const ban of v.style.bans){ban.phrase=attack;ban.instead=attack}}};const payload={brands,selectedId:brands[0].id,brief:null};assert.ok(validBrandSnapshot05F(payload));return {schema:1,revision:1,payload}}
function salesSeed(){const payload={records:structuredClone(initialRecords05F),closed:structuredClone(initialClosed05F),brief:null,products:structuredClone(products05F),categories:structuredClone(categories05F)};for(const p of payload.products){p.name=attack;p.short=attack;p.spec=attack}for(const c of payload.categories)c.name=attack;for(const c of payload.closed)c.note=attack;assert.ok(validSalesSnapshot05F(payload));return {schema:1,revision:1,payload}}
try{
 browser=await chromium.launch({headless:true,args:['--disable-background-networking']})
 await check('R01 production files and source sink inventory',async()=>{const rows=inventory(dist);assert.equal(rows.length,6);assert.deepEqual(rows.flatMap(r=>r.findings),[]);const sinks=[];function walk(dir){for(const n of readdirSync(dir,{withFileTypes:true})){const p=join(dir,n.name);if(n.isDirectory())walk(p);else if(/\.(tsx?|css)$/.test(n.name)){const t=readFileSync(p,'utf8');for(const m of t.matchAll(/dangerouslySetInnerHTML|\b(?:innerHTML|outerHTML)\s*=|\beval\s*\(|new\s+Function\s*\(|insertAdjacentHTML/g))sinks.push({path:p.slice(root.length+1),offset:m.index,sink:m[0]})}}}walk(join(project,'src'));assert.deepEqual(sinks,[]);writeFileSync(join(out,'inventory.json'),JSON.stringify({files:rows,directUnsafeSourceSinks:sinks,scope:'Product source sinks only, React vendor internals are not an application XSS sink; signature scanning cannot prove absence of every secret.'},null,2))})
 await check('R02 positive control detects executable HTML without CSP',async()=>{const c=await context(),p=await c.newPage();await p.goto(control.origin+'/__s58/positive');await p.waitForFunction(()=>window.__xss58===99);await c.close()})
 await check('R03 Studio product/theme inputs and rendered sentence escape payloads',async()=>{const c=await context(),p=await open(c,'fusion/studio');await p.locator('#st-extra').fill(attack);assert.equal(await p.locator('#st-extra').inputValue(),attack);await safe(p);for(const id of ['st-name','st-theme']){const input=p.locator('#'+id);await input.fill(attack);assert.equal(await input.inputValue(),attack.replaceAll("\n"," "));await safe(p)}for(const input of await p.locator('.st-fact-input').all()){if(await input.isEnabled())await input.fill(payloads[0])}for(const input of await p.locator('.st-chip-input').all()){await input.fill(payloads[1]);await input.press('Enter');await safe(p)}for(let i=0;i<await p.locator('.st-token').count();i++){await p.locator('.st-token').nth(i).click();for(const input of await p.locator('#st-palette input:not([type=range]):not([type=checkbox]):not([type=radio]):not([type=number]),#st-palette textarea').all()){if(await input.isEnabled())await input.fill(payloads[0])}await safe(p)}await p.screenshot({path:join(out,'studio-input.jpg')});await c.close()})
 await check('R04 P01/P04 stored title body tags images and history survive reload without execution',async()=>{const d=libSeed(),c=await context(control,{session:{[keys.library]:d}});for(const route of ['fusion','fusion/library']){const p=await open(c,route);assert.ok((await p.locator('body').innerText()).includes(marker));await safe(p);await p.reload();await p.locator('main').first().waitFor();await safe(p);assert.equal(JSON.parse(await p.evaluate(k=>sessionStorage.getItem(k),keys.library)).works[0].versions[0].title,attack);await p.screenshot({path:join(out,route==='fusion'?'stored-editor.jpg':'stored-library.jpg')});await p.close()}await c.close()})
 await check('R04b stored versions clipboard TXT and PNG export remain inert',async()=>{
  const seed=libSeed(); delete seed.works[0].versions[0].images[0].assetId; delete seed.works[0].versions[0].images[0].url
  const c=await context(control,{session:{[keys.library]:seed}}),p=await open(c,'fusion/library')
  await p.getByRole('button',{name:'查看详情：'+attack,exact:true}).first().click()
  const drawer=p.locator('.p04-drawer')
  for(const tab of await drawer.getByRole('tab').all()){await tab.click();await safe(p)}
  await drawer.getByRole('tab').first().click()
  await drawer.getByRole('button',{name:'复制',exact:true}).click()
  assert.ok((await p.evaluate(()=>navigator.clipboard.readText())).includes(payloads[0]))
  await drawer.getByRole('button',{name:'导出',exact:true}).click()
  const dialog=p.getByRole('dialog')
  const [txt]=await Promise.all([p.waitForEvent('download'),dialog.getByRole('button',{name:'下载',exact:true}).click()]);assert.ok(txt.suggestedFilename().endsWith('.txt'))
  assert.ok(readFileSync(await txt.path(),'utf8').includes(payloads[0]))
  const image=dialog.getByRole('button',{name:'下载 '+attack,exact:true}).first()
  const [png]=await Promise.all([p.waitForEvent('download'),image.click()])
  const metadata=await sharp(await png.path()).metadata();assert.equal(metadata.format,'png');assert.equal(metadata.width,1080);assert.equal(metadata.height,1440)
  const unsafeImage=dialog.getByRole('button',{name:'下载 '+attack,exact:true}).nth(1);await unsafeImage.click();await dialog.getByText(/读取或下载请求失败/).waitFor();assert.ok(!network.some(x=>x.test==='R04b stored versions clipboard TXT and PNG export remain inert' && x.host==='exfil.invalid'))
  await safe(p);await c.close()
 })
 await check('R05 P03 stored brand rules words bans and reference text remain literal',async()=>{const c=await context(control,{local:{[keys.brand]:brandSeed()}}),p=await open(c,'fusion/brand');assert.ok((await p.locator('body').innerText()).includes(marker));for(const id of ['profile','refs','style','versions']){await p.locator('#p03-tab-'+id).click();await safe(p)}await p.reload();await p.locator('main').first().waitFor();await safe(p);await p.screenshot({path:join(out,'stored-brand.jpg')});await c.close()})
 await check('R05b actual Markdown and pasted reference intake stores text without HTML rendering',async()=>{
  const c=await context(),p=await open(c,'fusion/brand');await p.locator('#p03-tab-refs').click()
  await p.getByLabel('上传参考文案文件',{exact:true}).setInputFiles({name:'S58-<svg>.md',mimeType:'text/markdown',buffer:Buffer.from(attack)})
  await p.waitForFunction(({key,attack})=>JSON.parse(localStorage.getItem(key)||'null')?.payload.brands.some(b=>b.files.some(f=>f.name==='S58-<svg>.md'&&f.status==='ready'&&f.text===attack)),{key:keys.brand,attack})
  await p.getByRole('button',{name:'粘贴文本',exact:true}).click();await p.getByLabel('粘贴参考文案',{exact:true}).fill(attack)
  await p.getByRole('button',{name:'添加',exact:true}).click();await safe(p)
  await p.waitForFunction(({key,attack})=>JSON.parse(localStorage.getItem(key)).payload.brands.some(b=>b.files.some(f=>f.kind==='paste'&&f.text===attack)),{key:keys.brand,attack})
  await p.reload();await p.locator('#p03-tab-refs').click();await safe(p)
  assert.ok(await p.evaluate(({key,attack})=>JSON.parse(localStorage.getItem(key)).payload.brands.some(b=>b.files.some(f=>f.kind==='paste'&&f.text===attack)),{key:keys.brand,attack}))
  await c.close()
 })
 await check('R06 P02 product category and notes from persistent snapshot remain literal',async()=>{const c=await context(control,{local:{[keys.sales]:salesSeed()}}),p=await open(c,'fusion/analytics');await p.getByRole('button',{name:'录入数据',exact:true}).click();assert.ok((await p.getByRole('dialog').innerText()).includes(marker));await safe(p);await p.reload();await p.locator('main').first().waitFor();await safe(p);await c.close()})
 await check('R07 actual CSV import renders and persists HTML-shaped product/category safely',async()=>{const c=await context(),p=await open(c,'fusion/analytics');await p.getByRole('button',{name:'上传 CSV / Excel',exact:true}).click();const csv='日期,商品,品类,销量,销售金额,订单量\n2026-10-18,"<svg onload=window.__xss58=2>","<b>S58</b>",2,10,1\n';await p.locator('input[type=file]').setInputFiles({name:'S58-<svg>.csv',mimeType:'text/csv',buffer:Buffer.from(csv)});await p.getByRole('button',{name:'导入 1 行',exact:true}).waitFor();await safe(p);await p.getByRole('button',{name:'导入 1 行',exact:true}).click();await p.getByRole('dialog').waitFor({state:'hidden'});assert.ok((await p.evaluate(k=>localStorage.getItem(k),keys.sales)).includes('<svg'));await p.reload();await p.locator('main').first().waitFor();await safe(p);await c.close()})
 await check('R08 actual brand create and cross-tab snapshot event remain literal',async()=>{const c=await context(),p=await open(c,'fusion/brand');await p.getByRole('button',{name:'新建品牌',exact:true}).click();await p.getByLabel('品牌名称 *',{exact:true}).fill('<b>S58</b>');await p.getByLabel('品牌定位 *',{exact:true}).fill('<svg onload=window.__xss58=2>');await p.getByRole('button',{name:'创建档案',exact:true}).click();await p.getByRole('dialog').waitFor({state:'hidden'});await safe(p);const tab=await open(c,'fusion/brand');await tab.getByText('<b>S58</b>',{exact:true}).first().waitFor();await safe(tab);const seed=brandSeed();seed.revision=100;await p.evaluate(({key,value})=>localStorage.setItem(key,JSON.stringify(value)),{key:keys.brand,value:seed});await tab.getByText(attack,{exact:true}).first().waitFor();await safe(tab);await c.close()})
 await check('R09 malformed stored domains fail closed without script execution',async()=>{const c=await context(control,{local:{[keys.sales]:{schema:1,revision:1,payload:{records:payloads}},[keys.brand]:{schema:1,revision:1,payload:{brands:payloads}}},session:{[keys.library]:{schema:2,works:payloads,editor:attack}}});for(const route of routes){const p=await open(c,route);await safe(p);await p.close()}await c.close()})
 await check('R10 login URL allowlist rejects JavaScript data and external return destinations',async()=>{const c=await context();for(const destination of ['javascript:window.__xss58=1','https://exfil.invalid/'+marker,'//exfil.invalid/','data:text/html,<script>window.__xss58=1</script>']){const p=await open(c,'fusion/login?return='+encodeURIComponent(destination));await p.getByRole('button',{name:'取消返回',exact:true}).click();assert.equal(new URL(p.url()).origin,control.origin);assert.equal(new URL(p.url()).hash,'#/fusion/account');await safe(p);await p.close()}await c.close()})
 await check('R11 demo credentials discarded; storage-tier tamper only enables local fixed Mock',async()=>{const c=await context(),p=await open(c,'fusion/login');await p.getByLabel('账号（可留空）').fill(marker+'@example.invalid');await p.getByLabel('密码（可留空）').fill(marker+'-password');await p.getByRole('button',{name:'进入演示',exact:true}).click();assert.ok(!(await p.evaluate(()=>JSON.stringify([localStorage,sessionStorage]))).includes(marker));assert.deepEqual(await c.cookies(),[]);await p.evaluate(()=>localStorage.setItem('yunbi-v2-demo-identity',JSON.stringify({schema:1,tier:'merchant',selected:'merchant'})));await p.goto(control.origin+'/#/fusion/account/plan');await p.reload();await p.locator('.p05-gate').filter({hasText:'AI 图片生成'}).getByRole('button',{name:'试用（免费 Mock）',exact:true}).click();const im=p.getByAltText('已交付配图 1');await im.waitFor();assert.ok((await im.getAttribute('src')).startsWith('data:image/png;base64,'));await p.getByRole('button',{name:'关闭结果',exact:true}).click();await p.getByRole('group',{name:'演示账户按钮'}).getByRole('button',{name:'登出',exact:true}).click();await p.locator('.p05-gate').filter({hasText:'AI 图片生成'}).getByRole('button',{name:'试用（免费 Mock）',exact:true}).click();await p.getByText(/当前演示身份无此权限/).waitFor();await c.close()})
 await check('R11b stored account profile fields are literal across pages and refresh',async()=>{
  const profile=Object.fromEntries(['nickname','contact','role','brand','bio'].map(k=>[k,attack]))
  const c=await context(control,{local:{'yunbi-v2-account':{schema:1,tier:'member',savedTier:'member',profile,usage:{}},'yunbi-v2-demo-identity':{schema:1,tier:'professional',selected:'professional'}}})
  const p=await open(c,'fusion/account');assert.ok((await p.locator('body').innerText()).includes(marker));await safe(p)
  await p.reload();await p.locator('main').first().waitFor();await safe(p)
  for(const route of routes){await p.goto(control.origin+'/#/'+route);await p.locator('main').first().waitFor();await safe(p)}
  await c.close()
 })
 await check('R12 clean browser profile does not share another profile drafts',async()=>{const a=await context(control,{local:{[keys.brand]:brandSeed()}}),p=await open(a,'fusion/brand'),b=await context(),q=await open(b,'fusion/brand');assert.ok((await p.locator('body').innerText()).includes(marker));assert.ok(!(await q.locator('body').innerText()).includes(marker));assert.equal(await q.evaluate(k=>localStorage.getItem(k),keys.brand),null);await a.close();await b.close()})
 await check('R13 no payload markup URL execution or business network during input tests',async()=>{assert.deepEqual(errors,[]);assert.deepEqual(network.filter(r=>r.syntheticSent),[]);assert.deepEqual(network.filter(r=>r.path.startsWith('/api/')),[]);assert.deepEqual(blocked.filter(r=>r.host!=='fonts.googleapis.com'),[]);writeFileSync(join(out,'network.json'),JSON.stringify({network,blocked,scope:'Browser requests observed before routing; fonts blocked in attack phase; synthetic control requests kept separate. No packet-capture claim.'},null,2))})
 await check('R14 meta partial POC enforces base object form and referrer locally',async()=>{const c=await context(candidate),p=await open(c,'fusion/studio',candidate);await p.evaluate(()=>{const b=document.createElement('base');b.href='https://exfil.invalid/';document.head.append(b);const o=document.createElement('object');o.data='/__s58/probe';document.body.append(o);const f=document.createElement('form');f.action='/__s58/probe';f.method='post';document.body.append(f);f.submit()});await p.waitForFunction(()=>['base-uri','object-src','form-action'].every(x=>window.__csp58.includes(x)));assert.ok(await p.evaluate(()=>document.baseURI.startsWith(location.origin)));await p.evaluate(()=>{const a=document.createElement('a');a.href='/__s58/probe';a.textContent='probe';document.body.append(a);a.click()});await p.waitForURL(candidate.origin+'/__s58/probe');assert.equal(observed.filter(x=>x.poc&&x.path==='/__s58/probe').at(-1).referer,null);assert.equal(observed.filter(x=>x.poc&&x.path==='/__s58/probe'&&x.method==='POST').length,0);await c.close()})
 await check('R15 partial meta POC intentionally does not fix script execution or HTTP headers',async()=>{const c=await context(candidate),p=await open(c,'fusion',candidate);await p.evaluate(()=>{const s=document.createElement('script');s.textContent='window.__xss58=42';document.body.append(s)});assert.equal(await p.evaluate(()=>window.__xss58),42);const r=await p.request.get(candidate.origin);for(const h of ['content-security-policy','x-frame-options','x-content-type-options','referrer-policy'])assert.equal(r.headers()[h],undefined);await c.close()})
 await check('R16 seven-page baseline versus partial meta POC visual comparison',async()=>{for(const [i,route]of routes.entries()){const paths=[];for(const [side,host]of [control,candidate].entries()){const c=await context(host);await c.addInitScript(()=>{const D=Date;globalThis.Date=class extends D{constructor(...a){super(...(a.length?a:['2026-10-26T04:00:00Z']))}static now(){return new D('2026-10-26T04:00:00Z').getTime()}};let seed=37;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)});const p=await open(c,route,host);await p.evaluate(()=>document.fonts.ready);await p.evaluate(()=>{for(const a of document.getAnimations())a.cancel();for(const e of document.querySelectorAll('*'))if(e.style){e.style.setProperty('animation','none','important');e.style.setProperty('transition','none','important');e.style.setProperty('caret-color','transparent','important')}});await p.waitForTimeout(300);const path=join(out,`visual-${i+1}-${side?'meta':'baseline'}.png`);await p.screenshot({path});paths.push(path);violations.push(...await p.evaluate(()=>window.__csp58));await c.close()}const [a,b]=await Promise.all(paths.map(p=>sharp(p).ensureAlpha().raw().toBuffer({resolveWithObject:true})));assert.deepEqual(a.info,b.info);let changed=0;for(let j=0;j<a.data.length;j+=4)if(!a.data.subarray(j,j+4).equals(b.data.subarray(j,j+4)))changed++;visual.push({route,changedPixels:changed,baselineSHA256:sha(readFileSync(paths[0])),metaSHA256:sha(readFileSync(paths[1]))});assert.equal(changed,0,route)}assert.deepEqual(violations,[])})
 // Optional real Google Fonts only. CI blocks all external requests and does not claim live font proof.
 if(process.env.S58_ONLINE_FONTS==='true')await check('R17 live Google Fonts load with partial meta POC; no new origins',async()=>{const c=await context(candidate,{},true),p=await open(c,'fusion/studio',candidate);await p.evaluate(()=>document.fonts.ready);const faces=await p.evaluate(()=>[...document.fonts].filter(x=>x.status==='loaded').map(x=>x.family));assert.ok(faces.length>0);assert.ok(network.some(x=>x.test===active&&x.host==='fonts.gstatic.com'));assert.deepEqual(await p.evaluate(()=>window.__csp58),[]);writeFileSync(join(out,'live-fonts.json'),JSON.stringify({loadedFamilies:[...new Set(faces)],origins:['fonts.googleapis.com','fonts.gstatic.com'],scope:'Browser font loads only. Does not validate Sites challenge integration or all glyphs.'},null,2));await p.screenshot({path:join(out,'meta-live-fonts.jpg')});await c.close()})
}catch(e){failed={test:active,message:String(e.message).slice(0,500)};console.error(failed);process.exitCode=1}
finally{await browser?.close();for(const h of [control,candidate])await new Promise(r=>h.server.close(r));writeFileSync(join(out,'summary.json'),JSON.stringify({author:'李斌',complete:!failed,failed,results,payloads,visual,pageErrors:errors,onlineFonts:process.env.S58_ONLINE_FONTS==='true',siteDeployment:false,realProviderCalls:false,partialMeta:meta,scope:'Loopback static files only, no CSP headers on control; synthetic inputs and browser storage. POC HTML injected in test response only; no product file modified. No real Sites challenge compatibility or full XSS guarantee.'},null,2))}

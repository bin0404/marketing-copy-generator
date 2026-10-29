// Author: 李斌. Run after build:service. No keys, external model network, or payment.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { startHarness } from './stage-b-harness.ts'
import {retainedAuthFixture} from './retained-auth-fixture.mjs'
import {diagnostic} from './stage-b-diagnostic.mjs'
const {chromium}=await import(process.env.PLAYWRIGHT_PACKAGE?pathToFileURL(process.env.PLAYWRIGHT_PACKAGE).href:'playwright')
const dir=resolve(process.env.EVIDENCE_DIR??'evidence/stage-b');mkdirSync(dir,{recursive:true})
const h=await startHarness(),browser=await chromium.launch({headless:true,...(process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{})}),results=[],network=[],errors=[]
let page,context
const diagnosticResults=[]
const check=async(name,fn)=>{const started=performance.now();try{await fn();results.push({name,status:'PASS'});diagnosticResults.push(diagnostic(name,'PASS',null,performance.now()-started));console.log('PASS',name)}catch(e){results.push({name,status:'FAIL',error:e.message});const safe=diagnostic(name,'FAIL',e,performance.now()-started);diagnosticResults.push(safe);console.error('SAFE_STAGE_B_FAILURE',JSON.stringify(safe));await page?.screenshot({path:join(dir,'failure.png'),fullPage:true});throw e}}
const shot=name=>page.screenshot({path:join(dir,`${name}.png`),fullPage:true})
async function open(tier='professional'){
  context=await browser.newContext({viewport:{width:1600,height:1400},permissions:['clipboard-read','clipboard-write']})
  if(tier!=='guest'){const session=h.store.session(h.users[tier]);await context.addCookies([{name:'yb05f',value:session.token,domain:'127.0.0.1',path:'/api/05f',httpOnly:true,sameSite:'Strict'}])}
  await context.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort()) // Fixed local fonts; no external requests in Mock E2E.
  page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().includes('/api/05f/')&&!r.url().includes('/auth/'))network.push({method:r.method(),path:new URL(r.url()).pathname,...(r.url().endsWith('/jobs')?{payload:r.postDataJSON(),key:r.headers()['idempotency-key']}: {})})})
  await page.goto(h.origin+'/#/fusion/studio');await page.getByLabel('商品名称',{exact:true}).waitFor()
}
const fill=async(label,text)=>page.getByLabel(label,{exact:true}).fill(text)
const launch=()=>page.locator('.st-launch .c05f-gen').click()
const ready=()=>page.getByRole('region',{name:'额度预估'}).getByText(/文案：剩余/).waitFor()
const done=()=>page.locator('.st-ready-msg').filter({hasText:/^(成功|部分成功|失败|提交失败|提交结果未知|图片任务结果未知|文案任务结果未知)/}).waitFor({timeout:30000})
const jobs=()=>h.store.all('SELECT * FROM jobs ORDER BY created,rowid')
const basic=async()=>{await fill('商品名称','测试商品');await fill('主题','测试主题');await fill('新增商品事实','这是经过确认的完整事实');await page.getByLabel('新增商品事实').press('Enter');await fill('补充需求','仅用上述事实，不虚构。');await page.getByRole('button',{name:/^小红书 种草笔记/}).click();await ready()}
try{
 await open()
 const prompt='第一行：保留空格  和标点。\n'+('完整自然语言，不截断也不替换。'.repeat(100))+'\n末行-END'
 const keyword='超过十六个字符且保留完整意义的关键词 '+ '甲'.repeat(35),tag='超过十六字的长标签'+ '乙'.repeat(30),facts='商品事实长于六十字：'+ '可核实但不附加任何未输入价格功效；'.repeat(15)
 await check('B01 实际 V15 控件→草稿→HTTP jobs→服务端全部字段无损',async()=>{
  await fill('商品名称','名称'.repeat(30));await fill('主题','主题'.repeat(25));await fill('关键词',keyword);await page.getByLabel('关键词',{exact:true}).press('Enter');await fill('标签',tag);await page.getByLabel('标签',{exact:true}).press('Enter')
  await fill('新增商品事实',facts);await page.getByLabel('新增商品事实').press('Enter');await fill('自定义目标受众','读者'.repeat(30));await fill('补充需求',prompt);await fill('独立写作风格','独立风格不被语气覆盖')
  await page.getByRole('button',{name:/^营销目标：/}).click();await page.getByRole('button',{name:/^品牌故事 传递/}).click()
  await page.getByRole('button',{name:/^文案风格：/}).click();for(const name of ['温和','克制','画面感','亲切'])await page.getByRole('button',{name,exact:true}).click()
  await page.getByRole('button',{name:/^字数范围：/}).click();await fill('字数下限','120');await fill('字数上限','')
  await page.getByRole('button',{name:/^小红书 种草笔记/}).click();await page.getByRole('button',{name:/^微博 短博文/}).click();await page.getByRole('button',{name:'增加版本'}).click()
  await page.getByText('完整创作字段与平台附加要求',{exact:true}).click();await fill('营销场景','正式上新场景');await fill('商品规格','100g/盒');await fill('既有文字篇幅要求','段落长短交替');await fill('内容类型','发布稿');await fill('图片风格','留白');await fill('商品卖点','可核实卖点');await page.getByLabel('商品卖点',{exact:true}).press('Enter');await fill('小红书内容类型','笔记');await fill('小红书附加长度要求','保留全部材料')
  await ready();await launch();await shot('studio-generating-motion');await done()
  const j=jobs().at(-1),input=JSON.parse(j.input);assert.equal(input.prompt,prompt);assert.equal(input.product,'名称'.repeat(30));assert.equal(input.topic,'主题'.repeat(25));assert.deepEqual(input.keywords,[keyword]);assert.deepEqual(input.tags,['#'+tag]);assert.equal(input.facts,facts);assert.equal(input.audience,'读者'.repeat(30));assert.equal(input.goal,'品牌故事');assert.deepEqual(input.tone,['温和','克制','画面感','亲切']);assert.equal(input.writingStyle,'独立风格不被语气覆盖');assert.equal(input.minWords,120);assert.equal(input.maxWords,undefined);assert.equal(input.campaign,'正式上新场景');assert.equal(input.specification,'100g/盒');assert.equal(input.contentKind,'发布稿');assert.deepEqual(input.sellingPoints,['可核实卖点']);assert.equal(input.imageStyle,'留白');assert.equal(input.wordCount,'段落长短交替');assert.deepEqual(input.platformRequirements,[{platform:'小红书',kind:'笔记',length:'保留全部材料'}]);assert.deepEqual(input.platforms,['小红书','微博']);assert.equal(input.versions,2);assert.equal(j.success,4)
  writeFileSync(join(dir,'full-server-received-payload.json'),JSON.stringify(input,null,2));await shot('studio-zero-complete')
 })
 await check('B02 0 图零图片 POST、零图片供应商调用、零预占扣额',async()=>{assert.equal(jobs().filter(x=>x.gate==='image').length,0);assert.equal(h.calls.filter(x=>x.input.kind==='image').length,0);assert.equal(network.filter(x=>x.payload?.kind==='image').length,0);assert.equal(h.store.entitlement(h.users.professional).gates.image.used,0);assert.equal(h.store.entitlement(h.users.professional).gates.image.reserved,0)})
 await check('B03 按平台版本读取真实交付并复制全文',async()=>{await page.getByLabel('查看交付平台与版本').selectOption('微博:1');assert.ok(await page.getByRole('region',{name:'服务端交付结果'}).textContent().then(x=>x.includes(prompt)));await page.getByRole('button',{name:'复制当前文案'}).click();assert.ok((await page.evaluate(()=>navigator.clipboard.readText())).includes(prompt));assert.equal(jobs().length,1)})
 await check('B04 刷新完整草稿、平台版本、数值和真实结果恢复，无自动 POST',async()=>{await page.reload();await ready();assert.equal(await page.getByLabel('补充需求',{exact:true}).inputValue(),prompt);await page.getByLabel('查看交付平台与版本').waitFor();assert.equal(jobs().length,1);assert.match(await page.getByRole('region',{name:'平台与版本'}).innerText(),/每平台\s+2\s+版/);assert.equal(await page.getByLabel('商品事实 1',{exact:true}).inputValue(),facts)})
 await check('B05 超长关键词拒绝且保留编辑文本和原选择',async()=>{await fill('关键词','长'.repeat(1001));await page.getByLabel('关键词',{exact:true}).press('Enter');assert.equal(await page.getByLabel('关键词',{exact:true}).inputValue(),'长'.repeat(1001));await launch();assert.equal(jobs().length,1);await fill('关键词','');await page.getByLabel('关键词',{exact:true}).press('Enter')})
 await check('B06 字数不限、单边界、非法数值与矛盾不覆盖',async()=>{
  await page.getByRole('button',{name:/^字数范围：/}).click();await page.getByLabel('不限字数').check();await launch();assert.equal(jobs().length,1);assert.equal(await page.getByLabel('字数下限',{exact:true}).inputValue(),'120');await fill('字数下限','oops');await launch();assert.equal(await page.getByLabel('字数下限',{exact:true}).inputValue(),'oops');assert.equal(jobs().length,1)
  await fill('字数下限','');await fill('字数上限','');await launch();await done();assert.equal(JSON.parse(jobs().at(-1).input).unlimitedWords,true)
  await page.getByLabel('不限字数').uncheck();await fill('字数下限','500');await fill('字数上限','100');await launch();assert.equal(jobs().length,2);assert.equal(await page.getByLabel('字数下限',{exact:true}).inputValue(),'500');await fill('字数下限','');await launch();await done();assert.equal(JSON.parse(jobs().at(-1).input).maxWords,100)
 })
 await check('B07 1 图、独立比例/4K、参考图真实上传及所有权',async()=>{
  await page.getByRole('button',{name:'配 1 张图',exact:true}).click();await page.getByLabel('宽高比',{exact:true}).selectOption('16:9');await page.getByLabel('分辨率',{exact:true}).selectOption('4K');await fill('期望像素宽','1920');await fill('期望像素高','1080');await page.getByLabel('上传参考图',{exact:true}).setInputFiles(resolve('server/fixtures/mock.png'));await page.getByRole('button',{name:'移除参考图 1'}).waitFor();await ready();await launch();await done()
  const input=JSON.parse(jobs().at(-1).input);assert.equal(input.kind,'image');assert.equal(input.size,'16:9');assert.equal(input.resolution,'4K');assert.deepEqual(input.imageDimensions,{width:1920,height:1080});assert.equal(input.referenceIds.length,1);assert.ok(!JSON.stringify(input).includes('/Users/'));assert.equal(await page.getByAltText('已交付配图 1').count(),1);await shot('studio-one-image')
 })
 await check('B08 14 张参考图上限拒绝保留原值；刷新只恢复合法资产 ID',async()=>{
  await page.getByLabel('上传参考图',{exact:true}).setInputFiles(Array.from({length:14},(_,i)=>({name:`extra${i}.png`,mimeType:'image/png',buffer:readFileSync('server/fixtures/mock.png')})));await page.getByText('参考图最多 14 张；未替换原有参考图',{exact:true}).waitFor();assert.equal(await page.getByRole('button',{name:/移除参考图/}).count(),1);await page.reload();await page.getByRole('button',{name:'移除参考图 1'}).waitFor()
 })
 await check('B09 9 图无参考图分 9 批，部分交付按实扣额，文案不重发',async()=>{
  await page.getByRole('button',{name:'移除参考图 1'}).click();await page.getByRole('button',{name:'配 9 张图',exact:true}).click();await page.getByLabel('分辨率',{exact:true}).selectOption('2K');h.setMode('partial',150);const before=h.calls.length,used=h.store.entitlement(h.users.professional).gates.image.used;await ready();await launch();await done();const image=jobs().at(-1);assert.equal(image.state,'partial');assert.equal(h.calls.slice(before).filter(x=>x.input.kind==='image').length,9);assert.equal(h.store.entitlement(h.users.professional).gates.image.used-used,image.success);assert.equal(h.store.entitlement(h.users.professional).gates.image.reserved,0);assert.match(await page.locator('.st-ready-msg').innerText(),/部分成功/);await shot('studio-partial-motion');h.setMode('success')
 })
 await check('B10 供应商失败不演示成功，失败额度释放',async()=>{h.setMode('failed',200);await page.getByRole('button',{name:'不配图',exact:true}).click();await ready();const used=h.store.entitlement(h.users.professional).gates.copy.used;await launch();await done();assert.match(await page.locator('.st-ready-msg').innerText(),/^失败/);assert.equal(h.store.entitlement(h.users.professional).gates.copy.used,used);await shot('studio-failed-motion');h.setMode('success')})
 await check('B11 unknown/timeout 恢复查询原任务，刷新/连击不重复供应商调用',async()=>{
  h.setMode('unknown');await launch();await done();const count=h.calls.length,n=jobs().length;assert.match(await page.locator('.st-ready-msg').innerText(),/未知/);await launch();await done();assert.equal(h.calls.length,count);assert.equal(jobs().length,n);await page.reload();await page.locator('.st-ready-msg').filter({hasText:/待确认任务/}).waitFor();await fill('补充需求','已修改，恢复仍应使用原任务');await launch();await done();assert.equal(h.calls.length,count);assert.equal(jobs().length,n);await shot('studio-unknown');h.setMode('success')
 })
 await context.close();await open('free')
 await check('B12 免费账户无图像权益、至少一平台、额度不足不提交',async()=>{
  await basic();await page.getByRole('button',{name:'配 1 张图',exact:true}).click();await ready();const n=jobs().length;await launch();assert.equal(jobs().length,n);await page.getByRole('button',{name:'不配图',exact:true}).click();await page.getByRole('button',{name:/^小红书 种草笔记/}).click();await ready();await launch();assert.equal(jobs().length,n);await page.getByRole('button',{name:/^小红书 种草笔记/}).click();await ready()
 })
 await check('B13 HTTP 401/402/429 明确失败，可显式重试、不遗留未知任务',async()=>{
  for(const status of [401,402,429]){await page.route('**/api/05f/jobs',route=>route.fulfill({status,contentType:'application/json',body:JSON.stringify({error:{code:'MOCK_HTTP',message:`Mock ${status}`}})}));await launch();await done();assert.match(await page.locator('.st-ready-msg').innerText(),/提交失败/);await page.unroute('**/api/05f/jobs')}
  await launch();await done();assert.match(await page.locator('.st-ready-msg').innerText(),/^成功/)
 })
 await check('B14 响应丢失后同一幂等请求恢复，无重复计量',async()=>{
  const n=jobs().length;let lost=false;await page.route('**/api/05f/jobs',async route=>{if(!lost){lost=true;await route.fetch();await route.abort('timedout')}else await route.continue()});await launch();await done();assert.match(await page.locator('.st-ready-msg').innerText(),/未知/);await page.unroute('**/api/05f/jobs');await launch();await done();assert.equal(jobs().length,n+1);assert.match(await page.locator('.st-ready-msg').innerText(),/^成功/)
 })
 await check('B15 存储拒写保留内存输入，生成失败前不发送',async()=>{
  await page.evaluate(()=>{window.__nativeSet=Storage.prototype.setItem;Storage.prototype.setItem=function(){throw new DOMException('test','QuotaExceededError')}});await fill('补充需求','拒写后仍在内存的完整草稿');const n=jobs().length;await launch();assert.equal(jobs().length,n);assert.equal(await page.getByLabel('补充需求',{exact:true}).inputValue(),'拒写后仍在内存的完整草稿');await page.evaluate(()=>{Storage.prototype.setItem=window.__nativeSet});await fill('补充需求','恢复后保存');await page.reload();await ready();assert.equal(await page.getByLabel('补充需求',{exact:true}).inputValue(),'恢复后保存')
 })
 await check('B16 四档服务策略、月年价格、灰度、仅本地选档及北京时间周期',async()=>{
  await page.goto(h.origin+'/#/fusion/plans');await page.getByText(/服务模式 · 测试free · 当前方案/).waitFor();const text=await page.locator('.w-table').innerText();for(const v of ['¥39','¥99','300 篇','1,000 篇','25 张','60 张','12 份','40 份','10 个','0 份'])assert.ok(text.includes(v),v);assert.equal(await page.locator('.w-slot-cta button:disabled').count(),2);assert.equal(await page.locator('.w-slot-cta button:enabled').count(),2);await page.getByRole('button',{name:'按年付',exact:true}).click();assert.match(await page.locator('.w-table').innerText(),/¥329/);assert.match(await page.locator('.w-table').innerText(),/¥899/);assert.match(await page.getByRole('region',{name:'当前账户用量'}).innerText(),/北京时间.*00:00:00/);await shot('plans-annual-free');assert.equal(h.store.user(h.users.free).tier,'free')
 })
 await check('B17 原五页与 V15、Motion Lab 服务模式加载刷新/历史导航',async()=>{
  for(const route of ['fusion','fusion/analytics','fusion/brand','fusion/library','fusion/account','fusion/studio','fusion/plans','fusion/motion']){await page.goto(h.origin+'/#/'+route);await page.locator('main').first().waitFor();await page.reload();await page.locator('main').first().waitFor()}
  await page.goto(h.origin+'/#/fusion/studio');await page.getByRole('link',{name:'P05 · 线框 会员方案'}).click();await page.goBack();await page.getByLabel('商品名称',{exact:true}).waitFor();await page.goForward();await page.locator('.w-table').waitFor()
 })

 await check('B19 账户 A→访客→B 隔离草稿与迟到生成结果，保留认证接口与焦点刷新',async()=>{
  await page.goto(h.origin+'/#/fusion/studio');await ready();h.setMode('success',1500);await fill('补充需求','账户 A 私密测试文案');await launch();await page.getByRole('link',{name:'我的账户',exact:true}).first().click();await retainedAuthFixture(page,'logout');await retainedAuthFixture(page,'login','merchant@local.test');await page.goto(h.origin+'/#/fusion/studio');await ready();await page.waitForTimeout(1700);assert.equal(await page.getByLabel('补充需求',{exact:true}).inputValue(),'');assert.equal(await page.getByRole('region',{name:'服务端交付结果'}).count(),0);assert.ok(!(await page.locator('body').innerText()).includes('账户 A 私密测试文案'));await shot('studio-account-b');h.setMode('success')
 })
 await check('B20 图片 9 张 + 13 参考图分批 2/2/2/2/1，实际交付 9',async()=>{
  await basic();await page.getByRole('button',{name:'配 9 张图',exact:true}).click();await page.getByLabel('上传参考图',{exact:true}).setInputFiles(Array.from({length:13},(_,i)=>({name:`ref${i}.png`,mimeType:'image/png',buffer:readFileSync('server/fixtures/mock.png')})));await page.getByRole('button',{name:'移除参考图 13',exact:true}).waitFor();await page.getByLabel('宽高比',{exact:true}).selectOption('auto');await ready();const before=h.calls.length;await launch();await done();assert.deepEqual(h.calls.slice(before).filter(x=>x.input.kind==='image').map(x=>x.count),[2,2,2,2,1]);assert.equal(jobs().at(-1).success,9);await shot('studio-nine-reference-images')
 })
 await check('B21 他人任务/资产不可读，资产跨账户引用提交被拒',async()=>{
  const own=(await (await context.request.get(h.origin+'/api/05f/session')).json()),other=jobs().find(j=>j.owner===h.users.professional);assert.equal((await context.request.get(h.origin+'/api/05f/jobs/'+other.id)).status(),404)
  const asset=h.store.get('SELECT id FROM assets WHERE owner=?',h.users.professional);assert.ok(asset);assert.equal((await context.request.get(h.origin+'/api/05f/assets/'+asset.id)).status(),404)
  const res=await context.request.post(h.origin+'/api/05f/jobs',{headers:{Origin:h.origin,'X-CSRF-Token':own.csrf,'X-05F-Owner':own.user.id,'Idempotency-Key':'foreign-ref-test'},data:{kind:'copy',prompt:'测试跨账户',count:1,platforms:['小红书'],versions:1,referenceIds:[asset.id]}});assert.ok([403,404].includes(res.status()))
 })
 await check('B22 预估迟到响应不得覆盖更新数量',async()=>{
  let release,seen,handled;const waiting=new Promise(r=>seen=r),gate=new Promise(r=>release=r),finished=new Promise(r=>handled=r);let first=true
  await page.route('**/api/05f/creation/estimate',async route=>{if(first){first=false;const response=await route.fetch();seen();await gate;try{await route.fulfill({response})}finally{handled()}}else await route.continue()})
  await page.getByRole('button',{name:'配 1 张图',exact:true}).click();await waiting;await page.getByRole('button',{name:'配 9 张图',exact:true}).click();await page.getByRole('region',{name:'额度预估'}).getByText(/图片：.*预计消耗 9/).waitFor();release();await finished;await page.unroute('**/api/05f/creation/estimate');await page.waitForTimeout(300);assert.match(await page.getByRole('region',{name:'额度预估'}).innerText(),/图片：.*预计消耗 9/)
 })
 await check('B23 会员读取失败清空当前额度、访客日/付费月重置与降级一致',async()=>{
  h.store.grant(h.users.merchant,'free');await page.reload();await ready();await page.goto(h.origin+'/#/fusion/plans');await page.getByText(/当前方案：注册免费/).waitFor();assert.match(await page.getByRole('region',{name:'当前账户用量'}).innerText(),/图片：9 \/ 0 \/ 0/)
  await page.route('**/api/05f/entitlements',r=>r.abort());await page.reload();await page.getByText(/Failed to fetch|fetch|网络|Load failed/).waitFor();assert.equal(await page.locator('.w-tier').count(),0);await page.unroute('**/api/05f/entitlements');await shot('plans-network-failure')
 })
 await context.close();await open('guest')
 await check('B24 访客日额度、减少动态及小视口完整操作',async()=>{
  await basic();await page.emulateMedia({reducedMotion:'reduce'});await page.getByRole('button',{name:'跟随系统设置',exact:true}).click().catch(()=>{});await page.setViewportSize({width:900,height:1000});await launch();await done();assert.match(await page.locator('.st-ready-msg').innerText(),/^成功/);await shot('studio-reduced-motion-small');await page.goto(h.origin+'/#/fusion/plans');await page.getByRole('region',{name:'当前账户用量'}).waitFor();assert.match(await page.locator('.w-table').innerText(),/2 篇 \/ 天/);await shot('plans-guest')
 })
 await check('B18 页面运行错误为零（预期 HTTP 故障单独记录）',async()=>{assert.deepEqual(errors,[])})
}finally{
 writeFileSync(join(dir,'safe-diagnostics.json'),JSON.stringify({version:1,checks:diagnosticResults},null,2))
 writeFileSync(join(dir,'e2e-results.json'),JSON.stringify({results,errors,network,providerCalls:h.calls,serverJobs:jobs().map(({id,gate,state,count,success,input})=>({id,gate,state,count,success,input:JSON.parse(input)}))},null,2))
 await browser.close();await h.close()
}

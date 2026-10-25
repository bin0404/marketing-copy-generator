// Author: 李斌. Browser regression for PR #17; real clipboard, disposable HTTP/SQLite and free Mock only.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { startHarness } from './stage-b-harness.ts'
const { chromium } = await import(process.env.PLAYWRIGHT_PACKAGE ? pathToFileURL(process.env.PLAYWRIGHT_PACKAGE).href : 'playwright')
const dir = resolve(process.env.EVIDENCE_DIR ?? 'evidence/pr17-results')
mkdirSync(dir, { recursive:true })
const h = await startHarness()
h.setMode('platform-results')
const browser = await chromium.launch({ headless:true, ...(process.env.CHROME_EXECUTABLE ? { executablePath:process.env.CHROME_EXECUTABLE } : {}) })
const results = [], errors = [], clipboard = [], network = []
let context, page
const check = async (name, fn) => {
  try { await fn(); results.push({ name, status:'PASS' }); console.log('PASS',name) }
  catch (e) { results.push({ name, status:'FAIL', error:e.message }); await page?.screenshot({ path:join(dir,'failure.png'), fullPage:true }); throw e }
}
async function open(tier, route) {
  context = await browser.newContext({ viewport:{ width:1600,height:1400 }, permissions:['clipboard-read','clipboard-write'] })
  const session = h.store.session(h.users[tier])
  await context.addCookies([{ name:'yb05f',value:session.token,domain:'127.0.0.1',path:'/api/05f',httpOnly:true,sameSite:'Strict' }])
  await context.route('https://**/*',r=>r.abort())
  page = await context.newPage()
  page.on('pageerror',e=>errors.push(e.message))
  page.on('request',r=>{ if(r.url().includes('/api/05f/jobs') && r.method()==='POST') network.push({ method:r.method(),path:new URL(r.url()).pathname,payload:r.postDataJSON() }) })
  await page.goto(h.origin+'/#/'+route)
}
const jobs = () => h.store.all('SELECT * FROM jobs ORDER BY created,rowid')
const ready = () => page.getByRole('region',{ name:'额度预估' }).getByText(/文案：剩余/).waitFor()
async function copyAndCheck(region, button, expected) {
  await page.evaluate(()=>navigator.clipboard.writeText('PR17_SENTINEL'))
  await region.getByRole('button',{ name:button,exact:true }).click()
  await page.waitForFunction(async expected=>(await navigator.clipboard.readText())===expected,expected)
  const actual = await page.evaluate(()=>navigator.clipboard.readText())
  assert.equal(actual,expected)
  clipboard.push({ selected:await page.getByLabel('查看交付平台与版本').inputValue(),button,expected,actual })
}
const platforms = ['小红书','抖音','微信朋友圈','微信公众号','淘宝','微博','B站','知乎']
const prompt = '完整需求第一行\n第二行  保留空格与标点。'
// The legacy rich contenteditable retains its existing HTML whitespace semantics.
// Only legacy input assertions normalize browser NBSP/collapsed spaces and a trailing block break;
// all delivered-result clipboard assertions above remain exact, byte-for-byte comparisons.
const legacyText = text => text.replace(/\u00a0/g,' ').replace(/ +/g,' ').replace(/\n+$/,'')
try {
  await open('professional','fusion/studio')
  await ready()
  await check('R01 通过实际控件生成八平台两版本及一张配图',async()=>{
    for(const [label,value] of [['商品名称','复制格式验收'],['主题','平台结果'],['补充需求',prompt],['新增商品事实','只使用输入事实']]) await page.getByLabel(label,{exact:true}).fill(value)
    await page.getByLabel('新增商品事实').press('Enter')
    for(const platform of platforms.slice(0,6)) await page.getByRole('button',{name:new RegExp('^'+platform+' ')}).click()
    await page.getByRole('button',{name:'增加版本',exact:true}).click()
    await page.getByText('完整创作字段与平台附加要求',{exact:true}).click()
    await page.getByLabel('其他平台（逗号分隔，最多共 8 个）').fill('B站,知乎')
    await page.getByRole('button',{name:'配 1 张图',exact:true}).click()
    await ready()
    await page.getByLabel('补充需求',{exact:true}).press('ControlOrMeta+Enter')
    await page.locator('.st-ready-msg').filter({hasText:/^成功/}).waitFor({timeout:30000})
    assert.equal(jobs().length,2)
    assert.equal(jobs()[0].success,16); assert.equal(jobs()[1].success,1)
    assert.deepEqual(JSON.parse(jobs()[0].input).platforms,platforms)
  })
  const result = page.getByRole('region',{name:'服务端交付结果'})
  // Each version carries unique title/body/tags, so stale selection cannot satisfy these assertions.
  for(const platform of platforms) for(const version of [0,1]) {
    await check('R02 '+platform+' 第'+(version+1)+'版展示与实际剪贴板',async()=>{
      await page.getByLabel('查看交付平台与版本').selectOption(platform+':'+version)
      const title=platform+' 标题 '+(version+1)
      const body=platform+' 正文 '+(version+1)+'\n保留行内换行  和空格\n\n'+prompt
      const tags='#'+platform+' #版本'+(version+1)
      const hidden=['B站','微博','知乎'].includes(platform)
      assert.equal(await result.locator('h4').count(),hidden?0:1)
      assert.equal(await result.getByLabel('交付正文',{exact:true}).textContent(),platform==='B站'?title+'\n\n'+body:body)
      assert.equal(await result.getByLabel('交付标签',{exact:true}).count(),platform==='B站'?0:1)
      if(platform!=='B站')assert.equal(await result.getByLabel('交付标签',{exact:true}).textContent(),tags)
      if(hidden) {
        assert.equal(await result.getByRole('button',{name:'复制标题',exact:true}).count(),0)
        if(platform!=='B站')assert.ok(!(await result.innerText()).includes(title))
      } else {
        assert.equal(await result.locator('h4').textContent(),title)
        await copyAndCheck(result,'复制标题',title)
      }
      assert.ok(await result.getByRole('button',{name:'复制正文',exact:true}).isVisible())
      await copyAndCheck(result,'复制正文',platform==='B站'?title+'\n\n'+body:body)
      const full=platform==='B站'?title+'\n\n'+body:hidden?body+'\n\n'+tags:title+'\n\n'+body+'\n\n'+tags
      await copyAndCheck(result,'复制当前文案',full)
      assert.ok(await result.getByAltText('已交付配图 1').isVisible())
      await page.waitForFunction(()=>[...document.querySelectorAll('img[alt^="已交付配图"]')].every(x=>x.complete&&x.naturalWidth>0))
      await result.screenshot({path:join(dir,'result-'+platform+'-'+(version+1)+'.png')})
    })
  }
  await check('R03 跨平台反复切换与刷新只读原结果，不新增任务或额度',async()=>{
    const before={jobs:jobs().length,calls:h.calls.length,usage:h.store.entitlement(h.users.professional)}
    for(const choice of ['B站:0','小红书:1','微博:0','知乎:1','小红书:0']){
      await page.getByLabel('查看交付平台与版本').selectOption(choice)
      const [platform,version]=choice.split(':')
      assert.ok((await result.getByLabel('交付正文',{exact:true}).textContent()).includes(platform+' 正文 '+(Number(version)+1)))
    }
    await page.reload(); await ready(); await page.getByLabel('查看交付平台与版本').selectOption('B站:1')
    await copyAndCheck(result,'复制当前文案','B站 标题 2\n\nB站 正文 2\n保留行内换行  和空格\n\n'+prompt)
    assert.equal(jobs().length,before.jobs);assert.equal(h.calls.length,before.calls)
    assert.deepEqual(h.store.entitlement(h.users.professional).gates,before.usage.gates)
  })
  await context.close()
  await open('merchant','fusion')
  await check('R04 旧工作台服务模式为空草稿，不以原型示例作为实际交付',async()=>{
    await page.getByRole('textbox',{name:'自然语言需求',exact:true}).waitFor()
    assert.equal(await page.getByRole('textbox',{name:'自然语言需求',exact:true}).innerText(),'')
    assert.equal(jobs().filter(x=>x.owner===h.users.merchant).length,0)
    await page.getByRole('button',{name:'编辑',exact:true}).click()
    const dialog=page.getByRole('dialog',{name:'编辑标题与正文'})
    assert.equal(await dialog.getByLabel('标题',{exact:true}).inputValue(),'')
    assert.equal(await dialog.getByLabel('正文',{exact:true}).inputValue(),'')
    await dialog.getByRole('button',{name:'取消',exact:true}).click()
  })
  await check('R04a 空值点击、清空后再点击、Tab 聚焦和真实多行粘贴刷新恢复',async()=>{
    const field=page.getByRole('textbox',{name:'自然语言需求',exact:true})
    assert.ok((await field.boundingBox()).width>0)
    await field.click();assert.ok(await field.evaluate(el=>el===document.activeElement))
    await page.keyboard.insertText('键盘输入')
    assert.equal(await field.innerText(),'键盘输入')
    await page.keyboard.press('ControlOrMeta+a');await page.keyboard.press('Backspace')
    assert.ok((await field.boundingBox()).width>0)
    await field.click();await page.keyboard.press('Shift+Tab');await page.keyboard.press('Tab')
    assert.ok(await field.evaluate(el=>el===document.activeElement))
    const paste='粘贴第一行  保留空格\n\n粘贴第三行\n末行-END'
    await page.evaluate(text=>navigator.clipboard.writeText(text),paste)
    await page.keyboard.press('ControlOrMeta+v')
    await page.waitForFunction(()=>document.querySelector('[aria-label="自然语言需求"]').innerText.includes('末行-END'))
    const inputEvidence=await field.evaluate(el=>({text:el.innerText,html:el.innerHTML}))
    writeFileSync(join(dir,'paste-dom-diagnostic.json'),JSON.stringify({clipboard:paste,...inputEvidence},null,2))
    assert.equal(legacyText(inputEvidence.text),legacyText(paste))
    await page.keyboard.press('ControlOrMeta+z')
    assert.ok(!(await field.innerText()).includes('末行-END'))
    await page.keyboard.press('ControlOrMeta+Shift+z')
    assert.equal(legacyText(await field.innerText()),legacyText(paste))
    const saved=await page.evaluate(owner=>JSON.parse(sessionStorage.getItem('yb05f-creation-v1:'+owner)).value.prompt,h.users.merchant)
    assert.equal(legacyText(saved),legacyText(paste))
    writeFileSync(join(dir,'legacy-paste.json'),JSON.stringify({clipboard:paste,...inputEvidence,saved},null,2))
    await page.reload();await field.waitFor()
    assert.equal(legacyText(await field.innerText()),legacyText(paste))
    assert.equal(await field.evaluate(el=>el.style.display),'')
    await page.screenshot({path:join(dir,'legacy-multiline-restored.png'),fullPage:true})
  })
  await check('R05 旧工作台真实 HTTP Mock 生成→编辑→保存→刷新，零图片调用',async()=>{
    const input='旧工作台本次真实输入\n第二行完整保留'
    await page.getByRole('textbox',{name:'自然语言需求',exact:true}).click()
    await page.keyboard.press('ControlOrMeta+a')
    await page.evaluate(text=>navigator.clipboard.writeText(text),input)
    await page.keyboard.press('ControlOrMeta+v')
    await page.waitForFunction(()=>document.querySelector('[aria-label="自然语言需求"]').innerText.includes('第二行完整保留'))
    const actualInput=await page.getByRole('textbox',{name:'自然语言需求',exact:true}).innerText()
    assert.equal(legacyText(actualInput),input)
    await page.locator('.c05f-gen').click()
    await page.getByRole('heading',{name:'小红书 标题 1',exact:true}).waitFor({timeout:30000})
    await page.getByRole('button',{name:'编辑',exact:true}).waitFor()
    // The existing generation animation continues after the HTTP delivery.
    await page.waitForFunction(()=>!document.querySelector('button[title="编辑标题与正文"]').disabled)
    const own=jobs().filter(x=>x.owner===h.users.merchant)
    assert.equal(own.length,1); assert.equal(own[0].state,'completed')
    assert.equal(JSON.parse(own[0].input).prompt,actualInput)
    assert.equal(own[0].success,own[0].count); assert.equal(own[0].gate,'copy')
    await page.getByRole('button',{name:'编辑',exact:true}).click()
    const dialog=page.getByRole('dialog',{name:'编辑标题与正文'})
    assert.equal(await dialog.getByLabel('标题',{exact:true}).inputValue(),'小红书 标题 1')
    assert.ok((await dialog.getByLabel('正文',{exact:true}).inputValue()).includes(input))
    await dialog.getByLabel('标题',{exact:true}).fill('人工编辑后的真实标题')
    await dialog.getByLabel('正文',{exact:true}).fill('人工编辑第一段\n人工编辑第二段')
    await dialog.getByRole('button',{name:'完成编辑',exact:true}).click()
    await dialog.waitFor({state:'hidden'})
    await page.getByRole('button',{name:'保存到作品库',exact:true}).click()
    await page.getByText(/已保存为新作品 v1/).waitFor()
    await page.reload()
    await page.getByRole('heading',{name:'人工编辑后的真实标题',exact:true}).waitFor()
    await page.getByRole('button',{name:'编辑',exact:true}).click()
    assert.equal(await dialog.getByLabel('标题',{exact:true}).inputValue(),'人工编辑后的真实标题')
    assert.equal(await dialog.getByLabel('正文',{exact:true}).inputValue(),'人工编辑第一段\n\n人工编辑第二段')
    await dialog.getByRole('button',{name:'取消',exact:true}).click()
    assert.equal(jobs().filter(x=>x.owner===h.users.merchant).length,1)
    assert.equal(h.store.entitlement(h.users.merchant).gates.image.used,0)
    await page.screenshot({path:join(dir,'legacy-workbench-saved.png'),fullPage:true})
  })
  await check('R07 旧工作台账户切换清空自然语言草稿，访客及另一账户不见旧内容',async()=>{
    const secret='旧工作台账户隔离测试-仅此用户'
    await page.getByRole('textbox',{name:'自然语言需求',exact:true}).fill(secret)
    await page.getByRole('link',{name:'我的账户',exact:true}).first().click()
    await page.getByRole('button',{name:'退出登录',exact:true}).click()
    await page.getByRole('button',{name:'确认退出',exact:true}).click()
    await page.getByRole('button',{name:'登录',exact:true}).first().waitFor()
    await page.goto(h.origin+'/#/fusion')
    const field=page.getByRole('textbox',{name:'自然语言需求',exact:true})
    await field.waitFor();assert.equal(await field.innerText(),'');assert.ok(!(await page.locator('body').innerText()).includes(secret))
    await page.getByRole('link',{name:'我的账户',exact:true}).first().click()
    await page.getByRole('button',{name:'登录',exact:true}).first().click()
    const dialog=page.getByRole('dialog')
    await dialog.getByLabel('手机号或邮箱',{exact:true}).fill('professional@local.test')
    await dialog.getByLabel('密码',{exact:true}).fill('mock-password-123')
    await dialog.getByRole('button',{name:'登录',exact:true}).click();await dialog.waitFor({state:'hidden'})
    await page.goto(h.origin+'/#/fusion');await field.waitFor();assert.equal(await field.innerText(),'')
    await field.click();await page.keyboard.insertText('新账户全新输入')
    await page.reload();await field.waitFor();assert.equal(await field.innerText(),'新账户全新输入')
    assert.ok(!(await page.locator('body').innerText()).includes(secret))
  })
  await check('R06 全部浏览器检查无页面运行错误',async()=>assert.deepEqual(errors,[]))
} finally {
  writeFileSync(join(dir,'results.json'),JSON.stringify({results,errors,clipboard,network,providerCalls:h.calls,serverJobs:jobs().map(({id,owner,gate,state,count,success,input,outputs})=>({id,owner,gate,state,count,success,input:JSON.parse(input),outputs:JSON.parse(outputs)}))},null,2))
  await browser.close();await h.close()
}

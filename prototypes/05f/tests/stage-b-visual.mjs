// Author: 李斌. Test-only snapshots; product source never receives fixed-time overrides.
import {mkdirSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const {chromium}=await import(process.env.PLAYWRIGHT_PACKAGE?pathToFileURL(process.env.PLAYWRIGHT_PACKAGE).href:'playwright')
const dir=resolve(process.env.EVIDENCE_DIR??'evidence/stage-b-visual');mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({headless:true,...(process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{})}),context=await browser.newContext({viewport:{width:1600,height:1400},deviceScaleFactor:1}),page=await context.newPage(),errors=[],requests=[],rows=[]
page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>{if(r.url().includes('/api/05f'))requests.push({url:r.url(),method:r.method()})})
try{
 await context.route('https://**/*',r=>r.abort()) // Same macOS fallback fonts on both snapshots.
 for(const [label,route] of [['P01','fusion'],['P02','fusion/analytics'],['P03','fusion/brand'],['P04','fusion/library'],['P05','fusion/account'],['studio','fusion/studio'],['plans','fusion/plans']]){
  for(const [side,port] of [['before',8800],['after',8801]]){
   await page.goto(`http://127.0.0.1:${port}/visual.html#/${route}`);await page.locator('main').first().waitFor();await page.evaluate(()=>document.fonts.ready);await page.waitForTimeout(1800)
   await page.screenshot({path:join(dir,`${label}-${side}.png`)});writeFileSync(join(dir,`${label}-${side}.txt`),await page.locator('body').innerText());rows.push({label,side,fonts:await page.evaluate(()=>[...document.fonts].map(f=>({family:f.family,status:f.status})))})
   await page.reload();await page.locator('main').first().waitFor()
  }
 }
 await page.goto('http://127.0.0.1:8801/#/fusion/studio');await page.locator('.c05f-studio').waitFor();await page.locator('.st-launch .c05f-gen').click();await page.locator('.st-ready-msg').filter({hasText:/已生成/}).waitFor();await page.screenshot({path:join(dir,'prototype-mock-done.png')});assert.match(await page.locator('body').innerText(),/原型 · 本地模拟/);assert.equal(requests.filter(x=>x.method==='POST').length,0)
 await page.getByRole('link',{name:'P05 · 线框 会员方案'}).click();await page.locator('.w-table').waitFor();await page.getByRole('button',{name:'按年付',exact:true}).click();assert.match(await page.locator('.w-table').innerText(),/¥329/);await page.goBack();await page.locator('.c05f-studio').waitFor();await page.goForward();await page.locator('.w-table').waitFor()
 assert.deepEqual(errors,[])
 console.log('PASS 7 routes prototype load/reload, history, local Mock no writes, 14 fixed snapshots; no page errors')
}finally{writeFileSync(join(dir,'visual-capture.json'),JSON.stringify({browser:browser.version(),viewport:{width:1600,height:1400},errors,requests,rows},null,2));await browser.close()}

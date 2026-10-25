// Author: 李斌. Compare the reviewed PR17 baseline and this repair under identical browser conditions.
// Build baseline prototype/service separately. Pass BASELINE_PROTOTYPE_DIR and BASELINE_SERVICE_DIR.
import assert from 'node:assert/strict'
import { mkdirSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { startHarness } from './stage-b-harness.ts'
const { chromium } = await import(process.env.PLAYWRIGHT_PACKAGE?pathToFileURL(process.env.PLAYWRIGHT_PACKAGE).href:'playwright')
assert.ok(process.env.BASELINE_PROTOTYPE_DIR && process.env.BASELINE_SERVICE_DIR)
const dir=resolve(process.env.EVIDENCE_DIR??'evidence/pr17-workbench-visual');mkdirSync(dir,{recursive:true})
const browser=await chromium.launch({headless:true,...(process.env.CHROME_EXECUTABLE?{executablePath:process.env.CHROME_EXECUTABLE}:{})})
const captures=[]
const prompt='回归第一行：已填写的原有输入。\n第二行  保留空格，末行-END'
try {
 for(const kind of ['prototype','nonempty','empty'])for(const side of (kind==='prototype'?['before','after','baseline-repeat']:['before','after'])){
  const root=kind==='prototype'?(side!=='after'?process.env.BASELINE_PROTOTYPE_DIR:resolve('.tmp-pr17-prototype')):(side!=='after'?process.env.BASELINE_SERVICE_DIR:resolve('dist'))
  const h=await startHarness(8798,root)
  const context=await browser.newContext({viewport:{width:1600,height:1400},deviceScaleFactor:1})
  try {
   const s=h.store.session(h.users.professional)
   await context.addCookies([{name:'yb05f',value:s.token,domain:'127.0.0.1',path:'/api/05f',httpOnly:true,sameSite:'Strict'}])
   await context.route('https://**/*',r=>r.abort())
   await context.addInitScript(({owner,prompt,kind})=>{
    const NativeDate=Date
    window.Date=class extends NativeDate { constructor(...args){super(...(args.length?args:['2026-10-25T04:00:00Z']))}static now(){return new NativeDate('2026-10-25T04:00:00Z').valueOf()} }
    localStorage.clear();sessionStorage.clear();localStorage.setItem('yunbi-v2-motion','off')
    if(kind==='nonempty')sessionStorage.setItem('yb05f-creation-v1:'+owner,JSON.stringify({version:1,owner,value:{prompt,references:[],imageCount:0,platforms:[],versions:1},numbers:{}}))
   },{owner:h.users.professional,prompt,kind})
   const page=await context.newPage(),errors=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.goto(h.origin+'/#/fusion')
   if(kind!=='prototype')await page.getByRole('textbox',{name:'自然语言需求',exact:true}).waitFor({state:'attached'})
   await page.addStyleTag({content:'*,*::before,*::after { animation:none!important;transition:none!important;caret-color:transparent!important; }'})
   await page.evaluate(()=>document.fonts.ready)
   if(kind!=='prototype')await page.getByRole('link',{name:'我的账户',exact:true}).filter({hasText:'测'}).waitFor()
   if(kind==='nonempty')assert.ok((await page.getByRole('textbox',{name:'自然语言需求',exact:true}).textContent()).includes('末行-END'))
   await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
   await page.screenshot({path:join(dir,kind+'-'+side+'.png'),fullPage:true})
   assert.deepEqual(errors,[])
   captures.push({kind,side,errors,field:kind==='prototype'?null:await page.getByRole('textbox',{name:'自然语言需求',exact:true}).evaluate(el=>({text:el.innerText,width:el.getBoundingClientRect().width,display:getComputedStyle(el).display,minWidth:getComputedStyle(el).minWidth}))})
  }finally{await context.close();await h.close()}
 }
}finally{writeFileSync(join(dir,'captures.json'),JSON.stringify(captures,null,2));await browser.close()}

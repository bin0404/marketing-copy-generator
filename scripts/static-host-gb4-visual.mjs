// Author: 李斌. Same dist and fallback fonts: preview versus policy fixture, seven routes.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {startStaticHost} from './static-host-gb4-fixture.mjs'
import {sha} from './static-demo-audit-lib.mjs'
const require=createRequire(join(process.cwd(),'package.json')),{chromium}=require('playwright'),sharp=require('sharp'),{preview}=await import(pathToFileURL(require.resolve('vite')).href)
const dist=resolve(process.env.STATIC_DIST),out=resolve(process.env.STATIC_SAFE_DIR),control=await preview({build:{outDir:dist},preview:{host:'127.0.0.1',port:0,strictPort:true}}),host=await startStaticHost(dist)
const origins=[`http://127.0.0.1:${control.httpServer.address().port}`,host.origin],browser=await chromium.launch({headless:true,args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']}),rows=[],errors=[],violations=[],blocked=[]
try {
 for(const [label,route]of [['P01','fusion'],['P02','fusion/analytics'],['P03','fusion/brand'],['P04','fusion/library'],['P05','fusion/account'],['studio','fusion/studio'],['plans','fusion/plans']]){
  const paths=[]
  for(const [side,origin]of origins.entries()){
   const c=await browser.newContext({viewport:{width:1600,height:1400},deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce'})
   await c.route('**/*',r=>{if(new URL(r.request().url()).origin===origin)return r.continue();blocked.push(new URL(r.request().url()).hostname);return r.abort()});await c.routeWebSocket('**/*',ws=>ws.close())
   await c.exposeBinding('recordPolicyViolation',(_,directive)=>violations.push(directive))
   await c.addInitScript(()=>{const RealDate=Date;globalThis.Date=class extends RealDate{constructor(...args){super(...(args.length?args:['2026-10-26T04:00:00Z']))}static now(){return new RealDate('2026-10-26T04:00:00Z').getTime()}};let seed=37;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);document.addEventListener('securitypolicyviolation',e=>window.recordPolicyViolation(e.effectiveDirective))})
   const p=await c.newPage();p.on('pageerror',()=>errors.push('pageerror'));await p.goto(origin+'/#/'+route);await p.locator('main').first().waitFor();await p.evaluate(()=>document.fonts.ready)
   // Test-only freeze via existing inline style mechanism. No CSP bypass or product CSS edit.
   await p.evaluate(()=>{for(const a of document.getAnimations())a.cancel();for(const e of document.querySelectorAll('*')){if(e.style){e.style.setProperty('animation','none','important');e.style.setProperty('transition','none','important');e.style.setProperty('caret-color','transparent','important')}}})
   await p.waitForTimeout(300);const path=join(out,`${label}-${side?'host':'preview'}.png`);await p.screenshot({path});paths.push(path);await c.close()
  }
  const [a,b]=await Promise.all(paths.map(p=>sharp(p).ensureAlpha().raw().toBuffer({resolveWithObject:true})));assert.deepEqual(a.info,b.info);let changed=0;for(let i=0;i<a.data.length;i+=4)if(!a.data.subarray(i,i+4).equals(b.data.subarray(i,i+4)))changed++
  rows.push({label,route,changedPixels:changed,previewSha256:sha(readFileSync(paths[0])),hostSha256:sha(readFileSync(paths[1]))});assert.equal(changed,0,label)
 }
 assert.deepEqual(errors,[]);assert.deepEqual(violations,[]);assert.deepEqual([...new Set(blocked)],['fonts.googleapis.com'])
}finally{await browser.close();await host.close();await new Promise(r=>control.httpServer.close(r));writeFileSync(join(out,'host-visual.json'),JSON.stringify({author:'李斌',complete:rows.length===7&&rows.every(x=>x.changedPixels===0)&&!errors.length&&!violations.length,rows,pageErrors:errors.length,cspViolations:violations,blockedHosts:[...new Set(blocked)],scope:'Same build, OS, fallback fonts, fixed clock/random and test-only animation freeze. No CSP bypass. Not online-font parity or animation-timing proof.'},null,2))}

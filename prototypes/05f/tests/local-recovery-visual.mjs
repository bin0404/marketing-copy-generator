// Author: 李斌. Immutable baseline vs current production pixels; test-only animation freeze.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync,readFileSync,symlinkSync,existsSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {createHash} from 'node:crypto'
import {preview} from 'vite'
import {chromium} from 'playwright'
import sharp from 'sharp'
import {safeEnvironment} from './ci-safety.mjs'
const base='1e17201d1cde9f10858616a381669479af0ce71c',root=process.cwd(),repo=resolve(root,'../..'),out=resolve(process.env.EVIDENCE_DIR??'evidence/local-recovery-visual'),stage=join(out,'private-baseline')
mkdirSync(stage,{recursive:true})
const archive=spawnSync('git',['archive',base,'prototypes/05f'],{cwd:repo,maxBuffer:32*1024*1024});assert.equal(archive.status,0,'Immutable baseline must be present (CI checkout fetch-depth: 0)')
const unpack=spawnSync('tar',['-x','-C',stage],{input:archive.stdout});assert.equal(unpack.status,0)
const baseline=join(stage,'prototypes/05f');if(!existsSync(join(baseline,'node_modules')))symlinkSync(join(root,'node_modules'),join(baseline,'node_modules'),'dir')
const build=spawnSync(process.execPath,[join(root,'node_modules/vite/bin/vite.js'),'build'],{cwd:baseline,env:safeEnvironment(),encoding:'utf8',maxBuffer:32*1024*1024});writeFileSync(join(out,'private-build.log'),build.stdout+build.stderr);assert.equal(build.status,0)
const servers=[];for(const dir of [join(baseline,'dist'),resolve(process.env.BUILD_ROOT,'final-prototype-dist')])servers.push(await preview({build:{outDir:dir},preview:{host:'127.0.0.1',port:0,strictPort:true}}))
const browser=await chromium.launch({headless:true,executablePath:process.env.CHROME_EXECUTABLE}),rows=[],errors=[]
try{
 for(const [label,route] of [['P01','fusion'],['P02','fusion/analytics'],['P03','fusion/brand'],['P04','fusion/library'],['P05','fusion/account'],['studio','fusion/studio'],['plans','fusion/plans']]){
  const paths=[]
  for(let side=0;side<2;side++){
   const origin=`http://127.0.0.1:${servers[side].httpServer.address().port}`,context=await browser.newContext({viewport:{width:1600,height:1400},deviceScaleFactor:1,serviceWorkers:'block'})
   await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort())
   await context.addInitScript(()=>{const RealDate=Date;globalThis.Date=class extends RealDate{constructor(...args){super(...(args.length?args:['2026-10-26T04:00:00Z']))}static now(){return new RealDate('2026-10-26T04:00:00Z').getTime()}};let seed=37;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)})
   const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));await page.goto(origin+'/#/'+route);await page.locator('main').first().waitFor();await page.evaluate(()=>document.fonts.ready)
   await page.addStyleTag({content:'*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }'});await page.waitForTimeout(300)
   const path=join(out,label+(side?'-after':'-before')+'.png');await page.screenshot({path});paths.push(path);await context.close()
  }
  const [a,b]=await Promise.all(paths.map(p=>sharp(p).ensureAlpha().raw().toBuffer({resolveWithObject:true})));assert.deepEqual(a.info,b.info);let changed=0, outsideApprovedText=0;for(let i=0;i<a.data.length;i+=4)if(!a.data.subarray(i,i+4).equals(b.data.subarray(i,i+4))){changed++;const pixel=i/4,x=pixel%a.info.width,y=Math.floor(pixel/a.info.width);if(label!=='P04'||x<950||x>1550||y<1200||y>1230)outsideApprovedText++}
  const row={route,label,changedPixels:changed,outsideApprovedText,beforeSha256:createHash('sha256').update(readFileSync(paths[0])).digest('hex'),afterSha256:createHash('sha256').update(readFileSync(paths[1])).digest('hex')};rows.push(row);console.log(label,changed);assert.equal(outsideApprovedText,0,label+' unexpected pixels outside approved P04 text');if(label==='P04')assert.ok(changed>0,'Expected approved P04 ZIP description change')
 }
 assert.deepEqual(errors,[])
}finally{await browser.close();for(const s of servers)await new Promise(r=>s.httpServer.close(r));writeFileSync(join(out,'summary.json'),JSON.stringify({author:'李斌',baseline:base,complete:rows.length===7&&rows.every(x=>x.outsideApprovedText===0)&&errors.length===0,rows,pageErrors:errors.length,scope:'Same OS/runtime/fonts; fixed clock and random; test-only CSS animation freeze. Static pixels only, not proof of animation timing or remote font availability.'},null,2))}

// Separate necessary logic edits from protected visual bytes; never call all source files unchanged.
const listed=spawnSync('git',['ls-tree','-r','--name-only',base],{cwd:repo,encoding:'utf8'});assert.equal(listed.status,0)
const sourcePaths=listed.stdout.trim().split('\n').filter(p=>/^(src\/|public\/|prototypes\/05f\/(src\/|public\/))/.test(p)||['index.html','prototypes/05f/index.html'].includes(p))
const allowed=['account05f.ts','accountStore05f.ts','brandStore05f.ts','salesStore05f.ts','LibraryParts05F.tsx','LibraryDrawer05F.tsx','Library05F.tsx','LibraryPage05F.tsx','Workbench05F.tsx','library05f.ts'].map(p=>'prototypes/05f/src/candidates/c05f/'+p)
const files=sourcePaths.map(path=>{const old=spawnSync('git',['show',base+':'+path],{cwd:repo,maxBuffer:16*1024*1024});assert.equal(old.status,0);const current=readFileSync(join(repo,path)),before=createHash('sha256').update(old.stdout).digest('hex'),after=createHash('sha256').update(current).digest('hex');const approvedRootCss = path==='src/index.css' && current.equals(Buffer.from(old.stdout.toString('utf8').replace("@import 'tailwindcss';\n","@import 'tailwindcss' source(none);\n@source './';\n@source '../index.html';\n@source '../tests';\n")));assert.ok(before===after||allowed.includes(path)||approvedRootCss,'Unauthorized visual/source change: '+path);return {path,before,after,unchanged:before===after}})
assert.equal(files.length,149);assert.deepEqual(files.filter(x=>!x.unchanged).map(x=>x.path).sort(),[...allowed,'src/index.css'].sort())
writeFileSync(join(out,'source-comparison.json'),JSON.stringify({author:'李斌',baseline:base,count:files.length,unchanged:files.filter(x=>x.unchanged).length,changedLogicOnly:allowed,newLogicOnly:['prototypes/05f/src/candidates/c05f/prototypeValidation05f.ts','prototypes/05f/src/shared/prototypeSnapshot05f.ts','prototypes/05f/src/candidates/c05f/export05f.ts'],files},null,2))

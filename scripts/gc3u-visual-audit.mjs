// Author: 李斌. Execute immutable historical scripts; observe only synthetic screenshots.
import {spawnSync} from 'node:child_process'
import {mkdirSync,readFileSync,writeFileSync,existsSync,symlinkSync,copyFileSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {createHash} from 'node:crypto'
import {createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
import {buildEnvironment} from './static-demo-audit-lib.mjs'
const root=process.cwd(),project=join(root,'prototypes/05f'),require=createRequire(join(project,'package.json')),sharp=require('sharp'),{chromium}=require('playwright')
const output=resolve(process.env.GC3U_OUT??'evidence/gc3u'),git=(args)=>{const p=spawnSync('git',args,{cwd:root,encoding:'utf8'});if(p.status!==0)throw Error('git operation failed');return p.stdout.trim()}
const baselines=[{name:'GB3R',sha:'d64f81d090fcc481b7146bc2c859dab52699880d',visual:'static-host-visual.mjs'},{name:'GC3R',sha:'2e1b3ac04a60210d4e6ac73cc1ca5eb0d6512833',visual:'static-host-gb4-visual.mjs'}]
mkdirSync(output,{recursive:true});const browser=await chromium.launch({headless:true});const browserVersion=browser.version();await browser.close()
const run=(program,args,opts)=>spawnSync(program,args,{...opts,encoding:'utf8',timeout:300000,maxBuffer:32*1024*1024})
const safeEnv=buildEnvironment(process.env),sha=b=>createHash('sha256').update(b).digest('hex'),font=(name)=>{const p=run('fc-match',['-f','%{family}\\n',name],{});return p.status===0?p.stdout.trim():'UNKNOWN'}
const meta={author:'李斌',node:process.versions.node,platform:process.platform,arch:process.arch,playwright:require('playwright/package.json').version,browserVersion,fonts:{sans:font('sans-serif'),arial:font('Arial'),inter:font('Inter')},viewport:'1600x1400 DPR1',clock:'2026-10-26T04:00:00Z',animation:'original freeze; reducedMotion reduce',fontPolicy:'external blocked, await document.fonts.ready',delayMs:300,syntheticOnly:true,scope:'fontconfig values are fallback matches; actual rendered glyph fonts may differ'}
writeFileSync(join(output,'environment.json'),JSON.stringify(meta,null,2))
async function fontProbe(base,worktree,dist){
 const fixture=join(worktree,'scripts',base.name==='GB3R'?'static-host-fixture.mjs':'static-host-gb4-fixture.mjs'),{startStaticHost}=await import(pathToFileURL(fixture).href),{preview}=await import(pathToFileURL(require.resolve('vite')).href)
 const control=await preview({configFile:false,root:join(worktree,'prototypes/05f'),build:{outDir:dist},preview:{host:'127.0.0.1',port:0,strictPort:true}}),host=await startStaticHost(dist),browser=await chromium.launch({headless:true,args:['--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']}),rows=[]
 try{for(const [side,origin] of [['preview',`http://127.0.0.1:${control.httpServer.address().port}`],['host',host.origin]])for(const [label,route] of [['P01','fusion'],['P04','fusion/library']]){
  const c=await browser.newContext({viewport:{width:1600,height:1400},deviceScaleFactor:1,serviceWorkers:'block',reducedMotion:'reduce'});await c.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());await c.routeWebSocket('**/*',ws=>ws.close());await c.addInitScript(()=>{const R=Date;globalThis.Date=class extends R{constructor(...args){super(...(args.length?args:['2026-10-26T04:00:00Z']))}static now(){return new R('2026-10-26T04:00:00Z').getTime()}};let seed=37;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)})
  const page=await c.newPage();await page.goto(origin+'/#/'+route);await page.locator('main').first().waitFor();await page.evaluate(()=>document.fonts.ready);const before=await page.evaluate(()=>({fontStatus:document.fonts.status,fontFaceCount:document.fonts.size,bodyFamily:getComputedStyle(document.body).fontFamily,mainFamily:getComputedStyle(document.querySelector('main')).fontFamily,animations:document.getAnimations().length}))
  await page.evaluate(()=>{for(const a of document.getAnimations())a.cancel();for(const e of document.querySelectorAll('*'))if(e.style){e.style.setProperty('animation','none','important');e.style.setProperty('transition','none','important');e.style.setProperty('caret-color','transparent','important')}});await page.waitForTimeout(300);const after=await page.evaluate(()=>({animations:document.getAnimations().length}));let renderedFonts=[]
  try{const cdp=await c.newCDPSession(page);await cdp.send('DOM.enable');await cdp.send('CSS.enable');const doc=await cdp.send('DOM.getDocument');const node=await cdp.send('DOM.querySelector',{nodeId:doc.root.nodeId,selector:'h1'});if(node.nodeId){const fonts=await cdp.send('CSS.getPlatformFontsForNode',{nodeId:node.nodeId});renderedFonts=fonts.fonts.map(f=>({familyName:f.familyName,isCustomFont:f.isCustomFont,glyphCount:f.glyphCount}))}await cdp.detach()}catch{}
  rows.push({side,label,before,after,renderedFonts});await c.close()
 }}finally{await browser.close();await host.close();await new Promise(r=>control.httpServer.close(r))}return rows
}
const results=[]
try{
 for(const base of baselines){
  const worktree=join(output,'worktrees',base.name),sub=join(worktree,'prototypes/05f');mkdirSync(join(output,'worktrees'),{recursive:true});git(['worktree','add','--detach',worktree,base.sha]);symlinkSync(join(project,'node_modules'),join(sub,'node_modules'),'dir')
  const check=git(['-C',worktree,'rev-parse','HEAD']);if(check!==base.sha)throw Error('BASELINE_SHA_CHANGED')
  const build=run(process.execPath,[join(worktree,'scripts/static-demo-readiness.mjs')],{cwd:worktree,env:safeEnv});writeFileSync(join(output,base.name+'-build.private.log'),(build.stdout??'')+(build.stderr??''))
  if(build.status!==0){results.push({baseline:base.name,sha:base.sha,buildExit:build.status,outcome:'BUILD_FAILED'});continue}
  const dist=join(sub,'evidence/static-readiness/private-dist'),source=join(worktree,'scripts',base.visual),sourceSha=sha(readFileSync(source))
  try{const info=await fontProbe(base,worktree,dist);writeFileSync(join(output,base.name+'-font-probe.json'),JSON.stringify(info,null,2))}catch(error){writeFileSync(join(output,base.name+'-font-probe.private.log'),String(error?.stack??error));writeFileSync(join(output,base.name+'-font-probe.json'),JSON.stringify({status:'UNKNOWN',errorType:error?.name??'Error'},null,2))}
  if(process.env.GC3U_PROBE_ONLY==='1')continue
  for(let i=1;i<=3;i++){
   const dir=join(output,`${base.name}-${i}`);mkdirSync(dir,{recursive:true})
   const p=run(process.execPath,['--import',join(sub,'tests/ci-network-guard.mjs'),source],{cwd:sub,env:{...safeEnv,STATIC_DIST:dist,STATIC_SAFE_DIR:dir,STATIC_HOST_POLICY:'true'}})
   writeFileSync(join(output,`${base.name}-${i}.private.log`),(p.stdout??'')+(p.stderr??''));const summaryPath=join(dir,'host-visual.json'),original=existsSync(summaryPath)?JSON.parse(readFileSync(summaryPath,'utf8')):null,rows=[]
   for(const row of original?.rows??[]){const x=join(dir,`${row.label}-preview.png`),y=join(dir,`${row.label}-host.png`);if(!existsSync(x)||!existsSync(y))continue
    const [a,b]=await Promise.all([sharp(x).ensureAlpha().raw().toBuffer({resolveWithObject:true}),sharp(y).ensureAlpha().raw().toBuffer({resolveWithObject:true})]);let changed=0,max=0,x0=1e9,y0=1e9,x1=-1,y1=-1
    if(a.info.width!==b.info.width||a.info.height!==b.info.height)throw Error('IMAGE_DIMENSIONS_MISMATCH')
    for(let n=0;n<a.data.length;n+=4){let delta=0;for(let c=0;c<4;c++)delta=Math.max(delta,Math.abs(a.data[n+c]-b.data[n+c]));if(delta){changed++;max=Math.max(max,delta);let pixel=n/4,x=pixel%a.info.width,y=Math.floor(pixel/a.info.width);x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}}
    rows.push({label:row.label,route:row.route,originalCount:row.changedPixels,recount:changed,maxChannelDifference:max,bbox:changed?[x0,y0,x1,y1]:null,previewSha256:sha(readFileSync(x)),hostSha256:sha(readFileSync(y))})
   }
   const item={baseline:base.name,sha:base.sha,iteration:i,sourceSha256:sourceSha,exitCode:p.status,signal:p.signal??null,outcome:p.status===0?'PASS':'FAIL',rows,pageErrors:original?.pageErrors??null,cspViolations:original?.cspViolations??null,blockedHosts:original?.blockedHosts??null,originalSummaryComplete:original?.complete??false}
   writeFileSync(join(dir,'diagnostic.json'),JSON.stringify(item,null,2));results.push(item);console.log(JSON.stringify({baseline:base.name,iteration:i,outcome:item.outcome,exitCode:item.exitCode,failedPage:rows.find(x=>x.recount>0)?.label??null}))
  }
 }
}finally{writeFileSync(join(output,'results.json'),JSON.stringify({schema:1,author:'李斌',environment:meta,results},null,2))}
if(process.env.GC3U_PROBE_ONLY!=='1'&&(results.length!==6||results.some(r=>r.outcome!=='PASS')))process.exitCode=1

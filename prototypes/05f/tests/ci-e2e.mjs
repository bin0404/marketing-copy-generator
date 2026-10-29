// Author: 李斌. Serial full existing browser acceptance; local synthetic data only.
import {mkdirSync,readFileSync,writeFileSync,copyFileSync,cpSync,readdirSync,existsSync} from 'node:fs'
import {resolve,join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {safeEnvironment,suites,summary} from './ci-safety.mjs'
const root=fileURLToPath(new URL('..',import.meta.url)),out=resolve(process.env.EVIDENCE_DIR??'evidence/ci-e2e'),buildRoot=join(out,'builds'),raw=join(out,'private-raw'),safe=join(out,'safe-artifact')
assert.equal(process.versions.node,'24.22.0','Use the pinned CI/local runtime')
mkdirSync(raw,{recursive:true});mkdirSync(safe,{recursive:true})
const started=Date.now(),env=safeEnvironment(),guard=fileURLToPath(new URL('./ci-network-guard.mjs',import.meta.url)),results=[];let exposure=null,recovery=null,visualComparison=null
const run=(label,args,extra={})=>{const r=spawnSync(process.execPath,args,{cwd:root,env:{...env,...extra},encoding:'utf8',timeout:12*60*1000,maxBuffer:32*1024*1024});writeFileSync(join(raw,label+'.log'),(r.stdout??'')+(r.stderr??''));assert.equal(r.status,0,`${label} failed; raw diagnostic remains private (${r.error?.code??r.signal??r.status})`)}
try{
 // Invoke the installed Vite binary directly: no package manager network in test subprocesses.
 const vite=resolve(root,'node_modules/vite/bin/vite.js')
 for(const mode of ['prototype','service']){run('build-'+mode,[vite,'build'],{NODE_OPTIONS:`--import=${guard}`,...(mode==='service'?{VITE_05F_SERVER:'true'}:{})});cpSync(join(root,'dist'),join(buildRoot,'final-'+mode+'-dist'),{recursive:true})}
 for(const [name,file,count] of suites){
  const dir=join(raw,name);run(name,['--import',guard,'--experimental-strip-types',`tests/${name}.mjs`],{EVIDENCE_DIR:dir,BUILD_ROOT:buildRoot,PLAYWRIGHT_PACKAGE:resolve(root,'node_modules/playwright/index.mjs')})
  results.push(summary(name,JSON.parse(readFileSync(join(dir,file),'utf8')),count));console.log(`PASS ${name}: ${count}`)
 }
 assert.equal(results.reduce((n,x)=>n+x.passed,0),97)
 const exposureDir=join(raw,'demo-exposure');run('demo-exposure',['--import',guard,'--experimental-strip-types','tests/demo-exposure-e2e.mjs'],{EVIDENCE_DIR:exposureDir,BUILD_ROOT:buildRoot})
 exposure=JSON.parse(readFileSync(join(exposureDir,'summary.json'),'utf8'));assert.equal(exposure.complete,true);assert.equal(exposure.results.length,8);assert.ok(exposure.results.every(x=>x.status==='PASS'));assert.equal(exposure.pageErrors,0)
 writeFileSync(join(safe,'demo-exposure-summary.json'),JSON.stringify(exposure,null,2))
 for(const name of ['local-recovery-e2e','local-recovery-visual']){const dir=join(raw,name);run(name,['--import',guard,'--experimental-strip-types',`tests/${name}.mjs`],{EVIDENCE_DIR:dir,BUILD_ROOT:buildRoot});const data=JSON.parse(readFileSync(join(dir,'summary.json'),'utf8'));assert.equal(data.complete,true);if(name==='local-recovery-e2e')recovery=data;else { visualComparison=data;copyFileSync(join(dir,'source-comparison.json'),join(safe,'source-comparison.json')) }writeFileSync(join(safe,name+'-summary.json'),JSON.stringify(data,null,2))}
}finally{
 // Upload only counters and synthetic PNG screenshots, never raw result JSON, databases or browser storage.
 const stageBDiagnostic=join(raw,'stage-b-e2e','safe-diagnostics.json');if(existsSync(stageBDiagnostic))copyFileSync(stageBDiagnostic,join(safe,'stage-b-diagnostics.json'))
 const recoveryDiagnostic=join(raw,'local-recovery-e2e','diagnostics.json');if(existsSync(recoveryDiagnostic))copyFileSync(recoveryDiagnostic,join(safe,'local-recovery-diagnostics.json'))
 for(const [name] of [...suites,['demo-exposure'],['local-recovery-e2e'],['local-recovery-visual']]){const dir=join(raw,name);if(!existsSync(dir))continue;const target=join(safe,name);mkdirSync(target,{recursive:true});for(const file of readdirSync(dir)){if(!/^[a-zA-Z0-9_-]+\.png$/.test(file))continue;const bytes=readFileSync(join(dir,file));if(bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))&&bytes.length<=10*1024*1024)copyFileSync(join(dir,file),join(target,file))}}
 writeFileSync(join(safe,'summary.json'),JSON.stringify({author:'李斌',node:process.versions.node,playwright:JSON.parse(readFileSync(resolve(root,'node_modules/playwright/package.json'),'utf8')).version,elapsedSeconds:Math.round((Date.now()-started)/1000),complete:results.length===suites.length&&exposure?.complete===true&&recovery?.complete===true&&visualComparison?.complete===true,results,exposureChecks:exposure?.results.length??0,recoveryChecks:recovery?.results.length??0,visualComparisons:visualComparison?.rows.length??0,paidCalls:false,scope:'Synthetic fixture; no raw cookies/tokens/session DB/request payloads uploaded. Screenshots contain fictional test UI only.'},null,2))
}

// Repository-relative hashes only; no source bodies, private paths or storage exported.
const repo=resolve(root,'../..'),visual=[]
function walk(dir){if(!existsSync(join(repo,dir)))return;for(const e of readdirSync(join(repo,dir),{withFileTypes:true})){const p=dir+'/'+e.name;if(e.isDirectory())walk(p);else if(e.isFile())visual.push(p)}}
for(const dir of ['src','public','prototypes/05f/src','prototypes/05f/public'])walk(dir)
visual.push('index.html','prototypes/05f/index.html')
const visualFiles=visual.sort().map(path=>{const b=readFileSync(join(repo,path));return {path,bytes:b.length,sha256:createHash('sha256').update(b).digest('hex')}})
const git=spawnSync('git',['rev-parse','HEAD'],{cwd:repo,encoding:'utf8'});assert.equal(git.status,0)
writeFileSync(join(safe,'visual-source-sha256.json'),JSON.stringify({author:'李斌',sourceSha:git.stdout.trim(),scope:'Current checked-out visual source bytes; not a pixel or animation assertion.',count:visualFiles.length,files:visualFiles},null,2))

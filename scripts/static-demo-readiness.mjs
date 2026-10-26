// Author: 李斌. Controller: fresh build/browser processes receive a credential-free allowlist.
import {mkdirSync,readFileSync,readdirSync,writeFileSync,existsSync} from 'node:fs'
import {resolve,join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync,execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
import {buildEnvironment,checkCredentialIsolation,inventory,sha} from './static-demo-audit-lib.mjs'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),project=join(root,'prototypes/05f'),out=resolve(process.env.EVIDENCE_DIR??join(project,'evidence/static-readiness')),dist=join(out,'private-dist'),safe=join(out,'safe-artifact')
assert.equal(process.versions.node,'24.22.0')
// Never read secrets, and do not let Vite load ignored .env files from either root.
for(const dir of [root,project])assert.ok(!readdirSync(dir).some(n=>/^\.env(?:\.|$)/.test(n)),'ENV_FILE_PRESENT_STOP')
assert.ok(!existsSync(join(project,'.data')),'SERVICE_DATA_PRESENT_STOP')
mkdirSync(safe,{recursive:true});const env=buildEnvironment(process.env),guard=join(project,'tests/ci-network-guard.mjs')
const isolation=checkCredentialIsolation(env)
const run=(name,args,cwd=project,extra={})=>{const p=spawnSync(process.execPath,args,{cwd,env:{...env,...extra},encoding:'utf8',timeout:300000,maxBuffer:16*1024*1024});writeFileSync(join(out,name+'.private.log'),(p.stdout??'')+(p.stderr??''));assert.equal(p.status,0,`${name} failed; inspect private local log, not uploaded`)}
run('build',['--import',guard,join(project,'node_modules/vite/bin/vite.js'),'build','--mode','production','--outDir',dist])
const rows=inventory(dist);assert.ok(rows.length>=3);assert.deepEqual(rows.flatMap(r=>r.findings.map(f=>({path:r.path,kind:f}))),[],'STATIC_LEAK_OR_UNEXPECTED_FILE')
assert.deepEqual([...new Set(rows.flatMap(r=>r.hosts))].sort(),['fonts.googleapis.com','mock.invalid','react.dev','www.w3.org'],'UNREVIEWED_BUNDLE_DOMAIN')
const html=readFileSync(join(dist,'index.html'),'utf8');assert.ok(!/googletagmanager|google-analytics|@vite\/client|\.figma\/make\/kit/.test(html));assert.ok(!existsSync(join(project,'.data')))
const config=JSON.parse(readFileSync(join(project,'.figma/make/site.json'),'utf8'));assert.ok(!config.analytics?.googleAnalyticsId)
const commit=execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),tree=execFileSync('git',['rev-parse','HEAD^{tree}'],{cwd:root,encoding:'utf8'}).trim()
writeFileSync(join(safe,'build-inventory.json'),JSON.stringify({author:'李斌',commit,tree,node:process.versions.node,mode:'production static / VITE_05F_SERVER=false',credentialsForwarded:isolation.credentialsForwarded,credentialIsolationChecked:isolation.credentialIsolationChecked,credentialIsolationScope:isolation.scope,envFilesPresent:false,databaseStarted:false,productionSourceMaps:false,analyticsConfigured:false,files:rows,manifestSha256:sha(JSON.stringify(rows)),scope:'File allowlist + multiple credential/content signatures + environment/config review + browser network tests. No scanner guarantees absence of all possible secrets.'},null,2))
run('browser',['--import',guard,join(root,'scripts/static-demo-browser.mjs')],project,{STATIC_DIST:dist,STATIC_SAFE_DIR:safe})
assert.ok(!existsSync(join(project,'.data')))
const summary=JSON.parse(readFileSync(join(safe,'summary.json'),'utf8'));assert.ok(summary.complete)
console.log(JSON.stringify({author:'李斌',complete:true,commit,tree,files:rows.length,browserChecks:summary.results.length,externalAllowed:0,paidCalls:false,scope:'Local-only static build. No production deployment or mainland reachability claim.'},null,2))

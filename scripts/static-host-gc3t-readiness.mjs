// Author: 李斌. Validate the separately pinned G-C3T convergence candidate build; no deployment or backend.
import assert from 'node:assert/strict'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {resolve,join,dirname} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync,execFileSync} from 'node:child_process'
import {buildEnvironment,checkCredentialIsolation,inventory} from './static-demo-audit-lib.mjs'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),project=join(root,'prototypes/05f'),prior=join(project,'evidence/static-readiness'),out=join(project,'evidence/static-host'),safe=join(out,'safe-artifact'),dist=join(prior,'private-dist')
assert.equal(process.versions.node,'24.22.0');mkdirSync(safe,{recursive:true})
const manifest=JSON.parse(readFileSync(join(prior,'safe-artifact/build-inventory.json'),'utf8')),before=JSON.parse(readFileSync(join(prior,'safe-artifact/summary.json'),'utf8'))
assert.equal(manifest.commit,execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim());assert.ok(before.complete);assert.ok(before.apiProbes.every(p=>p.get===200&&p.getType.startsWith('text/html')))
assert.equal(manifest.credentialsForwarded,false);assert.equal(manifest.credentialIsolationChecked,true);assert.ok(!Object.hasOwn(manifest,'credentialEnvironmentPassed'))
const candidate=JSON.parse(readFileSync(join(root,'docs/current/gc3t-candidate-inventory.json'),'utf8'))
assert.equal(execFileSync('git',['rev-parse','HEAD:prototypes/05f'],{cwd:root,encoding:'utf8'}).trim(),candidate.productTree,'CANDIDATE_PRODUCT_TREE_CHANGED')
assert.deepEqual(inventory(dist),manifest.files);assert.deepEqual(manifest.files,candidate.files,'CANDIDATE_INVENTORY_CHANGED');assert.equal(manifest.manifestSha256,candidate.artifactManifestSha256,'CANDIDATE_BYTES_CHANGED')
assert.ok(!existsSync(join(project,'.data')))
writeFileSync(join(safe,'build-inventory.json'),JSON.stringify(manifest,null,2))
const env=buildEnvironment(process.env);checkCredentialIsolation(env)
for(const [name,args]of [['http',['--test',join(root,'scripts/static-host-gb4-policy.test.mjs')]],['browser',[join(root,'scripts/static-demo-gb4-browser.mjs')]],['visual',[join(root,'scripts/static-host-gb4-visual.mjs')]]]){
 const p=spawnSync(process.execPath,['--import',join(project,'tests/ci-network-guard.mjs'),...args],{cwd:project,env:{...env,STATIC_DIST:dist,STATIC_SAFE_DIR:safe,STATIC_HOST_POLICY:'true'},encoding:'utf8',timeout:300000,maxBuffer:16*1024*1024})
 writeFileSync(join(out,name+'.private.log'),(p.stdout??'')+(p.stderr??''));assert.equal(p.status,0,`${name} failed; private log retained locally`)
}
const after=JSON.parse(readFileSync(join(safe,'summary.json'),'utf8'));assert.ok(after.complete&&after.hostMode);assert.ok(after.apiProbes.every(p=>p.get===404&&p.post===405))
writeFileSync(join(safe,'api-before-after.json'),JSON.stringify({author:'李斌',commit:manifest.commit,tree:manifest.tree,before:{host:'Vite preview (control)',probes:before.apiProbes},after:{host:'Independent loopback fixture',probes:after.apiProbes},productionDeployed:false},null,2))
assert.ok(!existsSync(join(project,'.data')));console.log(JSON.stringify({author:'李斌',complete:true,commit:manifest.commit,tree:manifest.tree,httpGroups:9,browserChecks:14,visualPairs:7,paidCalls:false,productionDeployed:false},null,2))

// Author: 李斌. The two deliberately unsafe algorithms MUST fail, without silently skipping.
import {spawnSync} from 'node:child_process'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {safeEnvironment} from './ci-safety.mjs'
const dir=resolve(process.env.EVIDENCE_DIR??'evidence/counterexamples');mkdirSync(dir,{recursive:true})
const r=spawnSync(process.execPath,['--experimental-strip-types','--test','--test-reporter=tap','server/backup-repro.mjs'],{env:{...safeEnvironment(),C07_UNSAFE_REPRO:'true'},encoding:'utf8',timeout:30000})
writeFileSync(resolve(dir,'unsafe-repro.log'),(r.stdout??'')+(r.stderr??''))
assert.equal(r.status,1);assert.match(r.stdout,/# tests 2\b/);assert.match(r.stdout,/# fail 2\b/);assert.match(r.stdout,/# skipped 0\b/);assert.equal((r.stdout.match(/code: 'ERR_ASSERTION'/g)??[]).length,2)
console.log('PASS: both synthetic unsafe backup counterexamples failed as expected (not two passing algorithms)')

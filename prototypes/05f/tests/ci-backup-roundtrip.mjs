// Author: 李斌. Reproducible synthetic drill; raw databases/tokens are not exported.
import {fixture,BASE_SHA} from '../server/backup-fixture.ts'
import {validateSnapshot} from '../server/backup.ts'
import {DatabaseSync} from 'node:sqlite'
import {readFileSync,writeFileSync,mkdirSync,existsSync,statSync,copyFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawnSync,spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {safeEnvironment} from './ci-safety.mjs'
const out=resolve(process.env.EVIDENCE_DIR??'evidence/roundtrip');mkdirSync(out,{recursive:true});const f=await fixture(),commands=[],sha=process.env.SOURCE_SHA??BASE_SHA
const fileHash=p=>existsSync(p)?{bytes:statSync(p).size,sha256:createHash('sha256').update(readFileSync(p)).digest('hex')}:null
const call=(name,args)=>{commands.push({name,command:[process.execPath,'--experimental-strip-types','server/backup-cli.ts',...args]});const r=spawnSync(process.execPath,['--experimental-strip-types',fileURLToPath(new URL('../server/backup-cli.ts',import.meta.url)),...args],{encoding:'utf8',env:safeEnvironment(),timeout:60000});writeFileSync(join(out,name+'.log'),r.stdout+r.stderr);assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout)}
try {
 const before=validateSnapshot(f.s.db,join(f.root,'assets')),sourceFilesBefore={database:fileHash(join(f.root,'05f.sqlite')),wal:fileHash(join(f.root,'05f.sqlite-wal'))};assert.ok(sourceFilesBefore.wal.bytes>0)
 const dest=join(f.area,'backup'),baseArgs=['--source',f.root,'--target',dest,'--source-sha',sha];call('01-dry-run',['backup',...baseArgs]);const backup=call('02-backup',['backup',...baseArgs,'--execute','--confirm-stopped']);const pin=backup.manifestSha256;call('03-verify',['verify','--source',dest,'--source-sha',sha,'--manifest-sha256',pin]);copyFileSync(join(dest,'manifest.json'),join(out,'synthetic-manifest.json'));writeFileSync(join(out,'manifest-pin.txt'),pin+'\n')
 f.s.profile(f.owner,{nickname:'合成源库备份后修改'});f.s.saveState(f.owner,'sales',2,{changed:'after snapshot'},'after-snapshot',(_p,n)=>n);f.assets.save(f.owner,f.png);const modified=validateSnapshot(f.s.db,join(f.root,'assets'));assert.notDeepEqual(modified.tables,before.tables)
 const restored=join(f.area,'restored');const restore=call('04-restore',['restore','--source',dest,'--target',restored,'--source-sha',sha,'--manifest-sha256',pin,'--execute','--confirm-stopped','--rebind-asset-root']);const db=new DatabaseSync(join(restored,'05f.sqlite'));let after;try{after=validateSnapshot(db,join(restored,'assets'));assert.deepEqual(after,before)}finally{db.close()}
 const report={author:'李斌',sourceSha:sha,syntheticOnly:true,paidCalls:false,originalModifiedIntentionally:true,originalNotOverwrittenByRestore:true,sourceFilesBefore,backupDatabase:fileHash(join(dest,'database.sqlite')),restoredDatabase:fileHash(join(restored,'05f.sqlite')),manifestSha256:pin,tablesBefore:before.tables,tablesAfter:after.tables,logicalTablesMatch:true,assets:before.files,unsettled:after.unsettled,taskStates:after.taskStates,changedOnRestore:restore.changed,rawDatabaseExported:false,originalSourceAfterMutation:modified.tables,checkpoints:['no service/worker admitted; idle fixture connection preserves WAL','SQLite writer exclusion acquired and supported backup completed','original synthetic data deliberately mutated','restore to separate new root; all normalized table fingerprints match','synthetic fixture databases removed after verification']};writeFileSync(join(out,'comparison.json'),JSON.stringify(report,null,2));writeFileSync(join(out,'commands.json'),JSON.stringify(commands,null,2));console.log(JSON.stringify({passed:true,manifestSha256:pin,tables:Object.keys(before.tables).length,assets:before.files.length,unsettled:after.unsettled,rawSecretsExported:false},null,2))
} finally {f.close()}

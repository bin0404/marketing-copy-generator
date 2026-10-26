// Author: 李斌. Trusted OFFLINE tooling. No archive extraction, no overwrite, no cloud transport.
import { DatabaseSync, backup } from 'node:sqlite'
import { createHash,randomUUID } from 'node:crypto'
import { constants,existsSync,lstatSync,mkdirSync,openSync,readSync,writeSync,closeSync,fsyncSync,readFileSync,writeFileSync,renameSync,rmSync,readdirSync,chmodSync } from 'node:fs'
import { join,dirname,relative,sep } from 'node:path'
import { Store } from './database.ts'
import { canonical,hash } from './policy.ts'
import { inspectImage } from './assets.ts'
import { check,safePath,rootLease } from './offline.ts'
const FORMAT='05f-offline-v1', MAX_FILE=512*1024*1024, MAX_TOTAL=6*1024*1024*1024, MAX_FILES=50000
export type Entry={path:string;size:number;sha256:string}
export type Manifest={format:string;schemaVersion:string;schemaHash:string;sourceSha:string;created:string;sourceRoot:string;assetRoot:string;files:Entry[];tables:Record<string,{rows:number;sha256:string}>;unsettled:{count:number;reservedMicros:string};taskStates:Record<string,number>}
export type Options={execute?:boolean;confirmStopped?:boolean;maxBytes?:number}
function syncDir(path:string){const fd=openSync(path,'r');try{fsyncSync(fd)}finally{closeSync(fd)}}
function strictFile(path:string,max=MAX_FILE){safePath(path);const st=lstatSync(path);check(st.isFile()&&st.nlink===1&&st.size<=max,'FILE_TYPE_SIZE_OR_LINK');return st}
function digest(path:string){const fd=openSync(path,constants.O_RDONLY|constants.O_NOFOLLOW),h=createHash('sha256'),buf=Buffer.alloc(1024*1024);try{for(;;){const n=readSync(fd,buf);if(!n)break;h.update(buf.subarray(0,n))}}finally{closeSync(fd)}return h.digest('hex')}
function entry(path:string,name:string):Entry{const st=strictFile(path);return {path:name,size:st.size,sha256:digest(path)}}
function copy(source:string,target:string){const fd=openSync(source,constants.O_RDONLY|constants.O_NOFOLLOW),buf=Buffer.alloc(1024*1024);let out:number|undefined;try{out=openSync(target,constants.O_WRONLY|constants.O_CREAT|constants.O_EXCL|constants.O_NOFOLLOW,0o600);for(;;){const n=readSync(fd,buf);if(!n)break;let pos=0;while(pos<n)pos+=writeSync(out,buf,pos,n-pos)}fsyncSync(out)}finally{closeSync(fd);if(out!==undefined)closeSync(out)}}
function schema(db:DatabaseSync){return hash(canonical(db.prepare("SELECT type,name,tbl_name,sql FROM sqlite_master WHERE name NOT LIKE 'sqlite_%' ORDER BY type,name").all()))}
const expectedSchema=(()=>{const s=new Store(':memory:');try{return schema(s.db)}finally{s.close()}})()
function dbOpen(path:string,readonly=true){strictFile(path);for(const suffix of ['-wal','-shm','-journal'])if(existsSync(path+suffix))strictFile(path+suffix);const db=new DatabaseSync(path,{readOnly:readonly});db.exec('PRAGMA busy_timeout=500;PRAGMA foreign_keys=ON;PRAGMA trusted_schema=OFF');return db}
function destination(path:string,source:string){safePath(path,true);safePath(dirname(path));check(!existsSync(path),'DESTINATION_MUST_NOT_EXIST');const r=relative(source,path),back=relative(path,source);check(r.startsWith('..'+sep)&&back.startsWith('..'+sep),'SOURCE_DESTINATION_OVERLAP');check(!(lstatSync(dirname(path)).mode&0o022),'DESTINATION_PARENT_NOT_PRIVATE')}
function cap(n=MAX_TOTAL){check(Number.isSafeInteger(n)&&n>0&&n<=MAX_TOTAL,'BACKUP_LIMIT');return n}
function rows(db:DatabaseSync,table:string){return db.prepare(`SELECT * FROM "${table}"`).all() as Record<string,any>[]}
// Conservative accepted schema: old/extra/modified schemas require a separate reviewed migration.
export function validateSnapshot(db:DatabaseSync,assetRoot:string,physicalRoot=assetRoot) {
 check(schema(db)===expectedSchema,'SCHEMA_UNSUPPORTED');check(db.prepare('PRAGMA user_version').get()?.user_version===0,'SCHEMA_VERSION_UNSUPPORTED')
 check(db.prepare('PRAGMA integrity_check').get()?.integrity_check==='ok','SQLITE_INTEGRITY');check(db.prepare('PRAGMA foreign_key_check').all().length===0,'SQLITE_FOREIGN_KEY')
 const all=Object.fromEntries((db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name").all() as {name:string}[]).map(x=>[x.name,rows(db,x.name)]))
 const users=new Set(all.users.map(x=>x.id)),jobs=new Map(all.jobs.map(x=>[x.id,x])),parts=new Map(all.parts.map(x=>[x.id,x])),assets=new Map(all.assets.map(x=>[x.id,x]))
 for(const table of Object.values(all))for(const r of table)if('owner' in r)check(users.has(r.owner),'OWNER_DANGLING')
 for(const u of all.users)check(['guest','free','professional','merchant'].includes(u.tier)&&(u.expires===null||Number.isSafeInteger(u.expires)),'USER_TIER_INVALID')
 const root=all.settings.find(x=>x.key==='asset-root');check(root?.value===assetRoot,'ASSET_ROOT_MISMATCH')
 for(const j of all.jobs){check(['reserved','running','unknown','completed','partial','failed','canceled'].includes(j.state),'JOB_STATE_INVALID');const l=all.usage_ledger.find(x=>x.job===j.id);check(Number.isSafeInteger(j.count)&&j.count>=0&&Number.isSafeInteger(j.success)&&j.success>=0,'JOB_AMOUNT');check(!!l===['completed','partial','failed','canceled'].includes(j.state),'JOB_LEDGER_STATE');if(l)check(l.owner===j.owner&&l.gate===j.gate&&l.start===j.period&&l.success===j.success&&l.success+l.released===j.count,'JOB_LEDGER_AMOUNT')}
 for(const q of all.quotas){const js=all.jobs.filter(j=>j.owner===q.owner&&j.gate===q.gate&&j.period===q.start);check(q.used===js.reduce((n,j)=>n+j.success,0)&&q.reserved===js.filter(j=>!all.usage_ledger.some(l=>l.job===j.id)).reduce((n,j)=>n+j.count,0),'QUOTA_LEDGER_MISMATCH');check(js.every(j=>j.end===q.end),'QUOTA_PERIOD')}
 for(const j of all.jobs)check(all.quotas.some(q=>q.owner===j.owner&&q.gate===j.gate&&q.start===j.period),'JOB_QUOTA_MISSING')
 for(const l of all.usage_ledger)check(jobs.has(l.job),'LEDGER_JOB_MISSING')
 for(const c of all.provider_costs){const p=parts.get(c.part),j=p&&jobs.get(p.job);check(j&&j.owner===c.owner&&p!.budget===c.reserved&&p!.actual===c.actual,'COST_PART_MISMATCH');check(Number.isSafeInteger(c.reserved)&&c.reserved>=0&&(c.actual===null||Number.isSafeInteger(c.actual)&&c.actual>=0),'COST_AMOUNT')}
 for(const p of all.parts){check(['ready','submitting','submitted','unknown','retaining','completed','failed'].includes(p.state),'PART_STATE_INVALID');check(jobs.has(p.job),'PART_JOB_MISSING');if(p.budget>0)check(all.provider_costs.some(c=>c.part===p.id),'PART_COST_MISSING')}
 const files:Entry[]=[]
 for(const a of all.assets){check(/^[a-f0-9]{64}$/.test(a.digest)&&a.path===join(assetRoot,a.digest),'ASSET_PATH');check(Number.isSafeInteger(a.bytes)&&a.bytes>0&&a.bytes<=10*1024*1024,'ASSET_BYTES');if(a.job){const j=jobs.get(a.job);check(j&&j.owner===a.owner,'ASSET_JOB_OWNER');check(typeof a.slot==='string','ASSET_SLOT');const [id,index,...tail]=a.slot.split(':');check(!tail.length&&/^\d+$/.test(index)&&parts.get(id)?.job===a.job&&Number(index)<parts.get(id)!.count,'ASSET_SLOT')}
  const path=join(physicalRoot,a.digest);strictFile(path,10*1024*1024);const e=entry(path,`assets/${a.digest}`);check(e.sha256===a.digest&&e.size===a.bytes,'ASSET_HASH_SIZE');check(inspectImage(readFileSync(path)).mime===a.mime,'ASSET_MIME');if(!files.some(f=>f.path===e.path))files.push(e)
 }
 const inspectRefs=(value:any,owner:string):void=>{if(!value||typeof value!=='object')return;if(typeof value.assetId==='string')check(assets.get(value.assetId)?.owner===owner,'ASSET_REFERENCE_OWNER');if(typeof value.url==='string'&&value.url.startsWith('/api/05f/assets/'))check(assets.get(value.url.slice(16))?.owner===owner,'ASSET_REFERENCE_OWNER');for(const v of Object.values(value))inspectRefs(v,owner)}
 for(const t of ['states','state_history'])for(const r of all[t])inspectRefs(JSON.parse(r.body),r.owner)
 for(const j of all.jobs){const out=JSON.parse(j.outputs);check(Array.isArray(out)&&out.length===j.success,'JOB_OUTPUT_COUNT');inspectRefs(out,j.owner)}
 for(const p of all.parts)inspectRefs(JSON.parse(p.result),jobs.get(p.job)!.owner)
 const tables:Manifest['tables']={};for(const [name,table] of Object.entries(all)){const normalized=table.map(r=>({...r,...(name==='assets'?{path:`<ASSET_ROOT>/${r.digest}`}:{ }),...(name==='settings'&&r.key==='asset-root'?{value:'<ASSET_ROOT>'}:{})}));tables[name]={rows:table.length,sha256:hash(canonical(normalized.map(canonical).sort()))}}
 const pending=all.provider_costs.filter(c=>c.actual===null);const taskStates:Record<string,number>={};for(const j of all.jobs)taskStates[j.state]=(taskStates[j.state]??0)+1
 return {files:files.sort((a,b)=>a.path.localeCompare(b.path)),tables,unsettled:{count:pending.length,reservedMicros:pending.reduce((n,c)=>n+BigInt(c.reserved),0n).toString()},taskStates}
}
export async function makeBackup(sourceRoot:string,target:string,sourceSha:string,options:Options={}) {
 safePath(sourceRoot);destination(target,sourceRoot);check(/^[a-f0-9]{40}$/.test(sourceSha),'SOURCE_SHA_REQUIRED');const limit=cap(options.maxBytes),dbPath=join(sourceRoot,'05f.sqlite'),assetRoot=join(sourceRoot,'assets');safePath(assetRoot);strictFile(dbPath)
 if(!options.execute)return {dryRun:true,action:'backup',sourceRoot,target,requires:'stop service/workers; --execute --confirm-stopped',sourceSha}
 check(options.confirmStopped,'CONFIRM_STOPPED_REQUIRED');const release=rootLease(sourceRoot,'backup'),stage=target+`.partial-${randomUUID()}`;let guard:DatabaseSync|undefined,reader:DatabaseSync|undefined,locked=false
 try{guard=dbOpen(dbPath,false);guard.exec('BEGIN IMMEDIATE');locked=true
  check(Number(guard.prepare('SELECT count(*) n FROM worker_leases WHERE expires>?').get(Date.now())?.n)===0,'ACTIVE_WORKER_LEASE')
  check(Number(guard.prepare("SELECT count(*) n FROM parts WHERE state='submitting'").get()?.n)===0,'SUBMITTING_REQUIRES_RECONCILIATION')
  check(Number(guard.prepare('PRAGMA page_count').get()?.page_count)*Number(guard.prepare('PRAGMA page_size').get()?.page_size)<=MAX_FILE,'DATABASE_SIZE_LIMIT');const snap=validateSnapshot(guard,assetRoot);check(snap.files.length+1<=MAX_FILES,'FILE_COUNT_LIMIT');check(lstatSync(dbPath).size+snap.files.reduce((n,f)=>n+f.size,0)<=limit,'BACKUP_SIZE_LIMIT')
  mkdirSync(stage,{mode:0o700});mkdirSync(join(stage,'assets'),{mode:0o700});reader=dbOpen(dbPath);await backup(reader,join(stage,'database.sqlite'));reader.close();reader=undefined
  const saved=dbOpen(join(stage,'database.sqlite'),false);saved.exec('PRAGMA journal_mode=DELETE');saved.close();chmodSync(join(stage,'database.sqlite'),0o600)
  for(const f of snap.files)copy(join(sourceRoot,f.path),join(stage,f.path))
  const checked=dbOpen(join(stage,'database.sqlite'));let checkResult;try{checkResult=validateSnapshot(checked,assetRoot,join(stage,'assets'))}finally{checked.close()}
  check(canonical(checkResult)===canonical(snap),'SNAPSHOT_CHANGED');const files=[entry(join(stage,'database.sqlite'),'database.sqlite'),...snap.files];check(files.reduce((n,f)=>n+f.size,0)<=limit,'BACKUP_SIZE_LIMIT')
  const manifest:Manifest={format:FORMAT,schemaVersion:'PR28-user_version-0',schemaHash:expectedSchema,sourceSha,created:new Date().toISOString(),sourceRoot,assetRoot,files,tables:snap.tables,unsettled:snap.unsettled,taskStates:snap.taskStates}
  writeFileSync(join(stage,'manifest.json'),JSON.stringify(manifest,null,2),{flag:'wx',mode:0o600});const pin=digest(join(stage,'manifest.json'));writeFileSync(join(stage,'COMPLETE'),pin+'\n',{flag:'wx',mode:0o600})
  for(const name of ['database.sqlite','manifest.json','COMPLETE']){const fd=openSync(join(stage,name),'r');try{fsyncSync(fd)}finally{closeSync(fd)}}syncDir(join(stage,'assets'));syncDir(stage)
  check(!existsSync(target),'DESTINATION_MUST_NOT_EXIST');renameSync(stage,target);syncDir(dirname(target));return {dryRun:false,action:'backup',target,manifestSha256:pin,files:files.length,unsettled:snap.unsettled,tables:snap.tables,taskStates:snap.taskStates}
 }catch(e){if(existsSync(stage))rmSync(stage,{recursive:true});throw e}finally{reader?.close();if(locked)guard!.exec('ROLLBACK');guard?.close();release()}
}
export function verifyBackup(folder:string,pin:string,sourceSha:string,maxBytes=MAX_TOTAL) {
 safePath(folder);check(/^[a-f0-9]{64}$/.test(pin),'MANIFEST_PIN_REQUIRED');strictFile(join(folder,'manifest.json'),4*1024*1024);strictFile(join(folder,'COMPLETE'),100)
 check(digest(join(folder,'manifest.json'))===pin&&readFileSync(join(folder,'COMPLETE'),'utf8')===pin+'\n','MANIFEST_HASH_OR_INCOMPLETE')
 const m=JSON.parse(readFileSync(join(folder,'manifest.json'),'utf8')) as Manifest
 check(m.format===FORMAT&&m.schemaVersion==='PR28-user_version-0'&&m.schemaHash===expectedSchema,'SCHEMA_UNSUPPORTED');check(m.sourceSha===sourceSha&&/^[a-f0-9]{40}$/.test(sourceSha),'SOURCE_SHA_MISMATCH');safePath(m.sourceRoot,true);check(m.assetRoot===join(m.sourceRoot,'assets'),'MANIFEST_ROOT')
 check(Array.isArray(m.files)&&m.files.length>0&&m.files.length<=MAX_FILES,'FILE_COUNT_LIMIT');const names=new Set<string>();let size=0
 for(const f of m.files){check(f&&typeof f.path==='string'&&/^(database\.sqlite|assets\/[a-f0-9]{64})$/.test(f.path)&&!names.has(f.path),'MANIFEST_PATH_DUPLICATE');names.add(f.path);check(Number.isSafeInteger(f.size)&&f.size>=0&&f.size<=MAX_FILE&&/^[a-f0-9]{64}$/.test(f.sha256),'MANIFEST_FILE');size+=f.size;check(size<=cap(maxBytes),'BACKUP_SIZE_LIMIT');const actual=entry(join(folder,f.path),f.path);check(canonical(actual)===canonical(f),'FILE_HASH_SIZE')}
 check(names.has('database.sqlite'),'DATABASE_MISSING');safePath(join(folder,'assets'));const actualNames=['database.sqlite',...readdirSync(join(folder,'assets')).map(n=>'assets/'+n)];check(actualNames.length===names.size&&actualNames.every(n=>names.has(n)),'EXTRA_ASSETS');check(readdirSync(folder).sort().join('|')===['COMPLETE','assets','database.sqlite','manifest.json'].sort().join('|'),'EXTRA_BACKUP_FILES')
 const db=dbOpen(join(folder,'database.sqlite'));try{const v=validateSnapshot(db,m.assetRoot,join(folder,'assets'));check(canonical(v.tables)===canonical(m.tables)&&canonical(v.unsettled)===canonical(m.unsettled)&&canonical(v.taskStates)===canonical(m.taskStates),'LOGICAL_MANIFEST_MISMATCH');check(canonical(v.files)===canonical(m.files.filter(f=>f.path!=='database.sqlite')),'ASSET_MANIFEST_MISMATCH')}finally{db.close()}
 return m
}
export function restoreBackup(folder:string,target:string,pin:string,sourceSha:string,options:Options & {rebindAssetRoot?:boolean}={}) {
 destination(target,folder);const m=verifyBackup(folder,pin,sourceSha,cap(options.maxBytes));destination(target,m.sourceRoot)
 if(!options.execute)return {dryRun:true,action:'restore',target,sourceSha,requires:'--execute --confirm-stopped --rebind-asset-root',unsettled:m.unsettled}
 check(options.confirmStopped&&options.rebindAssetRoot,'EXPLICIT_RESTORE_CONFIRMATION_REQUIRED');const stage=target+`.partial-${randomUUID()}`
 try{mkdirSync(stage,{mode:0o700});mkdirSync(join(stage,'assets'),{mode:0o700});for(const f of m.files)copy(join(folder,f.path),join(stage,f.path==='database.sqlite'?'05f.sqlite':f.path))
  const db=dbOpen(join(stage,'05f.sqlite'),false);try{check(canonical(validateSnapshot(db,m.assetRoot,join(stage,'assets')).tables)===canonical(m.tables),'RESTORE_COPY_MISMATCH');db.exec('BEGIN IMMEDIATE');db.prepare("UPDATE settings SET value=? WHERE key='asset-root'").run(join(target,'assets'));for(const a of rows(db,'assets'))db.prepare('UPDATE assets SET path=? WHERE id=?').run(join(target,'assets',a.digest),a.id);db.exec('COMMIT');check(canonical(validateSnapshot(db,join(target,'assets'),join(stage,'assets')).tables)===canonical(m.tables),'RESTORE_REBIND_MISMATCH')}finally{db.close()}
  const fd=openSync(join(stage,'05f.sqlite'),'r');try{fsyncSync(fd)}finally{closeSync(fd)}syncDir(join(stage,'assets'));syncDir(stage);check(!existsSync(target),'DESTINATION_MUST_NOT_EXIST');renameSync(stage,target);syncDir(dirname(target))
  return {dryRun:false,action:'restore',target,unsettled:m.unsettled,tables:m.tables,changed:['settings.asset-root','assets.path'],preserved:'all other rows including sessions, quotas, costs, tasks and unknown states'}
 }catch(e){if(existsSync(stage))rmSync(stage,{recursive:true});throw e}
}

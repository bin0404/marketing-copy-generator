// Author: 李斌. Local process coordination, no network or automatic stale-lock deletion.
import { existsSync,lstatSync,mkdirSync,readFileSync,writeFileSync,unlinkSync,rmdirSync } from 'node:fs'
import { resolve,parse,join } from 'node:path'
import { randomUUID } from 'node:crypto'
export function check(ok:unknown,code:string):asserts ok {if(!ok)throw Error(code)}
export function safePath(path:string,missing=false) {
 check(typeof path==='string'&&path.startsWith('/')&&!path.split('/').includes('..')&&resolve(path)===path,'PATH_ABSOLUTE_CANONICAL_REQUIRED')
 let current=parse(path).root
 for(const part of path.slice(current.length).split('/').filter(Boolean)){current=join(current,part);let st;try{st=lstatSync(current)}catch(e){check(missing&&(e as NodeJS.ErrnoException).code==='ENOENT','PATH_NOT_FOUND');continue}check(!st.isSymbolicLink(),'SYMLINK_FORBIDDEN')}
 return path
}
export function rootLease(root:string,kind:'service'|'backup') {
 safePath(root);const path=join(root,'.05f-operation'),token=randomUUID()
 try{mkdirSync(path,{mode:0o700})}catch{throw Error('DATA_ROOT_BUSY_OR_STALE_LOCK')}
 try{writeFileSync(join(path,'owner.json'),JSON.stringify({pid:process.pid,kind,token,created:new Date().toISOString()}),{flag:'wx',mode:0o600})}catch(e){if(existsSync(join(path,'owner.json')))unlinkSync(join(path,'owner.json'));rmdirSync(path);throw e}
 return ()=>{const data=JSON.parse(readFileSync(join(path,'owner.json'),'utf8'));check(data.token===token,'LOCK_OWNER_CHANGED');unlinkSync(join(path,'owner.json'));rmdirSync(path)}
}
export function unlockStale(root:string,execute=false,confirmed=false) {
 safePath(root);const lock=safePath(join(root,'.05f-operation')),file=safePath(join(lock,'owner.json'));check(lstatSync(file).size<4096,'LOCK_INVALID');const data=JSON.parse(readFileSync(file,'utf8'))
 check(Number.isSafeInteger(data.pid)&&data.pid>0&&['service','backup'].includes(data.kind)&&typeof data.token==='string','LOCK_INVALID')
 try{process.kill(data.pid,0);throw Error('OWNER_STILL_RUNNING')}catch(e){check((e as NodeJS.ErrnoException).code==='ESRCH','OWNER_NOT_PROVEN_STOPPED')}
 if(execute){check(confirmed,'CONFIRM_STOPPED_REQUIRED');unlinkSync(file);rmdirSync(lock)}
 return {dryRun:!execute,action:'unlock-stale',kind:data.kind}
}

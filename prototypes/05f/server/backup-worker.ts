// Author: 李斌. Synthetic fault/concurrency worker for C07 acceptance, not a production service.
import fs from 'node:fs'
import { syncBuiltinESMExports } from 'node:module'
import { makeBackup } from './backup.ts'
import { Store } from './database.ts'
const [mode,root,target,sha,owner,job]=process.argv.slice(2)
if(mode==='interrupt'||mode==='hold'){
 const original=fs.writeFileSync
 fs.writeFileSync=((p:any,...args:any[])=>{
  if(String(p).endsWith('/COMPLETE')){
   if(mode==='interrupt')process.kill(process.pid,'SIGKILL')
   else {process.send?.({stage:'snapshot-frozen'});Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,1000)}
  }
  return (original as any)(p,...args)
 }) as any;syncBuiltinESMExports()
 await makeBackup(root,target,sha,{execute:true,confirmStopped:true})
}else if(mode==='write'){
 const s=new Store(root+'/05f.sqlite');try{s.profile(owner,{nickname:'并发写入在快照后'});s.settle(owner,job,[],'canceled');process.stdout.write('write-and-cancel-committed')}finally{s.close()}
}

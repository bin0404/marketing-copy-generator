// Author: 李斌. Synthetic fixture, never import a user's database or browser state.
import { Store } from './database.ts'
import { AssetStore } from './assets.ts'
import { Engine,type Provider } from './engine.ts'
import { MockProvider } from './mock.ts'
import { readFileSync,mkdtempSync,realpathSync,rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
export const BASE_SHA='1ba454d49de7a8d002d362fa2d5cf8f8dddb134d'
export async function fixture(){const area=realpathSync(mkdtempSync(join(tmpdir(),'c07-synthetic-'))),root=join(area,'live');let now=Date.parse('2026-12-31T15:59:59Z');const s=new Store(join(root,'05f.sqlite'),()=>now),png=readFileSync(new URL('./fixtures/mock.png',import.meta.url)),assets=new AssetStore(s,join(root,'assets'),async()=>png)
 // No raw token/password/contact is written to evidence. Fake contacts exist only in isolated fixture DB.
 const a=s.register('a@synthetic.invalid','synthetic-only-123','合成甲','a'),b=s.register('b@synthetic.invalid','synthetic-only-456','合成乙','b');s.grant(a.user.id,'merchant');const owner=a.user.id,m=new MockProvider(),config={enabled:true,dailyBudgetMicros:100,userDailyBudgetMicros:100,globalConcurrent:4,requestsPerMinute:100},engine=new Engine(s,{copy:m,image:m,solution:m},assets,config)
 for(const kind of ['sales','brands'])s.saveState(owner,kind,0,{label:'synthetic',records:[{id:'row-1',value:7}]},`seed-${kind}`,(_p,n)=>n)
 const image=engine.create(owner,'image-complete',{kind:'image',prompt:'synthetic',count:1});await engine.process(owner,image.id);const out=engine.view(owner,image.id).outputs[0]
 s.saveState(owner,'library',0,{works:[{id:'synthetic-work',images:[out]}]},'seed-library',(_p,n)=>n)
 const copy=engine.create(owner,'copy-complete',{kind:'copy',count:1,prompt:'synthetic',platforms:['小红书'],versions:1});await engine.process(owner,copy.id)
 const pending:Provider={name:'fixture',unitBudgetMicros:1,enabled:()=>true,maxBatch:()=>1,quote:()=>({micros:20,price:{version:'fixture'},requestDigest:'fixture'}),submit:async()=>({state:'pending',id:'synthetic-task'}),poll:async()=>({state:'pending',id:'synthetic-task'})};const pe=new Engine(s,{image:pending},assets,config),unknown=pe.create(owner,'pending-unknown',{kind:'image',prompt:'synthetic',count:1});await pe.process(owner,unknown.id);s.run("UPDATE parts SET state='unknown' WHERE job=?",unknown.id);s.run("UPDATE jobs SET state='unknown' WHERE id=?",unknown.id)
 const cancel=engine.create(owner,'canceled-copy',{kind:'copy',count:1,prompt:'synthetic',platforms:['小红书'],versions:1});engine.cancel(owner,cancel.id)
 s.db.exec('PRAGMA wal_checkpoint(TRUNCATE);PRAGMA wal_autocheckpoint=0');s.saveState(owner,'sales',1,{label:'WAL-only-new-value'},'wal-update',(_p,n)=>n)
 return {area,root,s,assets,engine,a,b,owner,unknown,png,advance:()=>{now+=2000},close:()=>{s.close();rmSync(area,{recursive:true,force:true})}}
}

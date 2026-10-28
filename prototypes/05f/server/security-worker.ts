// Author: 李斌. Test-only subprocess: local database/files, no network.
import { Store, type Part } from './database.ts'
import { Engine, type Provider } from './engine.ts'
import { AssetStore } from './assets.ts'
import { readFileSync } from 'node:fs'
const c=JSON.parse(process.argv[2]),s=new Store(c.db)
try {
 if(c.kind==='asset')new AssetStore(s,c.assets,undefined,{ownerBytes:c.limit,globalBytes:c.limit}).save('owner',readFileSync(new URL('./fixtures/mock.png',import.meta.url)))
 else {const p:Provider={name:'fixture',unitBudgetMicros:1,enabled:()=>true,maxBatch:()=>1,quote:()=>({micros:60,price:{version:'fixture'},requestDigest:'fixture'}),submit:async()=>({state:'failed'}),poll:async()=>({state:'failed'})};const e=new Engine(s,{copy:p},{references:()=>[],retain:async()=>null},{enabled:true,dailyBudgetMicros:60,userDailyBudgetMicros:60,globalConcurrent:10,requestsPerMinute:100});const j=s.job(c.owner,c.job);e.prepare(j,p);e.claim(j,s.get<Part>('SELECT * FROM parts WHERE job=?',j.id)!,p,JSON.parse(j.input))}
 process.stdout.write('PASS')
} catch {process.stdout.write('REJECT')} finally {s.close()}

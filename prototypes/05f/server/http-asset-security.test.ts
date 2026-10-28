// Author: 李斌. End-to-end upload boundary; loopback and local Mock only.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync,readFileSync,rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { createServer } from 'node:net'
import { Store } from './database.ts'
import { AssetStore } from './assets.ts'
import { Engine } from './engine.ts'
import { MockProvider } from './mock.ts'
import { createApp } from './http.ts'
test('C05/C06 HTTP forged upload rejects; valid exact cap accepts then denies; original asset still accessible',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'asset-http-')),s=new Store(join(dir,'db')),png=readFileSync(new URL('./fixtures/mock.png',import.meta.url)),a=new AssetStore(s,join(dir,'assets'),undefined,{ownerBytes:png.length,globalBytes:png.length}),m=new MockProvider(),e=new Engine(s,{image:m,copy:m},a,{enabled:true,dailyBudgetMicros:10,userDailyBudgetMicros:10,globalConcurrent:2,requestsPerMinute:10})
 const session=s.register('fixture@local.test','password123','测试账户','local'),probe=createServer();await new Promise<void>(r=>probe.listen(0,'127.0.0.1',r));const port=(probe.address() as {port:number}).port;await new Promise<void>(r=>probe.close(()=>r()));const origin=`http://127.0.0.1:${port}`,server=createApp(s,e,a,{origin});await new Promise<void>(r=>server.listen(port,'127.0.0.1',r))
 const headers={Cookie:`yb05f=${session.token}`,Origin:origin,'Content-Type':'application/json','X-CSRF-Token':session.csrf}
 const upload=(b:Buffer)=>fetch(origin+'/api/05f/assets',{method:'POST',headers,body:JSON.stringify({base64:b.toString('base64'),mime:'image/png'})})
 try{const fake=Buffer.alloc(32);png.subarray(0,24).copy(fake);fake.write('IEND',28);assert.equal((await upload(fake)).status,400);assert.equal(s.all('SELECT * FROM assets').length,0);const r=await upload(png);assert.equal(r.status,201);const asset=await r.json() as {assetId:string};assert.equal((await upload(png)).status,413);const read=await fetch(origin+`/api/05f/assets/${asset.assetId}`,{headers});assert.equal(read.status,200);assert.deepEqual(Buffer.from(await read.arrayBuffer()),png);assert.equal(s.all('SELECT * FROM provider_costs').length,0)}finally{await new Promise<void>(r=>server.close(()=>r()));s.close();rmSync(dir,{recursive:true,force:true})}
})

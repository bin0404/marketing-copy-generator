// Author: 李斌. Identical attack inputs run before and after the repair; injected HTTP only.
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { DeepSeek } from './providers.ts'
import { AssetStore, inspectImage } from './assets.ts'
import { Store } from './database.ts'
const pricing={version:'fixture-2026-10',effectiveFrom:0,expiresAt:4102444800000,currency:'USD',inputMicrosPerMillion:1000000,outputMicrosPerMillion:2000000,maxInputBytes:100000,maxOutputTokens:4000}
test('C03/A06 actual token usage must reach the cost result',async()=>{
 const p=new DeepSeek({key:'fake-only',live:true,unitBudgetMicros:1,pricing} as any,async()=>new Response(JSON.stringify({usage:{prompt_tokens:100,completion_tokens:50,total_tokens:150},choices:[{finish_reason:'stop',message:{content:JSON.stringify({title:'fixture',paragraphs:['body'],tags:[]})}}]})))
 const r=await p.submit({kind:'copy',count:1,prompt:'fixture'},1);assert.equal(r.costMicros,200)
})
test('C05/A04 a 32-byte pseudo PNG must be rejected',()=>{
 const b=Buffer.alloc(32);Buffer.from([137,80,78,71,13,10,26,10]).copy(b);b.write('IHDR',12);b.writeUInt32BE(32,16);b.writeUInt32BE(32,20);b.write('IEND',28)
 assert.throws(()=>inspectImage(b))
})
test('C06/A05 generated retention cannot bypass the owner 500MiB cap',async()=>{
 const d=mkdtempSync(join(tmpdir(),'i27-repro-')),s=new Store(join(d,'db'));const b=readFileSync(new URL('./fixtures/mock.png',import.meta.url));const a=new AssetStore(s,join(d,'assets'),async()=>b)
 try{s.run('INSERT INTO assets VALUES(?,?,?,?,?,?,?,?,?)','existing','owner',null,null,'image/png',500*1024*1024,'synthetic-metadata-only',join(d,'not-a-real-file'),Date.now());await assert.rejects(a.retain('owner','job','slot',{url:'https://mock.invalid/a.png'}))}finally{s.close();rmSync(d,{recursive:true,force:true})}
})

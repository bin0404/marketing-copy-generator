// Author: 李斌. Test-only bounded observation; never writes to the product snapshot.
import assert from 'node:assert/strict'
export const E04_WAIT_MS = 2000
export async function observeE04(page,key,ids){
 return page.evaluate(([key,ids])=>{let v;try{v=JSON.parse(localStorage.getItem(key)||'null')}catch{return {valid:false,count:null,revision:null,matched:0,missing:ids.map((_,i)=>i+1)}}
  if(!v||!Array.isArray(v.payload?.records)||!Number.isSafeInteger(v.revision))return {valid:false,count:null,revision:null,matched:0,missing:ids.map((_,i)=>i+1)}
  const saved=new Set(v.payload.records.map(r=>r.id)),missing=ids.flatMap((id,i)=>saved.has(id)?[]:[i+1]);return {valid:true,count:v.payload.records.length,revision:v.revision,matched:ids.length-missing.length,missing}
 },[key,ids])
}
export function assertE04(s){assert.equal(s.valid,true,'valid snapshot');assert.equal(s.count,308,'308 records');assert.ok(s.revision>=20,'revision >= 20');assert.equal(s.matched,20,'all 20 returned IDs persisted');assert.deepEqual(s.missing,[],'no missing returned IDs')}
export async function waitE04(pages,key,ids,report=()=>{}){
 assert.equal(ids.length,20);assert.equal(new Set(ids).size,20)
 const initial=await Promise.all(pages.map(p=>observeE04(p,key,ids)));report('first_visible',{tabs:initial})
 const started=Date.now()
 const waits=pages.map(p=>p.waitForFunction(([key,ids])=>{try{const v=JSON.parse(localStorage.getItem(key)||'null');if(!v||!Number.isSafeInteger(v.revision)||v.revision<20||v.payload?.records?.length!==308)return false;const saved=new Set(v.payload.records.map(r=>r.id));return ids.every(id=>saved.has(id))}catch{return false}},[key,ids],{timeout:E04_WAIT_MS,polling:50}))
 const results=await Promise.allSettled(waits);for(const r of results)if(r.status==='fulfilled')await r.value.dispose()
 const tabs=await Promise.all(pages.map(p=>observeE04(p,key,ids)));const elapsedMs=Date.now()-started
 if(results.some(r=>r.status==='rejected')){report('timeout',{elapsedMs,timeoutMs:E04_WAIT_MS,tabs});const e=new Error('E04_CONVERGENCE_TIMEOUT');e.code='E04_CONVERGENCE_TIMEOUT';throw e}
 report('converged',{elapsedMs,timeoutMs:E04_WAIT_MS,tabs});for(const s of tabs)assertE04(s);return {initial,tabs,elapsedMs}
}
export async function reloadE04(pages,key,ids,report=()=>{}){
 const tabs=[];for(let i=0;i<pages.length;i++){await pages[i].reload();const snap=await observeE04(pages[i],key,ids);tabs.push(snap);report('reloaded',{tab:i===0?'A':'B',snapshot:snap});assertE04(snap)}return tabs
}

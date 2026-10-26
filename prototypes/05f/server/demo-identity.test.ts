// Author: 李斌. Local demonstration contract; no network or paid providers.
import test from 'node:test'
import assert from 'node:assert/strict'
import {createDemoIdentity05F,readDemoIdentity05F,DEMO_IDENTITY_KEY,demoCatalog05F} from '../src/shared/demoIdentity05f.ts'
import {PLANS} from './policy.ts'
const fixture=()=>{
  const values=new Map<string,string>([['yunbi-v2-account','{"tier":"member"}'],['works','private-work'],['brands','private-brand'],['marketing','private-sales']])
  let reject=false
  const storage={getItem:(key:string)=>values.get(key)??null,setItem:(key:string,value:string)=>{if(reject)throw Error('QuotaExceeded');values.set(key,value)}}
  return {values,storage,reject:()=>{reject=true},store:createDemoIdentity05F(storage)}
}
test('D01 fresh demo ignores legacy member seed and leaves business data intact',()=>{
  const f=fixture(),before=[...f.values];assert.equal(f.store.get().tier,'guest');assert.deepEqual([...f.values],before)
})
test('D02 login is idempotent and does not downgrade paid demo',()=>{
  const {store}=fixture();store.login();const free=store.get();store.login();assert.equal(store.get(),free)
  store.select('professional');store.pay();store.login();assert.equal(store.get().tier,'professional')
})
test('D03 pay requires login and explicit plan, never defaults to paid',()=>{
  const {store}=fixture();assert.equal(store.pay().ok,false);store.login();assert.equal(store.pay().ok,false)
  assert.equal(store.get().tier,'free');assert.equal(store.get().selected,null)
})
test('D04 selecting either plan changes selection only; pay confirms selected tier',()=>{
  const {store}=fixture();store.select('merchant');assert.equal(store.get().tier,'guest');assert.equal(store.pay().ok,false)
  store.login();store.pay();assert.equal(store.get().tier,'merchant')
  store.select('professional');assert.equal(store.get().tier,'merchant');store.pay();assert.equal(store.get().tier,'professional')
})
test('D05 logout clears demo selection only, is repeatable, preserves all business keys',()=>{
  const f=fixture(),before=[...f.values];f.store.login();f.store.select('merchant');f.store.pay();f.store.logout();f.store.logout()
  assert.deepEqual(f.store.get(),{schema:1,tier:'guest',selected:null})
  assert.deepEqual([...f.values].filter(([key])=>key!==DEMO_IDENTITY_KEY),before)
})
test('D06 refresh and cross-tab reload preserve only local demo state',()=>{
  const f=fixture(),other=createDemoIdentity05F(f.storage);let updates=0;other.subscribe(()=>updates++)
  f.store.login();f.store.select('merchant');f.store.pay();other.reload()
  assert.deepEqual(other.get(),f.store.get());assert.equal(updates,1);other.reload();assert.equal(updates,1)
  assert.deepEqual(createDemoIdentity05F(f.storage).get(),other.get());f.store.logout();other.reload();assert.equal(other.get().tier,'guest')
})
test('D07 corrupt or incompatible storage restores guest without importing historical role',()=>{
  for(const raw of [null,'{','{}','null','[]','{"schema":2,"tier":"merchant","selected":null}','{"schema":1,"tier":"admin","selected":null}','{"schema":1,"tier":"free","selected":"free"}'])assert.deepEqual(readDemoIdentity05F(raw),{schema:1,tier:'guest',selected:null})
})
test('D08 storage failures report failure, retain identity and emit no success update',()=>{
  const f=fixture();f.store.login();f.store.select('merchant');const before=f.store.get();let changes=0;f.store.subscribe(()=>changes++);f.reject()
  assert.equal(f.store.pay().ok,false);assert.equal(f.store.logout().ok,false);assert.equal(f.store.select('professional').ok,false)
  assert.equal(f.store.get(),before);assert.equal(changes,0)
  assert.equal(createDemoIdentity05F({getItem:()=>{throw Error('Denied')},setItem:()=>{throw Error('Denied')}}).get().tier,'guest')
})
test('D09 all four displayed demo quotas equal approved policy; no prices changed',()=>{
  for(const tier of ['guest','free','professional','merchant'] as const)for(const gate of ['copy','image','solution','brands'] as const)assert.equal(demoCatalog05F[tier][gate],PLANS[tier][gate])
  assert.deepEqual([PLANS.professional.monthCny,PLANS.professional.yearCny,PLANS.merchant.monthCny,PLANS.merchant.yearCny],[39,329,99,899])
})

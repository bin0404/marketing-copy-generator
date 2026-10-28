// Author: 李斌. Isolated browser Mock; never forwards demo tier to service05f.
import {useSyncExternalStore} from 'react'
import {createDemoExecutor05F,DEMO_USAGE_KEY} from '../../shared/demoExecution05f'
import {demoIdentity05F} from './demoAccount05f'
import mockImage from '../../../server/fixtures/mock.png'
export {mockImage as demoMockImage05F}
let revision=0,lastTier=demoIdentity05F.get().tier
const listeners=new Set<()=>void>()
let version=0
const emit=()=>{version++;listeners.forEach(fn=>fn())}
export const useDemoUsage05F=()=>{useSyncExternalStore(subscribeDemoExecution05F,()=>version,()=>version);try{return demoExecutor05F.usage()}catch{return {copy:0,image:0,solution:0}}}
demoIdentity05F.subscribe(()=>{const tier=demoIdentity05F.get().tier;if(tier!==lastTier){lastTier=tier;revision++;emit()}})
export const demoRevision05F=()=>revision
export const subscribeDemoExecution05F=(fn:()=>void)=>{listeners.add(fn);return()=>{listeners.delete(fn)}}
export const useDemoRevision05F=()=>useSyncExternalStore(subscribeDemoExecution05F,demoRevision05F,demoRevision05F)
export const demoExecutor05F=createDemoExecutor05F({tier:()=>{demoIdentity05F.reload();return demoIdentity05F.get().tier},revision:demoRevision05F,storage:{getItem:k=>localStorage.getItem(k),setItem:(k,v)=>{localStorage.setItem(k,v);emit()}},lock:async fn=>await (navigator.locks?navigator.locks.request('yunbi-local-mock',fn):fn())})
export async function runDemo05F(kind:'copy'|'image'|'solution',count=1,prompt='免费 Mock 功能演示',key=crypto.randomUUID()){
  const result=await demoExecutor05F.run({key,kind,count,prompt})
  return {...result,outputs:result.outputs.map((x,i)=>kind==='image'?{...x,url:mockImage,assetId:result.id+'-'+i}:{...x,platform:'Mock',versionIndex:i})}
}

if(typeof window!=='undefined')window.addEventListener('storage',e=>{if(e.key===DEMO_USAGE_KEY||e.key===null)emit()})

// Author: 李斌. UI projection only. Original account/auth/profile actions remain intact.
import {useSyncExternalStore} from 'react'
import {createDemoIdentity05F,DEMO_IDENTITY_KEY,demoCatalog05F,type DemoTier05F} from '../../shared/demoIdentity05f'
import {useAccount05F,type Account05F} from './accountStore05f'
import type {Gate05F,Quota05F} from './account05f'
export const demoPresentation05F=true
export const demoIdentity05F=createDemoIdentity05F({getItem:k=>typeof window==='undefined'?null:window.localStorage.getItem(k),setItem:(k,v)=>window.localStorage.setItem(k,v)})
if(typeof window!=='undefined')window.addEventListener('storage',e=>{if((!e.storageArea||e.storageArea===window.localStorage)&&(e.key===null||e.key===DEMO_IDENTITY_KEY))demoIdentity05F.reload()})
export const useDemoIdentity05F=()=>useSyncExternalStore(demoIdentity05F.subscribe,demoIdentity05F.get,demoIdentity05F.get)
export const demoName05F=(tier:DemoTier05F)=>demoCatalog05F[tier].name
export type DemoAccount05F=Account05F & {demoTier:DemoTier05F}
export function useDemoAccount05F():DemoAccount05F {
  const original=useAccount05F(),demo=useDemoIdentity05F()
  const tier=demo.tier==='professional'||demo.tier==='merchant'?'member':demo.tier
  const zero=()=>({copy:0,image:0,solution:0})
  return {...original,server:undefined,tier,demoTier:demo.tier,savedTier:tier==='guest'?'free':tier,
    profile:{...original.profile,nickname:tier==='guest'?'访客':original.profile.nickname==='访客'?'演示用户':original.profile.nickname,contact:''},
    usage:{guest:zero(),free:zero(),member:zero()},failNext:false}
}
export function demoQuota05F(acc:DemoAccount05F,gate:Gate05F):Quota05F|null {
  const limit=demoCatalog05F[acc.demoTier][gate]
  return limit?{limit,unit:gate==='copy'?'篇':gate==='image'?'张':'份',period:acc.demoTier==='guest'?'今日':'本月'}:null
}

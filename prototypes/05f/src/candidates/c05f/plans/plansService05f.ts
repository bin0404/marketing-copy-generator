// Author: 李斌. Prices/quotas are a projection of the one server policy catalog.
import { useEffect, useState } from 'react'
import { readMembership05F, serviceMode05F } from '../../../shared/service05f'
import { membershipView05F } from '../../../shared/membershipView05f'
import { useStudioAccount05F } from '../studio/studioService05f'
import { creationDraft05F } from '../generationService05f'
import { tiers05W, rows05W, type Billing05W, type TierId05W, type Tier05W, type Row05W } from './plans05f'
const tierMap={guest:'guest',free:'free',pro:'professional',biz:'merchant'} as const
export function usePlansService05F(billing:Billing05W) {
  const account=useStudioAccount05F(),owner=account?.user.id??'',epoch=creationDraft05F.epoch()
  const [state,setState]=useState<{owner:string;epoch:number;value?:Awaited<ReturnType<typeof readMembership05F>>;error?:string}>({owner:'',epoch:-1})
  useEffect(()=>{
    if(!serviceMode05F||!owner)return
    let active=true
    void readMembership05F(owner).then(value=>{if(active&&epoch===creationDraft05F.epoch())setState({owner,epoch,value})}).catch(e=>{if(active&&epoch===creationDraft05F.epoch())setState({owner,epoch,error:e.message})})
    return()=>{active=false}
  },[owner,epoch,account])
  if(!serviceMode05F)return {tiers:tiers05W,rows:rows05W,notice:'原型 · 本地模拟：以下为策略样例，不代表当前账户权益',current:null}
  if(!owner||!account)return {tiers:[],rows:[],notice:'服务未连接；未显示账户额度，请刷新重试',current:null}
  if(state.owner!==owner||state.epoch!==epoch||!state.value)return {tiers:[],rows:[],notice:state.owner===owner&&state.epoch===epoch&&state.error?state.error:'账户权益加载中…',current:null}
  try{
    const view=membershipView05F(state.value,billing,owner)
    const tiers:Tier05W[]=tiers05W.map(t=>{const policy=state.value!.plans[tierMap[t.id]];return {...t,price:policy.monthCny||policy.yearCny?{month:policy.monthCny,year:policy.yearCny}:null,cta:state.value!.user.tier===tierMap[t.id]?'当前方案':'购买/支付尚未开放'}})
    const rows:Row05W[]=rows05W.map(row=>({...row,cells:Object.fromEntries(tiers.map(t=>{
      const card=view.cards.find(x=>x.tier===tierMap[t.id])!,period=card.quotaPeriod==='day'?'天':'月'
      const key={copy:'copy',image:'image',plan:'solution',brands:'brands'}[row.id] as keyof typeof card.quotas|undefined
      const text=key?`${card.quotas[key].toLocaleString('zh-CN')} ${row.unit}${key==='brands'?'':` / ${period}`}`:row.id==='reset'?card.quotaLabel:row.cells[t.id].text
      return [t.id,{text}]
    })) as Row05W['cells']}))
    return {tiers,rows,notice:`服务模式 · ${account.user.nickname} · 当前方案：${tiers.find(t=>tierMap[t.id]===account.user.tier)?.name} · 购买/支付尚未开放`,current:tiers.find(t=>tierMap[t.id]===account.user.tier)?.id??null,view}
  }catch(e){return {tiers:[],rows:[],notice:(e as Error).message,current:null}}
}

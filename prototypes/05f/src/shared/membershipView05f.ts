// Author: 李斌. Display-only models consume the server catalog. No payment or upgrade API.
import type { UsageGate05F } from './creationEstimate05f.ts'
export type MembershipTier05F = 'guest'|'free'|'professional'|'merchant'
export type BillingDisplay05F = 'month'|'year'
export type PlanPolicy05F = { monthCny:number;yearCny:number;copy:number;image:number;solution:number;brands:number }
export type ServerMembership05F = {
  user:{id:string;tier:MembershipTier05F}
  plans:Record<MembershipTier05F,PlanPolicy05F>
  gates:Record<string,UsageGate05F>
  timezone:string;policyVersion:string;paymentEnabled:boolean
}
const tiers:MembershipTier05F[]=['guest','free','professional','merchant']
const names:Record<MembershipTier05F,string>={guest:'访客',free:'免费',professional:'个人专业',merchant:'商家进阶'}
export function membershipView05F(server:ServerMembership05F,billing:BillingDisplay05F,expectedOwner:string) {
  if(!expectedOwner||server.user.id!==expectedOwner)throw new Error('账户已变化，请重新读取权益')
  if(!['month','year'].includes(billing)||!tiers.includes(server.user.tier)||server.timezone!=='Asia/Shanghai'||!server.policyVersion)throw new Error('权益数据或计费显示周期不合法')
  const cards=tiers.map(tier=>{
    const p=server.plans?.[tier]
    if(!p||!['monthCny','yearCny','copy','image','solution','brands'].every(k=>Number.isSafeInteger(p[k as keyof PlanPolicy05F])&&p[k as keyof PlanPolicy05F]>=0))throw new Error('服务端档位目录不完整')
    const amountCents=p[billing==='month'?'monthCny':'yearCny']*100
    if(!Number.isSafeInteger(amountCents))throw new Error('价格范围不合法')
    return {tier,name:names[tier],selected:tier===server.user.tier,billing,amountCents,
      priceLabel:amountCents===0?'免费':`¥${amountCents/100}/${billing==='month'?'月':'年'}`,
      monthlyEquivalentCents:billing==='year'?Math.round(amountCents/12):amountCents,
      quotaPeriod:tier==='guest'?'day' as const:'month' as const,
      quotaLabel:tier==='guest'?'北京时间自然日重置':'北京时间自然月重置（年付也按月）',
      quotas:{copy:p.copy,image:p.image,solution:p.solution,brands:p.brands},
      purchaseEnabled:false as const,purchaseMessage:'尚未开放',
    }
  })
  const gates=structuredClone(server.gates)
  for(const kind of ['copy','image','solution']){
    const gate=gates[kind]
    if(!gate||gate.daily!==(server.user.tier==='guest')||gate.limit!==server.plans[server.user.tier][kind as 'copy'|'image'|'solution']||!Number.isFinite(Date.parse(gate.resetAt))||![gate.limit,gate.used,gate.reserved,gate.remaining].every(x=>Number.isSafeInteger(x)&&x>=0)||gate.remaining!==Math.max(0,gate.limit-gate.used-gate.reserved))throw new Error('当前账户额度数据不完整或不一致')
  }
  return {owner:server.user.id,billing,cards,gates,timezone:server.timezone,policyVersion:server.policyVersion,paymentEnabled:false as const,purchaseMessage:'尚未开放'}
}
export function createMembershipDisplay05F() {
  let billing:BillingDisplay05F='month'
  return {
    setBilling(next:BillingDisplay05F){if(!['month','year'].includes(next))throw new Error('计费显示周期不合法');billing=next},
    view:(server:ServerMembership05F,owner:string)=>membershipView05F(server,billing,owner),
    purchase:()=>({ok:false as const,code:'PAYMENT_NOT_AVAILABLE',message:'尚未开放'}),
  }
}

// Author: 李斌. Quota estimates are informational; only the server reserves/settles usage.
export type CreationQuantity05F = { platforms: string[]; versions: number; imageCount: number }
export type UsageGate05F = { limit:number;used:number;reserved:number;remaining:number;resetAt:string;daily:boolean }
export function creationAmounts05F(value:CreationQuantity05F) {
  if (!Array.isArray(value.platforms) || value.platforms.length>8 || value.platforms.some(x=>typeof x!=='string'||!x.trim()||x.length>60) || new Set(value.platforms).size!==value.platforms.length) throw new Error('请选择不重复的有效平台')
  if (!Number.isInteger(value.versions)||value.versions<1||value.versions>5)throw new Error('每平台版本数必须为 1–5 的整数')
  if (!Number.isInteger(value.imageCount)||value.imageCount<0||value.imageCount>9)throw new Error('图片数量必须为 0–9 的整数')
  return {copy:value.platforms.length*value.versions,image:value.imageCount}
}
export function estimateCreation05F(value:CreationQuantity05F,source:{user:{id:string};gates:Record<string,UsageGate05F>},expectedOwner:string) {
  if(!expectedOwner||source.user.id!==expectedOwner)throw new Error('账户已变化，请重新获取当前账户额度')
  const required=creationAmounts05F(value)
  const gates=Object.fromEntries((['copy','image'] as const).map(kind=>{
    const gate=source.gates[kind]
    if(!gate||![gate.limit,gate.used,gate.reserved,gate.remaining].every(x=>Number.isSafeInteger(x)&&x>=0)||!Number.isFinite(Date.parse(gate.resetAt))||typeof gate.daily!=='boolean')throw new Error('服务端额度数据不完整，不能估算')
    if(gate.remaining!==Math.max(0,gate.limit-gate.used-gate.reserved))throw new Error('服务端额度数据不一致，请刷新')
    return [kind,{...gate,required:required[kind],remainingAfterEstimate:Math.max(0,gate.remaining-required[kind]),enough:required[kind]<=gate.remaining}]
  })) as Record<'copy'|'image',UsageGate05F & {required:number;remainingAfterEstimate:number;enough:boolean}>
  return {owner:source.user.id,required,gates,allowed:gates.copy.enough&&gates.image.enough,estimated:true,finalAuthority:'server' as const,chargeOn:'delivered' as const,currencyCost:null,notice:'预计消耗的是功能额度，不是人民币费用；以服务端提交与实际交付结算为准'}
}

// Author: 李斌. Integer micro-USD; fixture rates are never authority to enable live providers.
import { ensure, hash, object } from './policy.ts'
export type Pricing = { version:string; effectiveFrom:number; expiresAt:number; currency:'USD'; inputMicrosPerMillion:number; outputMicrosPerMillion:number; maxInputBytes:number; maxOutputTokens:number }
export type Quote = { micros:number; price:unknown; requestDigest:string }
export type Billing = { price?:unknown; usage?:unknown; reason?:string }
export function integer(n:unknown): n is number { return typeof n==='number' && Number.isSafeInteger(n) && n>=0 }
export function priceValid(p:Pricing|undefined, now=Date.now()): p is Pricing {
 return !!p && /^[\w.-]{1,100}$/.test(p.version) && p.currency==='USD' && integer(p.effectiveFrom) && integer(p.expiresAt) && p.effectiveFrom<=now && now<p.expiresAt && [p.inputMicrosPerMillion,p.outputMicrosPerMillion,p.maxInputBytes,p.maxOutputTokens].every(n=>integer(n)&&n>0) && p.maxInputBytes<=1_000_000 && p.maxOutputTokens<=32_000
}
export function tokenCost(input:number,output:number,p:Pricing) {
 ensure(integer(input)&&integer(output),502,'PROVIDER_USAGE','供应商用量格式不合法')
 const n=(BigInt(input)*BigInt(p.inputMicrosPerMillion)+BigInt(output)*BigInt(p.outputMicrosPerMillion)+999999n)/1000000n
 ensure(n<=BigInt(Number.MAX_SAFE_INTEGER),503,'COST_OVERFLOW','费用超出安全整数范围');return Number(n)
}
export function textQuote(body:unknown,p:Pricing|undefined,now=Date.now()):Quote {
 ensure(priceValid(p,now),503,'PRICE_UNCONFIGURED','缺少有效版本价格和输出上限')
 const bytes=Buffer.byteLength(JSON.stringify(body))
 ensure(bytes<=p.maxInputBytes,400,'PROVIDER_INPUT_LIMIT','供应商序列化输入超限')
 // Mock-only bound: full serialized bytes, 1024 framing tokens, then 2x safety margin.
 // No tokenizer/billing contract is approved for live use; native HTTP stays disabled.
 const micros=tokenCost((bytes+1024)*2,p.maxOutputTokens*2,p)
 ensure(micros>0,503,'PRICE_UNCONFIGURED','费用预留不能为零')
 return {micros,price:{...p,bound:'serialized-byte-plus-1024-times-two; MOCK ONLY'},requestDigest:hash(JSON.stringify(body))}
}
export function usageCost(data:unknown,p:Pricing|undefined):{costMicros?:number;billing:Billing} {
 const usage=object(data)?data.usage:undefined
 if(!priceValid(p)||!object(usage)||!integer(usage.prompt_tokens)||!integer(usage.completion_tokens)||!integer(usage.total_tokens)||BigInt(usage.prompt_tokens)+BigInt(usage.completion_tokens)!==BigInt(usage.total_tokens))return {billing:{price:p,reason:'MISSING_OR_INVALID_PRICE_USAGE'}}
 try{return {costMicros:tokenCost(usage.prompt_tokens,usage.completion_tokens,p),billing:{price:p,usage:{prompt_tokens:usage.prompt_tokens,completion_tokens:usage.completion_tokens,total_tokens:usage.total_tokens},reason:'fixture-token-usage'}}}catch{return {billing:{price:p,reason:'COST_OVERFLOW'}}}
}

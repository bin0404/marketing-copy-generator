// Author: 李斌. All live HTTP is gated on an explicit operator switch and server-only credentials.
import { ProviderError, type Provider, type ProviderResult } from './engine.ts'
import { textQuote, usageCost, type Pricing, type Quote } from './costs.ts'
import { hash } from './policy.ts'
import { object, type GenerationInput } from './policy.ts'
export type HTTP = (url:string,init:RequestInit)=>Promise<Response>
export async function providerJSON(http:HTTP,url:string,init:RequestInit,timeout:number) {
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),timeout)
  try {
    const response=await http(url,{...init,signal:abort.signal,redirect:'error'})
    if(!response.ok) throw new ProviderError(`PROVIDER_HTTP_${response.status}`, init.method==='POST' && (response.status>=500 || response.status===408))
    const reader=response.body?.getReader(); if(!reader) throw new ProviderError('PROVIDER_EMPTY',init.method==='POST')
    const chunks:Uint8Array[]=[];let size=0
    for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>2_000_000){await reader.cancel();throw new Error('LIMIT')};chunks.push(value)}
    return JSON.parse(Buffer.concat(chunks).toString('utf8')) as unknown
  }catch(error){if(error instanceof ProviderError)throw error;throw new ProviderError('PROVIDER_NETWORK_OR_RESPONSE',init.method==='POST')}
  finally{clearTimeout(timer)}
}
// APIMart only has a prompt slot: serialize the same flat brief without replacing natural language.
export function imagePrompt(input:GenerationInput) {
  const {kind: _kind, count: _count, referenceIds: _refs, size: _size, resolution: _resolution, ...brief}=input
  return Object.keys(brief).length===1 ? input.prompt : JSON.stringify(brief)
}
export type APIMartConfig={key?:string;live:boolean;model?:string;timeout?:number;unitBudgetMicros:number;costUnit:'USD'|'unknown'}
export class APIMart implements Provider {
  name='apimart'; unitBudgetMicros:number
  readonly config:APIMartConfig; readonly http:HTTP; readonly injected:boolean
  constructor(config:APIMartConfig,http:HTTP=fetch){this.config=structuredClone(config);this.http=http;this.injected=http!==fetch;this.unitBudgetMicros=config.unitBudgetMicros}
  enabled(){return this.injected && this.config.live && !!this.config.key && ['seedream-4-5','seedream-4.5','Seedream-4.5'].includes(this.config.model??'seedream-4-5') && this.unitBudgetMicros>0}
  quote(input:GenerationInput,count:number):Quote {
    if(!this.injected||!Number.isSafeInteger(this.unitBudgetMicros)||this.unitBudgetMicros<=0||!Number.isSafeInteger(this.unitBudgetMicros*count))throw new ProviderError('PRICE_UNCONFIGURED')
    return {micros:this.unitBudgetMicros*count,price:{version:'apimart-injected-fixture-only',currency:this.config.costUnit,unitMicros:this.unitBudgetMicros},requestDigest:hash(JSON.stringify({input,count}))}
  }
  maxBatch(input:GenerationInput){return input.referenceIds?.length ? 15-input.referenceIds.length : 1}
  async submit(input:GenerationInput,count:number,references:string[]):Promise<ProviderResult>{
    if(!count)return {state:'completed',outputs:[],costMicros:0}
    if(!this.enabled())throw new ProviderError('PROVIDER_NOT_CONFIGURED')
    if(!Number.isInteger(count)||count<1||count+references.length>15||count>9||(!references.length&&count!==1))throw new ProviderError('PROVIDER_BATCH')
    const data=await providerJSON(this.http,'https://api.apimart.ai/v1/images/generations',{method:'POST',headers:{Authorization:`Bearer ${this.config.key}`,'Content-Type':'application/json'},body:JSON.stringify({model:this.config.model??'seedream-4-5',prompt:imagePrompt(input),size:input.size??'1:1',resolution:input.resolution??'2K',n:count,...(references.length?{image_urls:references}:{})})},this.config.timeout??60000)
    if(!object(data)||data.code!==200||!Array.isArray(data.data)||data.data.length!==1||!object(data.data[0])||typeof data.data[0].task_id!=='string'||!/^[\w-]{1,200}$/.test(data.data[0].task_id))throw new ProviderError('SUBMISSION_RESPONSE_UNKNOWN',true)
    return {state:'pending',id:data.data[0].task_id}
  }
  async poll(id:string):Promise<ProviderResult>{
    if(!this.enabled())throw new ProviderError('PROVIDER_NOT_CONFIGURED')
    if(!/^[\w-]{1,200}$/.test(id))throw new ProviderError('PROVIDER_TASK_ID')
    const body=await providerJSON(this.http,`https://api.apimart.ai/v1/tasks/${encodeURIComponent(id)}`,{method:'GET',headers:{Authorization:`Bearer ${this.config.key}`}},this.config.timeout??30000)
    if(!object(body)||body.code!==200||!object(body.data))throw new ProviderError('PROVIDER_RESPONSE')
    const d=body.data
    if(d.id!==undefined&&d.id!==id)throw new ProviderError('PROVIDER_TASK_MISMATCH')
    const cost=this.injected&&this.config.costUnit==='USD'&&typeof d.cost==='number'&&Number.isFinite(d.cost)&&d.cost>=0?Math.ceil(d.cost*1e6):undefined
    const credits=typeof d.credits_cost==='number'&&Number.isFinite(d.credits_cost)&&d.credits_cost>=0?d.credits_cost:undefined
    if(['pending','processing','submitted'].includes(String(d.status)))return {state:'pending',id}
    if(['failed','cancelled','canceled'].includes(String(d.status)))return {state:'failed',id,costMicros:cost,credits,error:object(d.error)&&/moderat|safety|content/i.test(String(d.error.code))?'CONTENT_REJECTED':'PROVIDER_FAILED'}
    if(d.status!=='completed'||!object(d.result)||!Array.isArray(d.result.images))throw new ProviderError('PROVIDER_RESPONSE')
    const outputs=d.result.images.flatMap(item=>{
      if(!object(item)||!Array.isArray(item.url)||!item.url.every(url=>typeof url==='string'))throw new ProviderError('PROVIDER_IMAGE_RESPONSE')
      return item.url.map(url=>({url,expiresAt:item.expires_at??null}))
    })
    return {state:'completed',id,outputs,costMicros:cost,credits}
  }
}
type DeepSeekConfig = {key?:string;live:boolean;unitBudgetMicros:number;model?:string;timeout?:number;pricing?:Pricing}
export class DeepSeek implements Provider {
  name='deepseek';unitBudgetMicros:number
  readonly config:DeepSeekConfig; readonly http:HTTP; readonly injected:boolean
  constructor(config:DeepSeekConfig,http:HTTP=fetch){this.config=structuredClone(config);this.http=http;this.injected=http!==fetch;this.unitBudgetMicros=config.unitBudgetMicros}
  enabled(){return this.injected&&this.config.live&&!!this.config.key&&this.unitBudgetMicros>0}
  maxBatch(){return 1}
  requestBody(input:GenerationInput,count:number) {
    const instruction=input.kind==='solution'?'Return JSON {title,paragraphs:string[],tags:string[],strategies:[{id,kind:hero|traffic|promo|convert,label,title,facts:string[],actions:string[],confidence:高|中|低}]}. Use only the supplied sales facts.':'Return JSON {title:string,paragraphs:string[],tags:string[],platform:string}. Follow the requested platform and full user brief. Do not invent product claims.'
    return {model:this.config.model??'deepseek-flash',messages:[{role:'system',content:instruction+' All user brief fields are peers, including the complete prompt. Do not silently override or discard any field. targetPlatform/batchVersion identify this output within the original batch, not replacements for user requirements. If requirements conflict, return JSON {conflicts:string[]} describing the conflicts instead of inventing precedence.'},{role:'user',content:JSON.stringify({...input,deliveryCount:count})}],response_format:{type:'json_object'},max_tokens:this.config.pricing?.maxOutputTokens??4000,stream:false}
  }
  quote(input:GenerationInput,count:number):Quote { return textQuote(this.requestBody(input,count),this.config.pricing) }
  async submit(input:GenerationInput,count:number):Promise<ProviderResult>{
    if(!this.enabled())throw new ProviderError('PROVIDER_NOT_CONFIGURED')
    const body=this.requestBody(input,count)
    if(this.config.pricing)this.quote(input,count)
    const data=await providerJSON(this.http,'https://api.deepseek.com/chat/completions',{method:'POST',headers:{Authorization:`Bearer ${this.config.key}`,'Content-Type':'application/json'},body:JSON.stringify(body)},this.config.timeout??90000)
    const billed=usageCost(data,this.config.pricing)
    try{
      if(!object(data)||!Array.isArray(data.choices)||!object(data.choices[0])||!object(data.choices[0].message)||data.choices[0].finish_reason!=='stop')throw Error()
      const v:unknown=JSON.parse(String(data.choices[0].message.content))
      if(object(v)&&Array.isArray(v.conflicts)&&v.conflicts.length&&v.conflicts.every(x=>typeof x==='string'&&x.trim()))return {...billed,state:'failed',error:`创作要求冲突，请确认后重试：${v.conflicts.join('；').slice(0,1000)}`}
      if(!object(v)||typeof v.title!=='string'||!v.title.trim()||!Array.isArray(v.paragraphs)||!v.paragraphs.length||!v.paragraphs.every(x=>typeof x==='string')||!Array.isArray(v.tags)||!v.tags.every(x=>typeof x==='string'))throw Error()
      if(input.kind==='solution'&&(!Array.isArray(v.strategies)||!v.strategies.length||v.strategies.some(x=>!object(x)||!['hero','traffic','promo','convert'].includes(String(x.kind))||!['高','中','低'].includes(String(x.confidence))||!['id','label','title'].every(k=>typeof x[k]==='string')||!['facts','actions'].every(k=>Array.isArray(x[k])&&(x[k] as unknown[]).every(y=>typeof y==='string')))))throw Error()
      return {...billed,state:'completed',outputs:[{...v,platform:input.targetPlatform??input.platforms?.[0]??''}]}
    }catch{ // Request reached the provider but invalid output is not a user delivery; cost remains reserved.
      return {...billed,state:'failed',error:'PROVIDER_INVALID_CONTENT'}
    }
  }
  async poll():Promise<ProviderResult>{throw new ProviderError('NOT_ASYNC')}
}

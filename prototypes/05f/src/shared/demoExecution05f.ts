// Author: 李斌. Browser-only Mock execution. Never an authorization credential or HTTP client.
import {demoCatalog05F,type DemoTier05F} from './demoIdentity05f.ts'
import {MockProvider} from '../../server/mock.ts'
export const DEMO_USAGE_KEY='yunbi-v2-demo-usage'
type Gate='copy'|'image'|'solution'
type Usage={copy:number;image:number;solution:number}
export type DemoRequest05F={key:string;kind:Gate;count:number;prompt:string}
export type DemoResult05F={id:string;state:string;outputs:any[];delivered:number;requested:number;error:null;mock:true}
const zero=():Usage=>({copy:0,image:0,solution:0})
export function demoPeriod05F(tier:DemoTier05F,now:number){const d=new Date(now+8*3600_000).toISOString();return tier==='guest'?d.slice(0,10):d.slice(0,7)}
export function createDemoExecutor05F(options:{tier:()=>DemoTier05F;revision:()=>number;storage:Pick<Storage,'getItem'|'setItem'>;now?:()=>number;provider?:MockProvider;lock?:<T>(fn:()=>Promise<T>)=>Promise<T>}) {
  const provider=options.provider??new MockProvider(),cache=new Map<string,{digest:string;revision:number;result:DemoResult05F}>()
  let serial=Promise.resolve<unknown>(undefined)
  const read=():Record<string,Usage>=>{
    const raw=options.storage.getItem(DEMO_USAGE_KEY);if(!raw)return {}
    try {const d=JSON.parse(raw);if(d.schema!==1||!d.periods||typeof d.periods!=='object')throw Error();for(const v of Object.values(d.periods) as Usage[])for(const g of ['copy','image','solution'] as const)if(!Number.isSafeInteger(v?.[g])||v[g]<0)throw Error();return d.periods}catch{throw Error('Mock 额度记录损坏，未执行；请保留记录后处理')}
  }
  const usage=()=>read()[demoPeriod05F(options.tier(),(options.now??Date.now)())]??zero()
  const run=(request:DemoRequest05F)=>{
    const tier=options.tier(),revision=options.revision()
    const task=async()=>{
      if(options.revision()!==revision||options.tier()!==tier)throw Error('演示身份已变化，Mock 操作已撤销')
      if(!['copy','image','solution'].includes(request.kind)||!Number.isSafeInteger(request.count)||request.count<1||request.count>(request.kind==='image'?9:request.kind==='solution'?1:40)||!request.key||typeof request.prompt!=='string')throw Error('Mock 请求格式不合法')
      const limit=demoCatalog05F[tier][request.kind]
      if(!limit)throw Error('当前演示身份无此权限，请先登录并确认模拟开通')
      const digest=JSON.stringify([request.kind,request.count,request.prompt]),previous=cache.get(request.key)
      if(previous){if(previous.revision!==revision)throw Error('旧身份请求不得重放');if(previous.digest!==digest)throw Error('同一 Mock 请求号不能用于不同内容');return previous.result}
      const periods=read(),period=demoPeriod05F(tier,(options.now??Date.now)()),used=periods[period]??zero()
      if(used[request.kind]+request.count>limit)throw Error('本地 Mock 演示额度不足；未扣减、未调用真实服务')
      // This class is fixed here. No configurable provider, SDK, URL or key from browser storage.
      const result=await provider.submit({kind:request.kind,prompt:request.prompt,count:request.count},request.count)
      if(options.revision()!==revision||options.tier()!==tier)throw Error('演示身份已变化，迟到结果已丢弃')
      if(result.state!=='completed'||!result.outputs?.length)throw Error('Mock 未交付成功，额度未扣减')
      const output:DemoResult05F={id:'local-mock-'+request.key,state:'completed',outputs:result.outputs,delivered:request.count,requested:request.count,error:null,mock:true}
      options.storage.setItem(DEMO_USAGE_KEY,JSON.stringify({schema:1,periods:{...periods,[period]:{...used,[request.kind]:used[request.kind]+request.count}}}))
      cache.set(request.key,{digest,revision,result:output});return output
    }
    const next=serial.then(()=>options.lock?options.lock(task):task());serial=next.catch(()=>{});return next
  }
  return {run,usage}
}

// Explicit local/test mode only. Never billed and never claimed as a live model result.
import type { Provider, ProviderResult } from './engine.ts'
import type { GenerationInput } from './policy.ts'
export class MockProvider implements Provider {
  name='mock';unitBudgetMicros=1
  enabled(){return true}
  maxBatch(input:GenerationInput){return input.kind==='image'&&input.referenceIds?.length?15-input.referenceIds.length:1}
  async submit(input:GenerationInput,count:number):Promise<ProviderResult>{
    const outputs=Array.from({length:count},()=>input.kind==='image'?{url:'https://mock.invalid/image.png'}:{title:'Mock 无付费生成结果',paragraphs:[input.prompt,'此内容仅验证服务链路，不代表真实模型效果。'],tags:['Mock'],platform:input.targetPlatform??input.platforms?.[0]??'',...(input.kind==='solution'?{strategies:[{id:'mock-strategy',kind:'hero',label:'Mock 建议',title:'验证营销链路',facts:['使用用户提交的数据'],actions:['人工复核后再发布'],confidence:'低'}]}:{})})
    return {state:'completed',outputs,costMicros:0}
  }
  async poll():Promise<ProviderResult>{throw Error('MOCK_NOT_ASYNC')}
}

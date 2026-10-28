// Author: 李斌. Disposable loopback fixture; never imported by the product.
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { Store } from '../server/database.ts'
import { Engine, ProviderError } from '../server/engine.ts'
import { MockProvider } from '../server/mock.ts'
import { AssetStore } from '../server/assets.ts'
import { createApp } from '../server/http.ts'
import type { GenerationInput } from '../server/policy.ts'
export async function startHarness(port=8797, staticDir=resolve('dist')) {
  const dir=mkdtempSync(join(tmpdir(),'05f-stage-b-')),store=new Store(join(dir,'db'))
  const fixture=readFileSync(new URL('../server/fixtures/mock.png',import.meta.url))
  const assets=new AssetStore(store,join(dir,'assets'),async()=>fixture)
  const calls:{input:GenerationInput;count:number}[]=[]
  let mode='success',delay=100,ordinal=0
  class ScriptedMock extends MockProvider {
    async submit(input:GenerationInput,count:number) {
      calls.push({input:structuredClone(input),count});ordinal++
      await new Promise(r=>setTimeout(r,delay))
      if(mode==='unknown')throw new ProviderError('MOCK_TIMEOUT',true)
      if(mode==='failed'||mode==='partial'&&input.kind==='image'&&ordinal%2===0)return {state:'failed' as const,error:'MOCK_402',costMicros:0}
      if(mode==='platform-results'&&input.kind==='copy')return {
        state:'completed' as const,costMicros:0,
        outputs:[{title:`${input.targetPlatform} 标题 ${input.batchVersion}`,paragraphs:[`${input.targetPlatform} 正文 ${input.batchVersion}\n保留行内换行  和空格`,input.prompt],tags:[`#${input.targetPlatform}`,`#版本${input.batchVersion}`]}],
      }
      return super.submit(input,count)
    }
  }
  const provider=new ScriptedMock(),engine=new Engine(store,{copy:provider,image:provider,solution:provider},assets,{enabled:true,dailyBudgetMicros:100000,userDailyBudgetMicros:100000,globalConcurrent:32,requestsPerMinute:1000})
  const users=Object.fromEntries(['free','professional','merchant'].map((tier,i)=>{
    const s=store.register(`${tier}@local.test`,'mock-password-123',`测试${tier}`,'fixture-'+i);store.grant(s.user.id,tier as 'free'|'professional'|'merchant');return [tier,s.user.id]
  }))
  const origin=`http://127.0.0.1:${port}`
  const server=createApp(store,engine,assets,{origin,staticDir})
  await new Promise<void>(r=>server.listen(port,'127.0.0.1',r))
  let running=false
  const timer=setInterval(()=>{if(running)return;running=true;void engine.recover().finally(()=>{running=false})},50)
  return {store,engine,users,calls,origin,setMode:(next:string,ms=100)=>{mode=next;delay=ms;ordinal=0},async close(){clearInterval(timer);while(running)await new Promise(r=>setTimeout(r,50));await new Promise<void>(r=>server.close(()=>r()));store.close();rmSync(dir,{recursive:true,force:true})}}
}

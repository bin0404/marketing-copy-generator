import { networkIdentity } from './network.ts'
import { assertProviderMode } from './abuse.ts'
import { resolve } from 'node:path'
import { rootLease } from './offline.ts'
import { readFileSync, mkdirSync } from 'node:fs'
import { Store } from './database.ts'
import { Engine } from './engine.ts'
import { AssetStore } from './assets.ts'
import { APIMart, DeepSeek } from './providers.ts'
import { MockProvider } from './mock.ts'
import { createApp } from './http.ts'
const env=process.env, number=(name:string,fallback=0)=>{const n=Number(env[name]??fallback);if(!Number.isSafeInteger(n)||n<0)throw Error(`Invalid ${name}`);return n}
const live=env.ENABLE_PAID_PROVIDERS==='true', mock=env.MOCK_PROVIDERS==='true'
const network=networkIdentity(env)
assertProviderMode(live,mock,env.NODE_ENV==='production')
const port=number('PORT',8787), origin=env.PUBLIC_ORIGIN??`http://127.0.0.1:${port}`,directory=resolve(env.DATA_DIR??'.data')
mkdirSync(directory,{recursive:true,mode:0o700})
const releaseRoot=rootLease(directory,'service')
process.once('exit',()=>releaseRoot())
const store=new Store(resolve(directory,'05f.sqlite'))
const image=new APIMart({key:env.APIMART_API_KEY,live,model:env.APIMART_IMAGE_MODEL??'seedream-4-5',timeout:number('APIMART_TIMEOUT_MS',60000),unitBudgetMicros:number('APIMART_IMAGE_RESERVE_MICRO_USD'),costUnit:env.APIMART_COST_UNIT==='USD'?'USD':'unknown'})
const copy=new DeepSeek({key:env.DEEPSEEK_API_KEY,live,model:env.DEEPSEEK_MODEL??'deepseek-flash',unitBudgetMicros:number('DEEPSEEK_OUTPUT_RESERVE_MICRO_USD')})
const assets=new AssetStore(store,resolve(directory,'assets'),mock?async()=>readFileSync(new URL('./fixtures/mock.png',import.meta.url)):undefined,{ownerBytes:number('ASSET_OWNER_MAX_BYTES',500*1024*1024),globalBytes:number('ASSET_GLOBAL_MAX_BYTES',5*1024*1024*1024)})
const engine=new Engine(store,mock?{image:new MockProvider(),copy:new MockProvider(),solution:new MockProvider()}:{image,copy,solution:copy},{references:(o,ids)=>assets.references(o,ids),retain:(o,j,s,r)=>assets.retain(o,j,s,r)},{enabled:mock||live,dailyBudgetMicros:number('DAILY_PROVIDER_BUDGET_MICRO_USD',mock?100000:0),userDailyBudgetMicros:number('USER_DAILY_BUDGET_MICRO_USD',mock?10000:0),monthlyBudgetMicros:number('MONTHLY_PROVIDER_BUDGET_MICRO_USD',mock?100000:0),lifetimeBudgetMicros:number('LIFETIME_PROVIDER_BUDGET_MICRO_USD',mock?100000:0),userMonthlyBudgetMicros:number('USER_MONTHLY_BUDGET_MICRO_USD',mock?10000:0),userLifetimeBudgetMicros:number('USER_LIFETIME_BUDGET_MICRO_USD',mock?10000:0),globalConcurrent:number('PROVIDER_CONCURRENCY',4),requestsPerMinute:number('PROVIDER_REQUESTS_PER_MINUTE',30)})
const server=createApp(store,engine,assets,{origin,staticDir:resolve('dist'),network})
let running:Promise<void>|undefined,stopping=false
const tick=()=>{if(running||stopping)return;running=(async()=>{try{await engine.recover()}catch{console.error('05F worker recovery failed; no supplier details logged')}finally{running=undefined}})()}
const timer=setInterval(tick,2000)
server.listen(port,'127.0.0.1',()=>{console.log(`05F ${mock?'MOCK — no paid calls':live?'LIVE enabled':'providers disabled'} listening on ${origin}`);tick()})
for(const signal of ['SIGINT','SIGTERM'] as const)process.on(signal,()=>{
 if(stopping)return;stopping=true;clearInterval(timer)
 console.log('05F stopping admission; draining requests and worker before closing SQLite')
 void (async()=>{await new Promise<void>(r=>server.close(()=>r()));await running;store.close();console.log('05F drained; SQLite closed; offline root released');process.exit(0)})()
})

import { configuration } from './config.ts'
import { CloudBaseStore, SqliteStore } from './stores.ts'
import { Quota } from './quota.ts'
import { createDeepSeek } from './deepseek.ts'
import { createApp } from './app.ts'
const config=configuration()
const store=config.cloudbaseEnv ? new CloudBaseStore(config.cloudbaseEnv) : new SqliteStore(config.quotaPath)
const server=createApp(config,new Quota(store,config),createDeepSeek(config.apiKey))
server.listen(config.port,config.production?'0.0.0.0':'127.0.0.1',()=>console.log(JSON.stringify({event:'listening',port:config.port,generationEnabled:config.enabled})))
for(const signal of ['SIGINT','SIGTERM'] as const) process.on(signal,()=> {
  server.close(()=>{if(store instanceof SqliteStore) store.close(); process.exit(0)})
  setTimeout(()=>process.exit(1),30000).unref()
})

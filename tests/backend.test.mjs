import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { once } from 'node:events'
import { createDeepSeek, DEEPSEEK_URL, MODEL } from '../server/deepseek.ts'
import { copyInput, imageInput } from '../server/validation.ts'
import { configuration } from '../server/config.ts'
import { SqliteStore, CloudBaseStore } from '../server/stores.ts'
import { emptyState, Quota } from '../server/quota.ts'
import { createApp } from '../server/app.ts'
import { charCount } from '../src/lib/format.ts'

const input = () => copyInput({action:'all',topic:'茶饮上新',keywords:['乌龙'],audience:'办公室人群',goal:'新品推广',style:'温暖',notes:'请以真实信息为准',minLen:10,maxLen:30,tags:['茶饮','新品'],title:'原有标题',body:'原有正文介绍这杯茶饮。'})
const output = {title:'了解茶饮新品',body:'了解乌龙茶饮，按需选择。'}
/** @param {unknown} result @param {string} [finish] */
const response = (result,finish='stop') => new Response(JSON.stringify({choices:[{finish_reason:finish,message:{content:JSON.stringify(result)}}]}),{headers:{'content-type':'application/json'}})
const dummyKey='test-only-provider-credential'

test('copy input validates all five actions, tags and legal boundaries',()=> {
  for(const action of ['all','title','body','expand','shrink']) assert.equal(copyInput({...input(),action}).action,action)
  for(const [minLen,maxLen] of [[10,10],[10,300],[300,300]]) assert.equal(copyInput({...input(),minLen,maxLen}).maxLen,maxLen)
  assert.deepEqual(copyInput({...input(),tags:[]}).tags,[])
  for(const change of [{minLen:9},{maxLen:301},{minLen:20,maxLen:10},{minLen:'10'},{maxLen:12.5},{topic:''},{keywords:Array(11).fill('a')},{tags:Array(31).fill('a')},{notes:'x'.repeat(1001)},{topic:'x\u200b'},{action:'bad'}]) assert.throws(()=>copyInput({...input(),...change}))
  assert.throws(()=>copyInput({...input(),action:'expand',body:'一'.repeat(30)}))
  assert.throws(()=>copyInput({...input(),action:'shrink',body:'一'.repeat(10)}))
})

test('image contract accepts only integer counts 0–9 and supported UI choices',()=> {
  const base={topic:'茶',title:'茶',body:'最终编辑文案',style:'手绘水彩',ratio:'3:4'}
  for(let count=0;count<=9;count++) assert.equal(imageInput({...base,count}).count,count)
  for(const count of [-1,10,0.5,'1',null]) assert.throws(()=>imageInput({...base,count}))
  assert.throws(()=>imageInput({...base,count:1,body:''}))
  assert.throws(()=>imageInput({...base,count:1,ratio:'2:1'}))
  assert.throws(()=>imageInput({...base,count:1,style:'unknown'}))
  assert.equal(imageInput({...base,count:0,body:''}).count,0)
})

test('DeepSeek adapter uses fixed official endpoint/model, server auth and strict JSON contract',async()=> {
  let calls=0
  const generate=createDeepSeek(dummyKey,async(url,init)=> {
    calls++;assert.equal(url,DEEPSEEK_URL);assert.equal(init?.redirect,'error')
    assert.equal(new Headers(init?.headers).get('authorization'),`Bearer ${dummyKey}`)
    const payload=JSON.parse(String(init?.body));assert.equal(payload.model,MODEL);assert.equal(payload.stream,false);assert.deepEqual(payload.thinking,{type:'disabled'})
    assert.equal(payload.response_format.type,'json_object');assert.equal(payload.max_tokens,1200)
    assert.match(payload.messages[0].content,/禁止编造/)
    return response(output)
  })
  const result=await generate(input())
  assert.equal(result.fullText,`${output.title}\n\n${output.body}\n\n#茶饮 #新品`)
  assert.equal(calls,1)
  assert.equal((await generate({...input(),tags:[]})).fullText,`${output.title}\n\n${output.body}`)
})

test('title-only preserves body; body-only preserves user title',async()=> {
  const generate=createDeepSeek(dummyKey,async()=>response(output))
  assert.equal((await generate({...input(),action:'title'})).body,input().body)
  assert.equal((await generate({...input(),action:'body'})).title,input().title)
})

test('actual Unicode character boundaries enforced, including exact 10 and 300',async()=> {
  for(const length of [10,300]) {
    const body='茶'.repeat(length-1)+'😀'
    const result=await createDeepSeek(dummyKey,async()=>response({...output,body}))({...input(),minLen:length,maxLen:length})
    assert.equal(charCount(result.body),length)
  }
  for(const body of ['太短','茶'.repeat(301)]) {
    let calls=0
    await assert.rejects(createDeepSeek(dummyKey,async()=>{calls++;return response({...output,body})})(input()),{code:'OUTPUT_LENGTH'})
    assert.equal(calls,1,'no automatic paid repair request')
  }
})

test('tight 10–10 range selects a safe model-generated alternative in one API request', async () => {
  let calls=0
  const topic='社区读书交流活动'
  const alternate='欢迎参加社区读书活动'
  assert.equal(charCount(alternate),10)
  const generate=createDeepSeek(dummyKey,async(_url,init)=> {
    calls++
    const payload=JSON.parse(String(init?.body))
    assert.match(payload.messages[0].content,/bodyCandidates/)
    assert.equal(payload.model,MODEL)
    return response({
      title:topic,
      body:'欢迎了解社区读书交流活动，共读分享。',
      bodyCandidates:['简短欢迎','保证见效欢迎参加活动',alternate],
    })
  })
  const result=await generate({...input(),topic,keywords:['阅读','交流','分享'],minLen:10,maxLen:10})
  assert.equal(calls,1,'no second paid request to repair length')
  assert.equal(result.body,alternate)
  assert.equal(charCount(result.body),10)
  assert.equal(result.title,topic)
  assert.equal(result.fullText,topic+'\n\n'+alternate+'\n\n#茶饮 #新品')
})

test('tight-range alternatives remain optional and never override safety checks',async()=> {
  let calls=0
  const run=createDeepSeek(dummyKey,async()=> {
    calls++
    return response({
      title:'读书活动',
      body:'欢迎了解社区读书交流活动，共读分享。',
      bodyCandidates:['欢迎参加活动','无效选项'],
    })
  })
  await assert.rejects(run({...input(),topic:'社区读书交流活动',minLen:10,maxLen:10}),{code:'OUTPUT_LENGTH'})
  assert.equal(calls,1,'invalid candidates must fail closed without retries')
})

test('10-character alternatives work for body-only without overwriting the title',async()=> {
  const prior='原有标题请保留'
  const generate=createDeepSeek(dummyKey,async()=>response({
    title:'模型给出的标题应该忽略',
    body:'欢迎了解社区读书交流活动，共读分享。',
    bodyCandidates:['欢迎参加社区读书活动'],
  }))
  const result=await generate({...input(),action:'body',title:prior,topic:'社区读书交流活动',minLen:10,maxLen:10})
  assert.equal(result.title,prior)
  assert.equal(result.body,'欢迎参加社区读书活动')
})

test('real 8-character Chinese samples can be punctuated to exactly 10 with one response', async () => {
  let calls=0
  const original='读书交流分享阅读'
  const result=await createDeepSeek(dummyKey,async()=> {
    calls++
    return response({
      title:'社区读书交流等你来', body:original,
      bodyCandidates:[original,'社区读书交流分享','阅读交流分享好书'],
    })
  })({...input(),topic:'社区读书交流活动',minLen:10,maxLen:10})
  assert.equal(calls,1,'local punctuation must not trigger provider retries')
  assert.equal(result.body,'读书交流，分享阅读。')
  assert.equal(charCount(result.body),10)
  assert.equal(result.body.replace(/[，。]/gu,''),original,'every original model character is preserved')
})

test('valid AI copy always outranks local punctuation formatting',async()=> {
  const exact='欢迎一起阅读交流好书'
  assert.equal(charCount(exact),10)
  const result=await createDeepSeek(dummyKey,async()=>response({
    title:'关于社区读书',
    body:'社区读书交流分享',
    bodyCandidates:['阅读交流分享好书', exact],
  }))({...input(),minLen:10,maxLen:10})
  assert.equal(result.body,exact)
})

test('short-copy formatting rejects non-Chinese text and large gaps without paid retry',async()=> {
  let calls=0
  const generate=createDeepSeek(dummyKey,async()=>{calls++;return response({
    title:'读书活动',body:'校园读书交流',bodyCandidates:['LearnNow','读书活动'],
  })})
  await assert.rejects(generate({...input(),minLen:10,maxLen:10}),{code:'OUTPUT_LENGTH'})
  assert.equal(calls,1)
})

test('expand/shrink enforce directional change and user range',async()=> {
  const source={...input(),body:'茶'.repeat(20)}
  for(const [action,length] of [['expand',25],['shrink',15]]) {
    const result=await createDeepSeek(dummyKey,async()=>response({...output,body:'茶'.repeat(Number(length))}))({...source,action:/** @type {'expand'|'shrink'} */(action)})
    assert.equal(charCount(result.body),length)
  }
  await assert.rejects(createDeepSeek(dummyKey,async()=>response({...output,body:source.body}))({...source,action:'expand'}),{code:'OUTPUT_LENGTH'})
  await assert.rejects(createDeepSeek(dummyKey,async()=>response({...output,body:source.body}))({...source,action:'shrink'}),{code:'OUTPUT_LENGTH'})
})

test('malformed, multiple title lines, unfinished and unsupported claims are rejected',async()=> {
  for(const value of [{...output,title:'第一行\n第二行'},{body:output.body},{...output,title:'茶'.repeat(81)},{...output,body:'了解新品，销量100万。'},{...output,body:'了解新品，保证见效请购买。'}]) {
    await assert.rejects(createDeepSeek(dummyKey,async()=>response(value))(input()))
  }
  await assert.rejects(createDeepSeek(dummyKey,async()=>response(output,'length'))(input()),{code:'INVALID_OUTPUT'})
  await assert.rejects(createDeepSeek(dummyKey,async()=>new Response('not-json'))(input()),{code:'INVALID_OUTPUT'})
  await assert.rejects(createDeepSeek(dummyKey,async()=>new Response('x'.repeat(70000)))(input()),{code:'INVALID_OUTPUT'})
})

test('provider failures are sanitized, bounded and never retried or switched',async()=> {
  for(const status of [401,429,500]) {
    let calls=0
    await assert.rejects(createDeepSeek(dummyKey,async()=>{calls++;return new Response('secret upstream content',{status})})(input()),/** @param {any} error */ error=> {
      assert.equal(error.code,'PROVIDER_ERROR');assert.doesNotMatch(error.message,/secret/);return true
    })
    assert.equal(calls,1)
  }
  const slow=/** @type {typeof fetch} */((_url,init)=>new Promise((_resolve,reject)=>init?.signal?.addEventListener('abort',()=>reject(new Error('aborted')))))
  await assert.rejects(createDeepSeek(dummyKey,slow,10)(input()),{code:'PROVIDER_TIMEOUT'})
})

test('durable quotas survive reopening, cap concurrency and do not refund failed attempts',async()=> {
  const dir=await mkdtemp(join(tmpdir(),'mcg-quota-'));const file=join(dir,'quota.sqlite')
  let store=new SqliteStore(file)
  try {
    let quota=new Quota(store,{daily:2,rpm:5,concurrency:1})
    const now=Date.now();const id=await quota.reserve(now)
    await assert.rejects(quota.reserve(now),{code:'BUSY'})
    await quota.release(id);store.close();store=new SqliteStore(file);quota=new Quota(store,{daily:2,rpm:5,concurrency:1})
    await quota.release(await quota.reserve(now))
    await assert.rejects(quota.reserve(now),{code:'DAILY_QUOTA'})
    await quota.release(await quota.reserve(now+86400000))
  } finally {store.close();await rm(dir,{recursive:true,force:true})}
})

test('rate, login throttles, stale leases and shared emergency switch',async()=> {
  const store=new SqliteStore(':memory:')
  try {
    const quota=new Quota(store,{daily:100,rpm:1,concurrency:1});const now=Date.now()
    await quota.reserve(now)
    await assert.rejects(quota.reserve(now),{code:'RATE_LIMIT'})
    await quota.reserve(now+120001)
    for(let i=0;i<20;i++) await quota.login(now)
    await assert.rejects(quota.login(now),{code:'LOGIN_LIMIT'})
    await quota.login(now+60000)
    store.enabled=async()=>false
    await assert.rejects(quota.reserve(now+180000),{code:'GENERATION_DISABLED'})
  } finally {store.close()}
})

test('CloudBase store uses transaction state and fails closed on missing/corrupt data',async()=> {
  const store=Object.create(CloudBaseStore.prototype)
  let state=emptyState();let commits=0
  store.db={runTransaction:async(/** @type {Function} */ callback)=>callback({collection:()=>({doc:()=>({get:async()=>({data:[{state}]}),set:async(/** @type {{state: import('../server/quota.ts').State}} */ value)=>{state=value.state;commits++}})})}),collection:()=>({doc:()=>({get:async()=>({data:[{enabled:false}]})})})}
  assert.equal(await store.enabled(),false)
  assert.equal(await store.change('copy',(/** @type {import('../server/quota.ts').State} */ old)=>({state:{...old,used:1},value:'reserved'})),'reserved')
  assert.equal(commits,1);assert.equal(state.used,1)
  store.db.runTransaction=async(/** @type {Function} */ callback)=>callback({collection:()=>({doc:()=>({get:async()=>({data:[]})})})})
  await assert.rejects(store.change('copy',()=>{throw new Error('must not initialize missing document')}),/Invalid quota state/)
})

test('production configuration requires HTTPS, strong private access and durable store',()=> {
  assert.throws(()=>configuration({NODE_ENV:'production'}))
  assert.throws(()=>configuration({ADMIN_ACCESS_TOKEN:'short'}))
  assert.throws(()=>configuration({COPY_CONCURRENCY:'0'}))
  const c=configuration({NODE_ENV:'production',ADMIN_ACCESS_TOKEN:'t'.repeat(40),APP_ORIGIN:'https://example.cn',CLOUDBASE_ENV_ID:'test-env'})
  assert.equal(c.enabled,false);assert.equal(c.modelVerified,false)
})

test('HTTP auth/CSRF/limits/disabled images/kill switch and no credentials in responses',async()=> {
  const store=new SqliteStore(':memory:')
  const config=configuration({ADMIN_ACCESS_TOKEN:'test-access-'.repeat(4),AI_GENERATION_ENABLED:'true',DEEPSEEK_MODEL_VERIFIED:'true',DEEPSEEK_API_KEY:dummyKey})
  let calls=0
  const provider=createDeepSeek(dummyKey,async()=>{calls++;return response(output)})
  const app=createApp(config,new Quota(store,config),provider)
  app.listen(0,'127.0.0.1');await once(app,'listening')
  const address=/** @type {import('node:net').AddressInfo} */(app.address());const base=`http://127.0.0.1:${address.port}`
  let cookie=''
  /** @param {string} path @param {unknown} data @param {Record<string,string>} [extra] */
  const post=(path,data,extra={})=>fetch(base+path,{method:'POST',headers:{origin:config.origin,'content-type':'application/json','x-mcg-request':'1',cookie,...extra},body:JSON.stringify(data)})
  try {
    assert.equal((await post('/api/copy/generate',input())).status,401)
    assert.equal((await post('/api/session',{token:config.accessToken},{origin:'https://evil.invalid'})).status,403)
    assert.equal((await post('/api/session',{token:'wrong'})).status,401)
    const login=await post('/api/session',{token:config.accessToken});assert.equal(login.status,200)
    assert.match(login.headers.get('set-cookie')??'',/HttpOnly; SameSite=Strict/)
    cookie=(login.headers.get('set-cookie')??'').split(';')[0]
    const status=await (await fetch(base+'/api/status',{headers:{cookie}})).json();assert.equal(status.authenticated,true)
    const good=await post('/api/copy/generate',input());assert.equal(good.status,200);assert.equal(calls,1)
    assert.doesNotMatch(await good.text(),/test-only-provider|test-access/)
    assert.equal((await post('/api/copy/generate',{...input(),maxLen:301})).status,400)
    assert.equal((await post('/api/copy/generate',input(),{'x-mcg-request':''})).status,403)
    assert.equal((await post('/api/copy/generate',{notes:'x'.repeat(17000)})).status,413)
    for(let count=0;count<=9;count++) {
      const result=await post('/api/images/generate',{topic:'茶',body:'最终编辑正文',style:'手绘水彩',ratio:'1:1',count})
      assert.equal(result.status,count===0?200:503)
      if(!count) assert.deepEqual(await result.json(),{images:[]})
    }
    assert.equal(calls,1,'no image operation called a paid text model')
    config.enabled=false;assert.equal((await post('/api/copy/generate',input())).status,503);assert.equal(calls,1)
    const logout=await post('/api/logout',{});assert.match(logout.headers.get('set-cookie')??'',/Max-Age=0/)
    cookie+='tampered';assert.equal((await post('/api/copy/generate',input())).status,401)
    assert.equal((await fetch(base+'/.env.local')).status,404)
  } finally {app.closeAllConnections();await new Promise(resolve=>app.close(resolve));store.close()}
})

test('simultaneous reservations across two store connections cannot exceed shared concurrency',async()=> {
  const dir=await mkdtemp(join(tmpdir(),'mcg-concurrent-'));const file=join(dir,'quota.sqlite')
  const a=new SqliteStore(file);const b=new SqliteStore(file)
  try {
    const qa=new Quota(a,{daily:100,rpm:100,concurrency:1});const qb=new Quota(b,{daily:100,rpm:100,concurrency:1})
    const results=await Promise.allSettled([qa.reserve(),qb.reserve(),qa.reserve(),qb.reserve()])
    assert.equal(results.filter(r=>r.status==='fulfilled').length,1)
    assert.equal(results.filter(r=>r.status==='rejected' && r.reason.code==='BUSY').length,3)
  } finally {a.close();b.close();await rm(dir,{recursive:true,force:true})}
})

test('missing model approval and unavailable quota storage prevent all provider calls',async()=> {
  const store=new SqliteStore(':memory:')
  const config=configuration({ADMIN_ACCESS_TOKEN:'test-access-'.repeat(4),AI_GENERATION_ENABLED:'true',DEEPSEEK_API_KEY:dummyKey})
  let calls=0
  const app=createApp(config,new Quota(store,config),createDeepSeek(dummyKey,async()=>{calls++;return response(output)}))
  app.listen(0,'127.0.0.1');await once(app,'listening')
  const port=/** @type {import('node:net').AddressInfo} */(app.address()).port
  const base=`http://127.0.0.1:${port}`
  const headers={origin:config.origin,'content-type':'application/json','x-mcg-request':'1',cookie:''}
  try {
    const login=await fetch(base+'/api/session',{method:'POST',headers,body:JSON.stringify({token:config.accessToken})})
    headers.cookie=(login.headers.get('set-cookie')??'').split(';')[0]
    const send=()=>fetch(base+'/api/copy/generate',{method:'POST',headers,body:JSON.stringify(input())})
    assert.equal((await send()).status,503)
    config.modelVerified=true;store.enabled=async()=>{throw new Error('private-sdk-details')}
    const failure=await send();assert.equal(failure.status,503);assert.doesNotMatch(await failure.text(),/private-sdk-details/)
    assert.equal(calls,0)
  } finally {app.closeAllConnections();await new Promise(resolve=>app.close(resolve));store.close()}
})

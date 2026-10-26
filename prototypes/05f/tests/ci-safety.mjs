// Author: 李斌. Test-runner boundary only; never imported by product code.
import assert from 'node:assert/strict'
export const suites=[['stage-b-e2e','e2e-results.json',24],['pr17-results-e2e','results.json',23],['stage-b-links','results.json',4],['c01-browser','results.json',4],['demo-identity-e2e','results.json',20],['demo-flow-e2e','results.json',22]]
export function safeEnvironment(source=process.env){
 const env={};for(const name of ['PATH','HOME','TMPDIR','TMP','TEMP','LANG','LC_ALL','CI','PLAYWRIGHT_BROWSERS_PATH','CHROME_EXECUTABLE'])if(source[name])env[name]=source[name]
 return {...env,ENABLE_PAID_PROVIDERS:'false',MOCK_PROVIDERS:'true',CONTACT_VERIFICATION_REQUIRED:'true',DAILY_PROVIDER_BUDGET_MICRO_USD:'0',USER_DAILY_BUDGET_MICRO_USD:'0',MONTHLY_PROVIDER_BUDGET_MICRO_USD:'0',LIFETIME_PROVIDER_BUDGET_MICRO_USD:'0',USER_MONTHLY_BUDGET_MICRO_USD:'0',USER_LIFETIME_BUDGET_MICRO_USD:'0'}
}
export function allowedConnection(args){
 const first=Array.isArray(args[0])?args[0][0]:args[0]
 if(typeof first==='string'&&!/^\d+$/.test(first))return first.startsWith('/') // local Unix IPC, no remote sockets
 const host=typeof first==='object'&&first?first.host:typeof args[1]==='string'?args[1]:undefined
 if(typeof first==='object'&&first?.path)return String(first.path).startsWith('/')
 return host===undefined||['127.0.0.1','localhost','::1','[::1]'].includes(host)
}
export function summary(name,data,expected){
 assert.equal(data.results.length,expected,`${name}: missing/extra checks`)
 assert.ok(data.results.every(x=>x.status==='PASS'),`${name}: non-PASS result`)
 assert.deepEqual(data.errors,[],`${name}: page errors`)
 if(name==='pr17-results-e2e'){assert.equal(data.clipboard.length,43);assert.ok(data.clipboard.every(x=>x.expected===x.actual),'clipboard mismatch')}
 // Never export raw network, server/session records, cookies, prompts or failure objects.
 return {suite:name,passed:expected,pageErrors:0,...(name==='pr17-results-e2e'?{clipboardPassed:43}:{})}
}

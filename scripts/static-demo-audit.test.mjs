// Author: 李斌. Synthetic negative controls; no environment secret values read.
import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {buildEnvironment,checkCredentialIsolation,inspectBytes} from './static-demo-audit-lib.mjs'
const scan=(name,value)=>inspectBytes(name,Buffer.from(value)).findings
for(const [label,fn]of [
 ['only whitelisted build environment survives',()=>{const e=buildEnvironment({PATH:'/synthetic',APIMART_API_KEY:'synthetic-only',VITE_SECRET:'synthetic-only',VITE_05F_SERVER:'true',FIGMA_PUBLIC_URL:'https://example.invalid',NODE_OPTIONS:'untrusted',HTTPS_PROXY:'https://example.invalid'});assert.equal(e.VITE_05F_SERVER,'false');assert.equal(e.ENABLE_PAID_PROVIDERS,'false');for(const k of ['APIMART_API_KEY','VITE_SECRET','FIGMA_PUBLIC_URL','NODE_OPTIONS','HTTPS_PROXY'])assert.ok(!(k in e))}],
 ['env and database file names rejected',()=>{assert.ok(scan('.env','nothing').includes('UNEXPECTED_FILE'));assert.ok(scan('assets/cache.sqlite','SQLite format 3\0').includes('SQLITE'))}],
 ['source maps and private paths rejected',()=>{assert.ok(scan('assets/a.js','//# sourceMappingURL=x.map').includes('SOURCEMAP'));assert.ok(scan('assets/a.js','/Users/synthetic/work/file').includes('PERSONAL_PATH'))}],
 ['synthetic token shapes rejected',()=>{assert.ok(scan('assets/a.js','ghp_'+'a'.repeat(30)).includes('PROVIDER_CREDENTIAL'));assert.ok(scan('assets/a.js','yb05f='+'x'.repeat(24)).includes('COOKIE_VALUE'))}],
 ['private key and secret assignments rejected',()=>{assert.ok(scan('assets/a.js','-----BEGIN PRIVATE KEY-----').includes('PRIVATE_KEY'));assert.ok(scan('assets/a.js','apiKey="'+'z'.repeat(24)+'"').includes('SECRET_ASSIGNMENT'))}],
 ['real provider endpoints rejected but API label alone is not a credential',()=>{assert.ok(scan('assets/a.js','https://api.apimart.ai/v1/x').includes('PROVIDER_ENDPOINT'));assert.deepEqual(scan('assets/a.js','X-CSRF-Token /api/05f'),[])}],
 ['font and namespace references classified without networking',()=>{const r=inspectBytes('assets/a.css',Buffer.from('@import url("https://fonts.googleapis.com/css2");xmlns="http://www.w3.org/2000/svg"'));assert.deepEqual(r.findings,[]);assert.deepEqual(r.hosts,['fonts.googleapis.com','www.w3.org'])}],
 ['fixed data image is not a key',()=>assert.deepEqual(scan('assets/a.js','data:image/png;base64,'+'A'.repeat(120)),[])]
])test(label,fn)
test('polluted parent is removed from actual child environment and checked',()=>{
 const child=buildEnvironment({PATH:process.env.PATH,APIMART_API_KEY:'SYNTHETIC43',DEEPSEEK_API_KEY:'SYNTHETIC43',GITHUB_TOKEN:'SYNTHETIC43',VITE_SECRET:'SYNTHETIC43',NODE_OPTIONS:'SYNTHETIC43',ENABLE_PAID_PROVIDERS:'true'})
 const r=spawnSync(process.execPath,['--input-type=module','-e',`import {checkCredentialIsolation} from ${JSON.stringify(new URL('./static-demo-audit-lib.mjs',import.meta.url).href)}; console.log(JSON.stringify(checkCredentialIsolation(process.env,{childRuntime:true})))`],{env:child,encoding:'utf8'})
 assert.equal(r.status,0);const evidence=JSON.parse(r.stdout);assert.equal(evidence.credentialsForwarded,false);assert.equal(evidence.credentialIsolationChecked,true)
})
test('isolation assertion fails closed on a reintroduced key or enabled service',()=>{
 assert.throws(()=>checkCredentialIsolation({...buildEnvironment(),UNKNOWN_CREDENTIAL:'SYNTHETIC43'}),/UNEXPECTED_CHILD_ENVIRONMENT_NAME/)
 for(const key of ['VITE_05F_SERVER','ENABLE_PAID_PROVIDERS'])assert.throws(()=>checkCredentialIsolation({...buildEnvironment(),[key]:'true'}),/UNSAFE_CHILD_BUILD_FLAG/)
})

// Author: 李斌. Read-only Netlify Free static-demo config check; no deploy.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {join,resolve,relative} from 'node:path'
import {fileURLToPath} from 'node:url'

const root=resolve(fileURLToPath(new URL('../',import.meta.url)))
const toml=readFileSync(join(root,'netlify.toml'),'utf8')
const pkg=JSON.parse(readFileSync(join(root,'prototypes/05f/package.json'),'utf8'))
const block=(open,close)=>toml.split(open)[1]?.split(close)[0]??''
const build=block('[build]','[build.environment]')
const env=block('[build.environment]','[[headers]]')
const has=(text,key,value)=>text.split('\n').some(line=>line.trim()===key+' = "'+value+'"')

test('Free Netlify builds only reviewed 05F static assets, not old D',()=>{
 assert.ok(has(build,'base','prototypes/05f'))
 assert.ok(has(build,'command','pnpm build'))
 assert.ok(has(build,'publish','dist'))
 assert.equal(pkg.scripts.build,'vite build')
})
test('Node and pnpm pinned, real providers disabled and install scripts refused',()=>{
 for(const [key,value] of Object.entries({
  NODE_VERSION:'24.22.0',PNPM_FLAGS:'--frozen-lockfile --ignore-scripts',
  VITE_05F_SERVER:'false',ENABLE_PAID_PROVIDERS:'false',
  MOCK_PROVIDERS:'false',CONTACT_VERIFICATION_REQUIRED:'true'
 }))assert.ok(has(env,key,value),key)
 assert.equal(pkg.packageManager,'pnpm@10.34.7')
 assert.equal(pkg.engines.node,'24.22.0')
})
test('No SPA 200 rewrite, serverless functions or paid backend configuration',()=>{
 assert.doesNotMatch(toml,/\[\[redirects\]\]|\[functions\]|\[\[edge_functions\]\]/)
 assert.doesNotMatch(toml,/build:service|https:\/\/api\.(?:deepseek|apimart)/)
})
test('Restrictive CSP and named security headers are retained',()=>{
 const csp=toml.match(/Content-Security-Policy = "([^"]+)"/)?.[1]
 assert.ok(csp)
 for(const rule of ["script-src 'self'","connect-src 'none'","frame-ancestors 'none'","form-action 'none'","font-src https://fonts.gstatic.com","style-src-attr 'unsafe-inline'"])assert.ok(csp.includes(rule),rule)
 assert.doesNotMatch(csp,/script-src [^;]*'unsafe-inline'|script-src [^;]*'unsafe-eval'/)
 for(const name of ['X-Content-Type-Options','Referrer-Policy','X-Frame-Options','X-Robots-Tag'])assert.ok(toml.includes(name+' = '),name)
})
if(process.env.CHECK_DIST==='1'){
 test('Vite published folder has only the five expected public files',()=>{
  const dist=join(root,'prototypes/05f/dist'),paths=[]
  function walk(dir){for(const x of readdirSync(dir,{withFileTypes:true})){assert.ok(!x.isSymbolicLink());const p=join(dir,x.name);if(x.isDirectory())walk(p);else{assert.ok(x.isFile());paths.push(relative(dist,p).replaceAll('\\','/'))}}}
  walk(dist)
  assert.equal(paths.length,5)
  assert.deepEqual(paths.filter(x=>!/^assets\/index-[A-Za-z0-9_-]+\.(?:js|css)$/.test(x)).sort(),['favicon.svg','index.html','robots.txt'])
 })
}

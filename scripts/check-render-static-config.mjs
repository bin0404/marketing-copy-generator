// Author: 李斌. Preflight is read-only and never deploys to Render.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {join,resolve,relative} from 'node:path'
import {fileURLToPath} from 'node:url'
const root=resolve(fileURLToPath(new URL('../',import.meta.url)))
const yaml=readFileSync(join(root,'render.yaml'),'utf8')
const pkg=JSON.parse(readFileSync(join(root,'prototypes/05f/package.json'),'utf8'))
const one=(k,v)=>assert.ok(yaml.split('\n').some(s=>s.trim()===k+': '+v),k)
test('one Render static site on the exact isolated branch only',()=>{
  assert.equal((yaml.match(/^\s+- type: web$/gm)||[]).length,1)
  one('runtime','static')
  one('rootDir','prototypes/05f')
  one('branch','deploy/05f-render-free-demo')
  one('staticPublishPath','dist')
  one('autoDeployTrigger','off')
  one('renderSubdomainPolicy','enabled')
  assert.doesNotMatch(yaml,/^\s*(?:plan|disk|routes|startCommand|preDeployCommand|healthCheckPath):/m)
})
test('pinned zero-provider static build and no secret env variables',()=>{
  one('buildCommand','npm install -g pnpm@10.34.7 --ignore-scripts && pnpm install --frozen-lockfile --ignore-scripts && pnpm build')
  for(const [k,v] of Object.entries({NODE_VERSION:'24.22.0',SKIP_INSTALL_DEPS:'true',VITE_05F_SERVER:'false',ENABLE_PAID_PROVIDERS:'false',MOCK_PROVIDERS:'false',CONTACT_VERIFICATION_REQUIRED:'true'}))
    assert.match(yaml,new RegExp('- key: '+k+'\\s*\\n\\s*value: "'+v.replaceAll('.','\\.')+'"'))
  assert.equal(pkg.engines.node,'24.22.0')
  assert.equal(pkg.packageManager,'pnpm@10.34.7')
  assert.equal(pkg.scripts.build,'vite build')
  assert.doesNotMatch(yaml,/APIMART_API_KEY|DEEPSEEK_API_KEY|github_pat_|ghp_|DATABASE_URL|netlify\.toml/)
})
test('no catch-all SPA rewrite and retained restrictive security headers',()=>{
  assert.doesNotMatch(yaml,/(?:^|\n)\s*(?:routes|redirects|rewrites):/i)
  const csp=yaml.match(/name: Content-Security-Policy\s*\n\s*value: "([^"]+)"/)?.[1]
  assert.ok(csp)
  for(const required of ["script-src 'self'","connect-src 'none'","font-src https://fonts.gstatic.com","style-src-attr 'unsafe-inline'","frame-ancestors 'none'"])assert.ok(csp.includes(required),required)
  assert.doesNotMatch(csp,/script-src [^;]*'unsafe-inline'|script-src [^;]*'unsafe-eval'/)
  for(const header of ['X-Content-Type-Options','Referrer-Policy','X-Frame-Options','X-Robots-Tag'])assert.ok(yaml.includes('name: '+header))
})
if(process.env.CHECK_DIST==='1')test('only reviewed Vite static five-file output',()=>{
  const dist=join(root,'prototypes/05f/dist'),files=[]
  function scan(dir){for(const item of readdirSync(dir,{withFileTypes:true})){
    assert.ok(!item.isSymbolicLink())
    const path=join(dir,item.name)
    if(item.isDirectory())scan(path)
    else{assert.ok(item.isFile());files.push(relative(dist,path).replaceAll('\\','/'))}
  }}
  scan(dist)
  assert.equal(files.length,5)
  assert.deepEqual(files.filter(x=>!/^assets\/index-[A-Za-z0-9_-]+\.(?:js|css)$/.test(x)).sort(),['favicon.svg','index.html','robots.txt'])
})

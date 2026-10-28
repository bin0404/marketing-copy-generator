// Author: 李斌. Read-only documentation checks; no product imports or network requests.
import { readFileSync, existsSync, readdirSync } from 'node:fs'
import { resolve, dirname, relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { execFileSync } from 'node:child_process'
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..')
const required=['README.md','quickstart.md','architecture.md','api-and-data.md','development-and-testing.md','security-and-operations.md','CHANGELOG.md','development-history.md','BACKLOG.md','DECISIONS.md','troubleshooting-and-handoff.md','handbook-audit.md']
const errors=[],checks=[]
const read=p=>readFileSync(resolve(root,p),'utf8')
const check=(name,ok)=>{checks.push({name,status:ok?'PASS':'FAIL'});if(!ok)errors.push(name)}
for(const name of required)check(`required ${name}`,existsSync(resolve(root,'docs/developer',name)))
if(errors.length){console.log(JSON.stringify({complete:false,checks},null,2));process.exit(1)}
const files=[...required.map(n=>'docs/developer/'+n),...readdirSync(resolve(root,'docs/current')).filter(n=>n.endsWith('.md')).map(n=>'docs/current/'+n),'.github/pull_request_template.md']
let links=0
for(const file of files){
 const markdown=read(file).replace(/```[^\n]*\n[\s\S]*?```/g,'')
 for(const m of markdown.matchAll(/\[[^\]\n]*\]\(([^)\n]+)\)/g)){
  const target=m[1].replace(/^<|>$/g,'').split('#')[0]
  if(!target||/^[a-z][\w+.-]*:/i.test(target))continue
  const p=resolve(root,dirname(file),decodeURIComponent(target));links++
  check(`${file} link ${target}`,!relative(root,p).startsWith('..')&&existsSync(p))
 }
}
const backlog=read('docs/developer/BACKLOG.md')
const rows=backlog.split('\n').filter(l=>/^\| B\d+ \|/.test(l))
check('backlog nonempty unique IDs',rows.length>0&&new Set(rows.map(r=>r.split('|')[1].trim())).size===rows.length)
for(const row of rows){const cells=row.split('|').slice(1,-1).map(s=>s.trim());check(`backlog ${cells[0]} ten complete columns`,cells.length===10&&cells.every(Boolean))}
for(const s of ['已批准未施工','部分开发','仅 Mock','延期','取消','被替代','待决定','未验证'])check(`status vocabulary ${s}`,backlog.includes(s))
for(const id of ['U07','U11','U26'])check(`${id} closure documented`,backlog.includes(`| ${id}`)&&backlog.includes('37 PASS'))
const api=read('docs/developer/api-and-data.md'),db=read('prototypes/05f/server/database.ts')
const tables=[...db.matchAll(/CREATE TABLE IF NOT EXISTS (\w+)/g)].map(m=>m[1])
check('database inventory nonempty',tables.length>0)
for(const name of tables)check(`table ${name}`,api.includes(`| ${name} |`))
const ops=read('docs/developer/security-and-operations.md'),start=read('prototypes/05f/server/start.ts')
const envs=new Set([...start.matchAll(/env\.([A-Z][A-Z_0-9]*)/g),...start.matchAll(/number\('([A-Z][A-Z_0-9]*)'/g)].map(m=>m[1]))
for(const name of envs)check(`environment ${name}`,ops.includes(name))
check('Unreleased separated',read('docs/developer/CHANGELOG.md').includes('## Unreleased')&&read('docs/developer/CHANGELOG.md').includes('## 正式发布'))
check('current plan links handbook',read('docs/current/01-current-plan.md').includes('../developer/README.md'))
check('delivery standard links handbook',read('docs/current/03-codex-delivery-standard.md').includes('../developer/README.md'))
const git=args=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim()
console.log(JSON.stringify({author:'李斌',complete:errors.length===0,commit:git(['rev-parse','HEAD']),tree:git(['rev-parse','HEAD^{tree}']),files:files.length,localFileLinks:links,backlogItems:rows.length,databaseTables:tables.length,environmentNames:envs.size,checks,scope:'Read-only document presence, local file links and source inventory; not semantic review, external URL availability, heading-anchor validation or product tests.'},null,2))
if(errors.length)process.exitCode=1

// Author: 李斌. Test-only build boundary and multi-signal artifact inventory.
import {readFileSync,readdirSync,lstatSync} from 'node:fs'
import {join,relative} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
export const sha=b=>createHash('sha256').update(b).digest('hex')
const inheritedNames=['PATH','HOME','TMPDIR','TMP','TEMP','LANG','LC_ALL','CI','PLAYWRIGHT_BROWSERS_PATH']
const enforced={VITE_05F_SERVER:'false',ENABLE_PAID_PROVIDERS:'false',CONTACT_VERIFICATION_REQUIRED:'true',MOCK_PROVIDERS:'false',NODE_ENV:'production'}
export function buildEnvironment(source={}) {
 const env={};for(const k of inheritedNames)if(source[k])env[k]=source[k]
 return {...env,...enforced}
}
export function checkCredentialIsolation(env,{childRuntime=false}={}) {
 // Derived from the actual child environment, not a hard-coded successful assertion.
 // macOS adds this numeric locale metadata inside Node even when spawn env is empty.
 const runtimeNames=childRuntime&&process.platform==='darwin'&&/^(?:0x)?[0-9a-f]+:(?:0x)?[0-9a-f]+:(?:0x)?[0-9a-f]+$/i.test(env.__CF_USER_TEXT_ENCODING??'')?['__CF_USER_TEXT_ENCODING']:[]
 const unexpected=Object.keys(env).filter(k=>!inheritedNames.includes(k)&&!Object.hasOwn(enforced,k)&&!runtimeNames.includes(k))
 assert.equal(unexpected.length,0,'UNEXPECTED_CHILD_ENVIRONMENT_NAME')
 for(const [key,value]of Object.entries(enforced))assert.equal(env[key],value,'UNSAFE_CHILD_BUILD_FLAG')
 return {credentialsForwarded:false,credentialIsolationChecked:true,runtimeMetadataNames:runtimeNames,scope:'Child environment key allowlist and enforced flags; not a claim that the parent has no credentials or allowed filesystem paths contain no private files.'}
}
export function inspectBytes(name,bytes) {
 const t=bytes.toString('utf8'),findings=[]
 if(!/^(?:index\.html|favicon\.svg|robots\.txt|assets\/[\w.-]+\.(?:js|css|png|jpg|jpeg|svg|webp|woff2?))$/.test(name))findings.push('UNEXPECTED_FILE')
 if(bytes.subarray(0,16).toString().startsWith('SQLite format 3'))findings.push('SQLITE')
 const patterns={PRIVATE_KEY:/-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/,PROVIDER_CREDENTIAL:/\b(?:sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{20,}|github_pat_[A-Za-z0-9_]{20,}|AKIA[A-Z0-9]{16})\b/,JWT:/\beyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]{16,}/,SECRET_ASSIGNMENT:/(?:api[_-]?key|password|client[_-]?secret|csrf[_-]?token|authorization)["']?\s*[:=]\s*["'][A-Za-z0-9_+/.=-]{20,}["']/i,COOKIE_VALUE:/\byb05f=[A-Za-z0-9_-]{16,}/,PERSONAL_PATH:/(?:\/Users\/[^/\s"']+\/|\/home\/(?!runner\/)[^/\s"']+\/|[A-Z]:\\Users\\)/,SOURCEMAP:/sourceMappingURL\s*=/,PROVIDER_ENDPOINT:/https:\/\/(?:api\.apimart\.ai|api\.deepseek\.com)\b/}
 for(const [kind,pattern]of Object.entries(patterns))if(pattern.test(t))findings.push(kind)
 const hosts=[...new Set([...t.matchAll(/https?:\/\/([a-z0-9.-]+)(?=[:/"'\s<\\]|$)/gi)].map(m=>m[1].toLowerCase()))].sort()
 return {path:name,bytes:bytes.length,sha256:sha(bytes),findings,hosts}
}
export function inventory(root) {
 const rows=[]
 function walk(dir){for(const name of readdirSync(dir).sort()){const p=join(dir,name),s=lstatSync(p);if(s.isSymbolicLink())throw Error('STATIC_SYMLINK');if(s.isDirectory())walk(p);else if(s.isFile())rows.push(inspectBytes(relative(root,p).replaceAll('\\','/'),readFileSync(p)));else throw Error('STATIC_SPECIAL_FILE')}}walk(root);return rows
}

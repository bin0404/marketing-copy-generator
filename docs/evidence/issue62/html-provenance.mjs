// Author: 李斌. One anonymous read; no stored cookies, challenge payloads or response body.
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {readFileSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const root=fileURLToPath(new URL('../../../',import.meta.url));
const require=createRequire(join(process.env.QA_PLAYWRIGHT_DIR||join(root,'prototypes/05f/node_modules/playwright'),'package.json'));
const {chromium}=require('./');const b=await chromium.launch({headless:true});const c=await b.newContext();const p=await c.newPage();
const origin='https://yunbi-ai-05f-demo.deepsnipe131.chatgpt.site';
const network=[],blocked=[];await c.route('**/*',r=>{const u=new URL(r.request().url());if(u.origin===origin||['fonts.googleapis.com','fonts.gstatic.com'].includes(u.hostname))return r.continue();blocked.push(u.hostname);return r.abort()});
p.on('request',r=>{const u=new URL(r.url());if(u.pathname.startsWith('/cdn-cgi/challenge-platform/'))network.push({method:r.method(),type:r.resourceType(),path:u.pathname.includes('/scripts/')?'/cdn-cgi/challenge-platform/scripts/[platform-script]':'/cdn-cgi/challenge-platform/[verification]'})});
try{
 const res=await p.goto(origin);await p.getByRole('link',{name:'05F 融合版',exact:true}).waitFor();
 const body=await res.body(),original=readFileSync(join(root,'docs/evidence/issue54/public-index-observed.html'));const a=original.toString(),s=body.toString();
 let prefix=0;while(prefix<a.length&&prefix<s.length&&a[prefix]===s[prefix])prefix++;
 let suffix=0;while(suffix<a.length-prefix&&suffix<s.length-prefix&&a[a.length-1-suffix]===s[s.length-1-suffix])suffix++;
 const originalMiddle=a.slice(prefix,a.length-suffix),inserted=s.slice(prefix,s.length-suffix);
 const hash=x=>createHash('sha256').update(x).digest('hex');
 const result={at:new Date().toISOString(),status:res.status(),anonymous:true,initialProfileImported:false,originalSha256:hash(original),receivedSha256:hash(body),originalBytes:original.length,receivedBytes:body.length,commonPrefixCharacters:prefix,commonSuffixCharacters:suffix,originalMiddleBytes:Buffer.byteLength(originalMiddle),extraBytes:Buffer.byteLength(inserted),originalIsExactSubsequenceWithOneInsertion:originalMiddle==='',additionalScriptTagCount:(s.match(/<script\b/g)||[]).length-(a.match(/<script\b/g)||[]).length,containsChallengePlatformPath:inserted.includes('/cdn-cgi/challenge-platform/'),containsChallengeParametersMarker:inserted.includes('__CF$cv$params'),challengeRequests:network,blockedHosts:blocked,interpretation:'Byte comparison: whether historical 949-byte HTML is preserved with one insertion. Platform origin inferred from same-origin challenge markers and requests; not an authoritative deployment ID. Inserted script contents and tokens are not saved.'};
 writeFileSync(fileURLToPath(new URL('./html-provenance.json',import.meta.url)),JSON.stringify(result,null,2));console.log(JSON.stringify(result));
}finally{await b.close()}

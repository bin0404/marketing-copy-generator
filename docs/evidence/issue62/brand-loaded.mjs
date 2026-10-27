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
 const res=await p.goto(origin+'/#/fusion/brand');await p.getByRole('button',{name:'新建品牌',exact:true}).waitFor();await p.locator('.p03-skel').first().waitFor({state:'hidden'});await p.evaluate(()=>document.fonts.ready);
 const enabled=await p.getByRole('button',{name:'新建品牌',exact:true}).isEnabled();if(!enabled)throw Error('Brand controls not ready');
 await p.screenshot({path:fileURLToPath(new URL('./browser/route-4-online-loaded.png',import.meta.url))});
 writeFileSync(fileURLToPath(new URL('./brand-loaded.json',import.meta.url)),JSON.stringify({at:new Date().toISOString(),anonymous:true,status:res.status(),url:p.url(),skeletons:await p.locator('.p03-skel').count(),createBrandEnabled:enabled,blockedHosts:blocked,screenshot:'browser/route-4-online-loaded.png',note:'Supplemental screenshot after simulated loading finished; first-run skeleton screenshot retained.'},null,2));
 console.log('PASS anonymous brand page final rendered state');
}finally{await b.close()}

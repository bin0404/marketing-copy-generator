import {chromium} from 'playwright';import assert from 'node:assert/strict';const b=await chromium.launch({headless:true}),p=await b.newPage();
try{await p.goto('http://127.0.0.1:5179/');const r=await p.evaluate(async()=>{
 const {prepareZip05}=await import('/src/candidates/c05f/zip05f.ts');const piece={workId:'w',versionId:'v',title:'x',label:'v1',platform:'x',kind:'x',paragraphs:[],tags:[],images:[]};const image={id:'x',scene:'box',label:'x',ratio:'3:4'};const c=new AbortController();const results=[];async function rejects(label,p,expected){try{await p;throw Error('unexpected success')}catch(e){if(e.message!==expected)throw e;results.push(label)}}
 await rejects('10 images',prepareZip05({...piece,images:Array(10).fill(image)},()=>{throw Error('must not read')},c.signal),'too_many_images');
 await rejects('1 MiB TXT',prepareZip05({...piece,title:'x'.repeat(1024*1024)},()=>{throw Error('must not read')},c.signal),'text_limit');
 await rejects('10 MiB image',prepareZip05({...piece,images:[image]},async()=>({blob:new Blob([new Uint8Array(10*1024*1024+1)]),ext:'png'}),c.signal),'image_limit');
 await rejects('32 MiB total',prepareZip05({...piece,images:Array(4).fill(image)},async()=>({blob:new Blob([new Uint8Array(9*1024*1024)]),ext:'png'}),c.signal),'total_limit');
 const cancelled=new AbortController();const pending=prepareZip05({...piece,images:[image]},()=>new Promise(()=>{}),cancelled.signal);setTimeout(()=>cancelled.abort(),100);await rejects('cancel during stalled read',pending,'cancelled');return results
});assert.deepEqual(r,['10 images','1 MiB TXT','10 MiB image','32 MiB total','cancel during stalled read']);console.log('PASS',r.join(', '))}finally{await b.close()}

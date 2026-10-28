import assert from 'node:assert/strict'
import {safeExportName05,checkedAsset05} from '../src/candidates/c05f/export05f.ts'
import {exportText05,pieceOf,seedWorks05F} from '../src/candidates/c05f/library05f.ts'
const a=seedWorks05F[0],v=a.versions[1],p=pieceOf(a,v),text=exportText05(p)
assert(text.includes(v.title));assert(text.includes(v.label));assert(text.includes(a.platform));assert(text.includes(v.tags[0]));assert(!text.includes(a.versions[0].title)||a.versions[0].title===v.title)
let filename=safeExportName05('中文👨‍👩‍👧‍👦'.repeat(80)+'/:*',v.label,a.id,v.id,'__01','png');assert(new TextEncoder().encode(filename).length<=120);assert(!/[\\/:*?"<>|]/.test(filename));assert(filename.endsWith('.png'));assert.notEqual(filename,safeExportName05('中文👨‍👩‍👧‍👦'.repeat(80)+'/:*',v.label,a.id,a.versions[0].id,'__01','png'))
let empty={...p,title:'',paragraphs:[],tags:[]};assert(exportText05(empty).includes(empty.label));let long='中文🧪\n'.repeat(20000);assert(exportText05({...p,paragraphs:[[{t:long}]]}).includes(long));
for(const [type,bytes,error] of [['image/png',new TextEncoder().encode('<html>'),'unsupported'],['image/jpeg',new Uint8Array([137,80,78,71,13,10,26,10]),'corrupt']]) {globalThis.fetch=async()=>new Response(bytes,{status:200,headers:{'content-type':type}});await assert.rejects(()=>checkedAsset05('/api/05f/assets/synthetic',0),new RegExp(error))}
for(const [status,expected] of [[403,'unauthorized'],[404,'missing'],[410,'missing'],[500,'failed']]){globalThis.fetch=async()=>new Response('',{status});await assert.rejects(()=>checkedAsset05('/api/05f/assets/synthetic',0),new RegExp(expected))}
console.log('PASS: selected version, UTF-8 text, long text, grapheme filename, forged format, HTTP failures')

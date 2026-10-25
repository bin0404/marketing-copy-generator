// Author: 李斌. Persistence and request boundary additions for the V15 adapter.
import test from 'node:test'
import assert from 'node:assert/strict'
import { createCreationDraft05F, buildCreationInput05F, draftKey05F } from '../src/shared/creationInput05f.ts'
const initial={prompt:'',references:[],imageCount:0,platforms:[],versions:1}
test('V15 单一草稿订阅刷新与完整选择持久化；请求排除 UI 元数据',()=>{
 const data=new Map<string,string>(),storage={getItem:(k:string)=>data.get(k)??null,setItem:(k:string,v:string)=>{data.set(k,v)},removeItem:(k:string)=>{data.delete(k)}},notices:string[]=[]
 const d=createCreationDraft05F(initial,{storage:()=>storage,notice:x=>notices.push(x)});d.changeOwner('a');let notified=0;d.subscribeEdits(()=>notified++)
 d.update('prompt','第一行\n第二行  完整');d.update('platforms',['小红书','视频号']);d.update('versions',5);d.update('brand',{brandId:'brand-a',revisionId:'v1'});d.update('useData',true);d.update('facts','事实\n完整事实');d.setNumeric('minWords','');d.setNumeric('maxWords','300')
 assert.equal(notified,8)
 const next=createCreationDraft05F(initial,{storage:()=>storage,notice:x=>notices.push(x)});next.changeOwner('a');assert.deepEqual(next.snapshot(),d.snapshot())
 const payload=buildCreationInput05F('copy',next.forRequest(),{platforms:['小红书','视频号'],versions:5,brand:next.value.brand});assert.equal(payload.count,10);assert.equal(payload.brandId,'brand-a');assert.equal('useData' in payload,false);assert.equal('brand' in payload,false);assert.equal(payload.minWords,undefined);assert.equal(payload.maxWords,300)
 const epoch=next.epoch();next.changeOwner('b');assert.equal(next.update('prompt','迟到旧值',epoch),false);assert.equal(next.value.prompt,'');assert.equal(data.has(draftKey05F('a')),false);assert.deepEqual(notices,[])
})
test('V15 损坏选择存储保留原文；非法平台/版本不能进入请求',()=>{
 let raw=JSON.stringify({version:1,owner:'a',value:{...initial,platforms:['小红书','小红书']},numbers:{}}),notices:string[]=[]
 const storage={getItem:()=>raw,setItem:(_k:string,v:string)=>{raw=v},removeItem:()=>{}}
 const d=createCreationDraft05F(initial,{storage:()=>storage,notice:x=>notices.push(x)});d.changeOwner('a');assert.match(notices[0],/损坏/);const original=raw;d.update('prompt','内存输入保留');assert.equal(raw,original);assert.equal(d.value.prompt,'内存输入保留')
 d.update('platforms',['']);assert.throws(()=>d.forRequest());d.update('platforms',['小红书']);d.update('versions',6);assert.throws(()=>d.forRequest());d.update('versions',5);assert.equal(d.forRequest().versions,5)
})
test('V15 原样保留超长文本、无静默截断；数字原编辑值继续保存',()=>{
 const d=createCreationDraft05F(initial);d.changeOwner('a');d.update('facts','实'.repeat(16001));d.update('prompt','需'.repeat(16001));assert.equal(d.value.facts?.length,16001);assert.equal(d.value.prompt.length,16001);assert.throws(()=>d.forRequest());d.setNumeric('minWords','错误100');assert.equal(d.snapshot().numbers.minWords,'错误100');assert.throws(()=>d.forRequest())
})

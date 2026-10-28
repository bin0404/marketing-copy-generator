import {runDemo05F,demoRevision05F,useDemoRevision05F} from './demoExecutionUI05f'
import { useRef, useState, useSyncExternalStore } from 'react'
import { useGenerationDemo, type GenDemo } from '../../shared/motion'
import { api05F, onAccount05F, onIdentityBoundary05F, refreshEntitlements05F, serviceMode05F } from '../../shared/service05f'
import { storageNotice } from '../../shared/storage'
import { libraryActions05F } from './libraryStore05f'
import { channels05F, orbit05F } from './channels05f'
import { product, request, tone, imageGen } from '../../shared/content'
import { buildCreationInput05F, createCreationDraft05F, type CreationSelection05F } from '../../shared/creationInput05f'
import type { LibImage05F } from './library05f'
export const creationDraft05F = createCreationDraft05F(serviceMode05F ? {prompt:'',references:[],imageCount:0,platforms:[],versions:1} : {
  prompt: request.text, references: [], imageCount: 3,
  product: product.name, specification: product.spec, sellingPoints: product.points,
  audience: product.audience, tone: tone.tags, toneTraits: tone.traits, wordCount: request.length,
  imageStyle: imageGen.style, imageDimensions: { width: imageGen.custom.w, height: imageGen.custom.h },
}, serviceMode05F ? {storage:()=>window.sessionStorage,notice:storageNotice} : undefined)
export const generationDraft05F = creationDraft05F.value
export const useCreationEpoch05F = () => useSyncExternalStore(creationDraft05F.subscribe, creationDraft05F.epoch, creationDraft05F.epoch)
onIdentityBoundary05F(()=>{creationDraft05F.changeOwner('')})
const initialChannels = channels05F.map(c => c.on)
onAccount05F(value => {
  if (creationDraft05F.changeOwner(value.user.id) && serviceMode05F) {
    channels05F.forEach((c,i) => { c.draft=undefined; c.on=initialChannels[i] })
    orbit05F.splice(0, orbit05F.length, ...channels05F.filter(c => c.on))
  }
})
function ownerGuard05F() {
  const owner=creationDraft05F.owner(), epoch=creationDraft05F.epoch()
  const check=() => creationDraft05F.assertOwner(owner,epoch)
  check()
  return { owner, check }
}
export async function uploadReference05F(file:File, append=false) {
  const guard=ownerGuard05F()
  if(append && creationDraft05F.value.references.length>=14)throw new Error('参考图最多 14 张；保留原有参考图')
  if(!['image/png','image/jpeg'].includes(file.type) || file.size>10*1024*1024) throw new Error('仅支持 10MB 以内 JPG/PNG')
  const bytes = new Uint8Array(await file.arrayBuffer()); let binary = ''; for(const b of bytes) binary += String.fromCharCode(b)
  guard.check()
  const asset=await api05F('/assets','POST',{base64:btoa(binary)},undefined,guard.owner); guard.check(); creationDraft05F.update('references',append?[...creationDraft05F.value.references,asset.assetId]:[asset.assetId]); return asset.url as string
}
export type Job05F = {id:string;state:string;outputs:any[];delivered:number;requested:number;error:string|null}
export async function generateJob05F(input:unknown, options:{returnTerminal?:boolean;onProgress?:(job:Job05F)=>void}={}):Promise<Job05F> {
  const guard=ownerGuard05F()
  input=structuredClone(input)
  const key = crypto.randomUUID()
  // A failed POST is not automatically repeated: preserve its key and input for explicit recovery.
  const owner = (await api05F('/entitlements')).user.id
  guard.check()
  if(owner!==guard.owner) { await refreshEntitlements05F(); throw new Error('账户已变化，原需求未发送；请在当前账户重新填写') }
  const pendingKey = `yb05f-pending:${owner}`
  const saved = window.sessionStorage.getItem(pendingKey)
  let pending: {key:string;input:unknown;id?:string} = saved ? JSON.parse(saved) : {key,input}
  if (saved && JSON.stringify(pending.input)!==JSON.stringify(input)) throw new Error('存在待确认的原任务，请先用原需求重试；不得追加可能收费的任务')
  window.sessionStorage.setItem(pendingKey,JSON.stringify(pending))
  let job: Job05F
  try { job = pending.id ? await api05F(`/jobs/${pending.id}`) : await api05F('/jobs','POST',input,pending.key,guard.owner) } catch(e) { if(e && typeof e==='object' && 'status' in e && [400,401,402,403,404,409,413,422,429].includes(Number(e.status))) window.sessionStorage.removeItem(pendingKey); throw e }
  guard.check(); options.onProgress?.(job)
  pending={...pending,id:job.id}; window.sessionStorage.setItem(pendingKey,JSON.stringify(pending))
  for(let i=0;i<180 && !['completed','partial','failed','canceled','unknown'].includes(job.state);i++) {
    await new Promise(resolve=>setTimeout(resolve,1500)); guard.check(); job=await api05F(`/jobs/${job.id}`); guard.check(); options.onProgress?.(job)
  }
  await refreshEntitlements05F()
  guard.check()
  if(['completed','partial','failed','canceled'].includes(job.state)) window.sessionStorage.removeItem(pendingKey)
  if(input && typeof input==='object' && 'kind' in input && input.kind==='copy' && job.delivered) window.sessionStorage.setItem(`yb05f-last-copy:${owner}`,job.id)
  if(options.returnTerminal)return job
  if(!['completed','partial'].includes(job.state)) throw new Error(`生成未交付：${job.error ?? job.state}；任务 ${job.id} 可继续查询`)
  if(job.delivered<job.requested) storageNotice(`本次部分成功：交付 ${job.delivered}/${job.requested}，仅成功结果计入额度`)
  return job
}
export function useServiceGeneration05F(selection:CreationSelection05F):GenDemo {
  const permissionRevision=useDemoRevision05F(),approved=useRef(-1)
  const demo=useGenerationDemo(),[waiting,setWaiting]=useState(false),busy=useRef(false)
  if(!serviceMode05F) return {...demo,...(approved.current===permissionRevision?{}:{phase:'idle' as const,runId:0,busy:false}),run:()=>{
    if(busy.current||(approved.current===demoRevision05F()&&demo.busy))return;busy.current=true
    const revision=demoRevision05F()
    void runDemo05F('copy',selection.platforms.length*selection.versions,creationDraft05F.value.prompt).then(()=>{if(revision===demoRevision05F()){approved.current=revision;demo.run()}}).catch(e=>storageNotice((e as Error).message)).finally(()=>{busy.current=false})
  }}
  const run=() => {
    if(busy.current||demo.busy)return
    busy.current=true;setWaiting(true)
    void (async()=> {
      try {
        const guard=ownerGuard05F()
        const job=await generateJob05F(buildCreationInput05F('copy',creationDraft05F.forRequest(),selection))
        guard.check()
        const first=job.outputs[0]
        if(!first) throw new Error('生成未返回可交付文案')
        const applied=await libraryActions05F.acceptGenerated(first.title,first.paragraphs,first.tags??[],[],first.platform,String.fromCharCode(65+(first.versionIndex??0)))
        guard.check()
        if(!applied)throw new Error('生成已完成，编辑器保存未确认；请从原任务恢复')
        for(const c of channels05F) { const output=job.outputs.find(x=>x.platform===c.name); if(output)c.draft={title:output.title,body:output.paragraphs.join('\n'),tags:output.tags??[]} }
        demo.run()
      } catch(e){storageNotice(e instanceof Error?e.message:'生成失败')}finally{busy.current=false;setWaiting(false)}
    })()
  }
  return {...demo,run,busy:waiting||demo.busy,phase:waiting?'generating':demo.phase}
}
export async function generateImages05F(existing:{title:string;paragraphs:{t:string}[][];tags:string[]},selection:CreationSelection05F) {
  const guard=ownerGuard05F()
  const input=buildCreationInput05F('image',creationDraft05F.forRequest(),selection)
  const job=await generateJob05F(input)
  guard.check()
  const images:LibImage05F[]=job.outputs.map((x,i)=>({id:crypto.randomUUID(),assetId:x.assetId,url:x.url,scene:'box',label:`配图 ${i+1}`,ratio:input.size!}))
  return libraryActions05F.acceptGenerated(existing.title,existing.paragraphs.map(p=>p.map(s=>s.t).join('')),existing.tags,images)
}

// Existing platform/version controls retrieve every delivered output without a new provider call.
export async function selectGenerated05F(platform:string,index:number) {
  try {
    const guard=ownerGuard05F()
    const owner=(await api05F('/entitlements')).user.id
    guard.check()
    if(owner!==guard.owner)throw new Error('账户已变化，请刷新')
    const id=window.sessionStorage.getItem(`yb05f-last-copy:${owner}`)
    if(!id) throw new Error('请先生成本账户的文案；示例卡片不是模型结果')
    const job=await api05F<Job05F>(`/jobs/${id}`)
    guard.check()
    const output=job.outputs.find(x=>x.platform===platform && x.versionIndex===index)
    if(!output) throw new Error('此平台版本未成功交付，不会重复调用模型')
    return await libraryActions05F.acceptGenerated(output.title,output.paragraphs,output.tags??[],[],platform,String.fromCharCode(65+index))
  } catch(e) { storageNotice(e instanceof Error?e.message:'读取生成结果失败'); return null }
}

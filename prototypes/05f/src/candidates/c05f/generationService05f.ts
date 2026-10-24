import { useRef, useState } from 'react'
import { useGenerationDemo, type GenDemo } from '../../shared/motion'
import { api05F, onAccount05F, refreshEntitlements05F, serviceMode05F } from '../../shared/service05f'
import { storageNotice } from '../../shared/storage'
import { libraryActions05F } from './libraryStore05f'
import { channels05F, orbit05F } from './channels05f'
import { product, request, tone } from '../../shared/content'
import type { LibImage05F } from './library05f'
export const generationDraft05F = { prompt: request.text, references: [] as string[], imageCount: 3 }
let identity = ''
onAccount05F(value => { if(identity !== value.user.id) { generationDraft05F.references = []; if(serviceMode05F) for(const c of channels05F)c.draft=undefined; identity = value.user.id } })
export async function uploadReference05F(file:File) {
  if(!['image/png','image/jpeg'].includes(file.type) || file.size>10*1024*1024) throw new Error('仅支持 10MB 以内 JPG/PNG')
  const bytes = new Uint8Array(await file.arrayBuffer()); let binary = ''; for(const b of bytes) binary += String.fromCharCode(b)
  const asset=await api05F('/assets','POST',{base64:btoa(binary)}); generationDraft05F.references=[asset.assetId]; return asset.url as string
}
export type Job05F = {id:string;state:string;outputs:any[];delivered:number;requested:number;error:string|null}
export async function generateJob05F(input:unknown):Promise<Job05F> {
  const key = crypto.randomUUID()
  // A failed POST is not automatically repeated: preserve its key and input for explicit recovery.
  const owner = (await api05F('/entitlements')).user.id
  const pendingKey = `yb05f-pending:${owner}`
  const saved = window.sessionStorage.getItem(pendingKey)
  let pending: {key:string;input:unknown;id?:string} = saved ? JSON.parse(saved) : {key,input}
  if (saved && JSON.stringify(pending.input)!==JSON.stringify(input)) throw new Error('存在待确认的原任务，请先用原需求重试；不得追加可能收费的任务')
  window.sessionStorage.setItem(pendingKey,JSON.stringify(pending))
  let job: Job05F
  try { job = pending.id ? await api05F(`/jobs/${pending.id}`) : await api05F('/jobs','POST',input,pending.key) } catch(e) { if(e && typeof e==='object' && 'status' in e && [400,401,403,404,413,422,429].includes(Number(e.status))) window.sessionStorage.removeItem(pendingKey); throw e }
  pending={...pending,id:job.id}; window.sessionStorage.setItem(pendingKey,JSON.stringify(pending))
  for(let i=0;i<180 && !['completed','partial','failed','canceled','unknown'].includes(job.state);i++) {
    await new Promise(resolve=>setTimeout(resolve,1500)); job=await api05F(`/jobs/${job.id}`)
  }
  await refreshEntitlements05F()
  if(['completed','partial','failed','canceled'].includes(job.state)) window.sessionStorage.removeItem(pendingKey)
  if(input && typeof input==='object' && 'kind' in input && input.kind==='copy' && job.delivered) window.sessionStorage.setItem(`yb05f-last-copy:${owner}`,job.id)
  if(!['completed','partial'].includes(job.state)) throw new Error(`生成未交付：${job.error ?? job.state}；任务 ${job.id} 可继续查询`)
  if(job.delivered<job.requested) storageNotice(`本次部分成功：交付 ${job.delivered}/${job.requested}，仅成功结果计入额度`)
  return job
}
export function useServiceGeneration05F(versions:number,brand:{brandId:string;revisionId:string}|null,marketing:unknown):GenDemo {
  const demo=useGenerationDemo(),[waiting,setWaiting]=useState(false),busy=useRef(false)
  if(!serviceMode05F) return demo
  const run=() => {
    if(busy.current||demo.busy)return
    busy.current=true;setWaiting(true)
    void (async()=> {
      try {
        const platforms=orbit05F.map(c=>c.name)
        const job=await generateJob05F({kind:'copy',prompt:generationDraft05F.prompt,count:platforms.length*versions,platforms,versions,context:{product,tone},...(brand?{brandId:brand.brandId,brandRevision:brand.revisionId}:{}),...(marketing?{marketing}:{})})
        const first=job.outputs[0]
        if(!first) throw new Error('生成未返回可交付文案')
        const applied=await libraryActions05F.acceptGenerated(first.title,first.paragraphs,first.tags??[],[],first.platform,String.fromCharCode(65+(first.versionIndex??0)))
        if(!applied)throw new Error('生成已完成，编辑器保存未确认；请从原任务恢复')
        for(const c of channels05F) { const output=job.outputs.find(x=>x.platform===c.name); if(output)c.draft={title:output.title,body:output.paragraphs.join('\n'),tags:output.tags??[]} }
        demo.run()
      } catch(e){storageNotice(e instanceof Error?e.message:'生成失败')}finally{busy.current=false;setWaiting(false)}
    })()
  }
  return {...demo,run,busy:waiting||demo.busy,phase:waiting?'generating':demo.phase}
}
export async function generateImages05F(existing:{title:string;paragraphs:{t:string}[][];tags:string[]}) {
  const job=await generateJob05F({kind:'image',prompt:generationDraft05F.prompt,count:generationDraft05F.imageCount,size:'3:4',resolution:'2K',referenceIds:generationDraft05F.references})
  const images:LibImage05F[]=job.outputs.map((x,i)=>({id:crypto.randomUUID(),assetId:x.assetId,url:x.url,scene:'box',label:`配图 ${i+1}`,ratio:'3:4'}))
  return libraryActions05F.acceptGenerated(existing.title,existing.paragraphs.map(p=>p.map(s=>s.t).join('')),existing.tags,images)
}

// Existing platform/version controls retrieve every delivered output without a new provider call.
export async function selectGenerated05F(platform:string,index:number) {
  try {
    const owner=(await api05F('/entitlements')).user.id
    const id=window.sessionStorage.getItem(`yb05f-last-copy:${owner}`)
    if(!id) throw new Error('请先生成本账户的文案；示例卡片不是模型结果')
    const job=await api05F<Job05F>(`/jobs/${id}`)
    const output=job.outputs.find(x=>x.platform===platform && x.versionIndex===index)
    if(!output) throw new Error('此平台版本未成功交付，不会重复调用模型')
    return await libraryActions05F.acceptGenerated(output.title,output.paragraphs,output.tags??[],[],platform,String.fromCharCode(65+index))
  } catch(e) { storageNotice(e instanceof Error?e.message:'读取生成结果失败'); return null }
}

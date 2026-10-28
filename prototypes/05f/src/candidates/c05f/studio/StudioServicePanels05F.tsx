// Author: 李斌. Local additions reuse V15 classes; no global visual/motion changes.
import { useState } from 'react'
import { imageRatios05F } from '../../../shared/creationInput05f'
import { creationDraft05F as draft, uploadReference05F, type Job05F } from '../generationService05f'
import { type CreationDraft05F } from '../../../shared/creationInput05f'
import { Field } from './StudioParts05F'
import { resultPresentation05F } from './resultPresentation05f'
export function ImageSettings05F({value}:{value:CreationDraft05F}) {
  const [error,setError]=useState(''),[uploading,setUploading]=useState(false)
  return <section className="st-note" aria-label="图片规格与参考图">
    <Field label="宽高比" htmlFor="st-ratio"><select id="st-ratio" className="st-input" value={value.imageSize??'3:4'} onChange={e=>draft.update('imageSize',e.target.value)}>{imageRatios05F.map(x=><option key={x}>{x}</option>)}</select></Field>
    <Field label="分辨率" htmlFor="st-resolution"><select id="st-resolution" className="st-input" value={value.imageResolution??'2K'} onChange={e=>draft.update('imageResolution',e.target.value)}><option>2K</option><option>4K</option></select></Field>
    <p className="st-muted">宽高比与分辨率独立选择；期望像素仅是元数据，不保证精确像素输出。</p>
    <div className="st-opts">{(['width','height'] as const).map((key,i)=><label key={key}>期望{ i?'高':'宽'}<input className="st-input st-input-sm" aria-label={`期望像素${i?'高':'宽'}`} type="number" value={value.imageDimensions?.[key]??''} onChange={e=>draft.update('imageDimensions',{width:value.imageDimensions?.width??0,height:value.imageDimensions?.height??0,[key]:Number(e.target.value)})}/></label>)}<button className="st-mini" onClick={()=>draft.update('imageDimensions',undefined)}>不指定像素</button></div>
    <label>参考图（{value.references.length}/14，JPG/PNG ≤10MB）<input aria-label="上传参考图" type="file" accept="image/png,image/jpeg" multiple disabled={uploading} onChange={async e=>{
      const files=Array.from(e.target.files??[]),epoch=draft.epoch();e.target.value='';setError('')
      if(files.length+value.references.length>14){setError('参考图最多 14 张；未替换原有参考图');return}
      setUploading(true);try{for(const file of files)await uploadReference05F(file,true)}catch(e){if(epoch===draft.epoch())setError((e as Error).message)}finally{if(epoch===draft.epoch())setUploading(false)}
    }}/></label>
    {uploading&&<p role="status">正在上传参考图，请稍候再起笔</p>}
    <input className="sr-only" aria-label="参考图上传状态" readOnly value="" ref={node=>node?.setCustomValidity(uploading?'参考图尚未上传完成':'')}/>
    <div className="st-opts">{value.references.map((id,i)=><span key={id}><img src={`/api/05f/assets/${id}`} alt={`参考图 ${i+1}`} width="48" height="48"/><button className="st-mini" onClick={()=>draft.update('references',value.references.filter(x=>x!==id))}>移除参考图 {i+1}</button></span>)}</div>
    {error&&<p role="alert">{error}</p>}
  </section>
}
export const beijing05F=(iso:string)=>new Date(iso).toLocaleString('zh-CN',{timeZone:'Asia/Shanghai',hour12:false})
export function StudioResults05F({copy,image,mock=false}:{copy?:Job05F;image?:Job05F;mock?:boolean}) {
  const [selected,setSelected]=useState(''),[notice,setNotice]=useState('')
  const outputs=copy?.outputs??[],output=outputs.find((x:any)=>`${x.platform}:${x.versionIndex}`===selected)??outputs[0]
  const result=output?resultPresentation05F(output):undefined
  const copyText=(text:string,label:string)=>{
    void navigator.clipboard.writeText(text).then(()=>setNotice(`已复制当前平台版本${label}`)).catch(()=>setNotice('复制失败，请手动选择全文'))
  }
  if(!copy&&!image)return null
  return <section className="st-note" aria-label={mock?'免费 Mock 交付结果':'服务端交付结果'}><h3>{mock?'浏览器免费 Mock 交付':'服务端实际交付'}</h3>
    <p className="st-muted">{mock?'固定假结果，仅浏览器本地演示；未请求真实模型或服务端，不代表真实生图效果。':'以任务实际交付计量；Mock 内容仅验证服务链路，不代表真实模型效果。'}</p>
    {copy&&<p>文案任务 {copy.id} · {copy.state} · {copy.delivered}/{copy.requested}</p>}
    {result&&<><label>平台与版本<select className="st-input" aria-label="查看交付平台与版本" value={`${output.platform}:${output.versionIndex}`} onChange={e=>{setSelected(e.target.value);setNotice('')}}>{outputs.map((x:any)=><option key={`${x.platform}:${x.versionIndex}`} value={`${x.platform}:${x.versionIndex}`}>{x.platform} · 第 {x.versionIndex+1} 版</option>)}</select></label>
    {result.title!==undefined&&<h4>{result.title}</h4>}<div aria-label="交付正文" style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{result.body}</div>{result.tags.length>0&&<p aria-label="交付标签">{result.tags.join(' ')}</p>}
    {result.title!==undefined&&<button className="st-mini" onClick={()=>copyText(result.title!,'标题')}>复制标题</button>}
    <button className="st-mini" onClick={()=>copyText(result.body,'正文')}>复制正文</button>
    <button className="st-mini" onClick={()=>copyText(result.fullText,'全文')}>复制当前文案</button><span role="status">{notice}</span></>}
    {image&&<><p>图片任务 {image.id} · {image.state} · {image.delivered}/{image.requested}</p><div className="st-opts">{image.outputs.map((x:any,i:number)=><a key={x.assetId} href={x.url} target="_blank" rel="noreferrer"><img src={x.url} alt={`已交付配图 ${i+1}`} width="160"/></a>)}</div></>}
  </section>
}

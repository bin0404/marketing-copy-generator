// Author: 李斌. V15 is a view over the PR #13 draft, not another request store.
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { buildCreationInput05F, type CreationSelection05F } from '../../../shared/creationInput05f'
import { api05F, readCreationEstimate05F, serverAccount05F, subscribeAccount05F, serviceMode05F } from '../../../shared/service05f'
import { creationDraft05F as draft, generateJob05F, type Job05F } from '../generationService05f'
import { goals05S, type Brief05S } from './studio05f'
import type { GenDemo } from '../../../shared/motion'

export const useStudioAccount05F = () => useSyncExternalStore(subscribeAccount05F, serverAccount05F, serverAccount05F)
export function useStudioDraft05F() {
  useSyncExternalStore(draft.subscribeEdits,draft.revision,draft.revision)
  const snapshot=draft.snapshot(), v=snapshot.value
  const b:Brief05S={name:v.product??'',theme:v.topic??'',keywords:v.keywords??[],tags:v.tags??[],audience:v.audience??'',goal:goals05S.find(g=>g.label===v.goal)?.id??v.goal??'',styles:v.tone??[],facts:v.facts===undefined?[]:v.facts.split('\n').map((text,i)=>({id:`fact-${i}`,text})),min:snapshot.numbers.minWords??v.minWords??'',max:snapshot.numbers.maxWords??v.maxWords??'',unlimited:v.unlimitedWords,extra:v.prompt,images:v.imageCount,brandId:v.brand?.brandId??null,versionId:v.brand?.revisionId??null,useData:v.useData??false,platforms:v.platforms??[],versions:v.versions??1}
  const patch=(p:Partial<Brief05S>)=>{
    const map={name:'product',theme:'topic',keywords:'keywords',tags:'tags',audience:'audience',styles:'tone',extra:'prompt',images:'imageCount',useData:'useData',platforms:'platforms',versions:'versions',unlimited:'unlimitedWords'} as const
    for(const key of Object.keys(map) as (keyof typeof map)[])if(key in p)draft.update(map[key],p[key] as never)
    if('goal' in p)draft.update('goal',goals05S.find(g=>g.id===p.goal)?.label??p.goal)
    if('facts' in p)draft.update('facts',p.facts!.map(f=>f.text).join('\n'))
    if('min' in p)draft.setNumeric('minWords',String(p.min))
    if('max' in p)draft.setNumeric('maxWords',String(p.max))
    if('brandId' in p||'versionId' in p)draft.update('brand',p.brandId&&p.versionId?{brandId:p.brandId,revisionId:p.versionId}:null)
  }
  return {b,patch,snapshot}
}
export function useStudioEstimate05F(platforms:string[],versions:number,images:number,refresh:number) {
  const account=useStudioAccount05F(),owner=account?.user.id??'',epoch=draft.epoch()
  const key=JSON.stringify([owner,epoch,platforms,versions,images,refresh,account?.gates])
  const [state,setState]=useState<{key:string;value?:Awaited<ReturnType<typeof readCreationEstimate05F>>;error?:string}>({key:''})
  useEffect(()=>{
    if(!serviceMode05F||!owner)return
    let active=true
    const timer=setTimeout(()=>{void readCreationEstimate05F({platforms,versions,imageCount:images},owner).then(value=>{
      if(active&&draft.epoch()===epoch)setState({key,value})
    }).catch(e=>{if(active&&draft.epoch()===epoch)setState({key,error:e.message})})},200)
    return()=>{active=false;clearTimeout(timer)}
  },[key])
  return !owner?{error:'服务未连接；请刷新账户状态'}:state.key===key?state:{loading:true}
}
type Run = {copyInput:unknown;imageInput:unknown|null;copyId?:string;imageId?:string;finished:boolean}
type State = {owner:string;epoch:number;status:'idle'|'generating'|'completed'|'partial'|'failed'|'unknown';message:string;copy?:Job05F;image?:Job05F;runId:number}
const activeStudioRuns=new Set<string>()
const runKey=(owner:string)=>`yb05f-studio-run:${owner}`
const terminal=(j:Job05F)=>['completed','partial','failed','canceled'].includes(j.state)
export function useStudioGeneration05F() {
  const account=useStudioAccount05F(),owner=account?.user.id??'',epoch=draft.epoch()
  const empty:State={owner,epoch,status:'idle',message:'服务端就绪后可起笔',runId:0}
  const [stored,setState]=useState<State>(empty),lock=useRef(false),mounted=useRef(true),sequence=useRef(0)
  const state=stored.owner===owner&&stored.epoch===epoch?stored:empty
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false}},[])
  useEffect(()=>{
    lock.current=false
    if(!serviceMode05F||!owner)return
    let active=true
    const serial=sequence.current
    const check=()=>active&&serial===sequence.current&&draft.owner()===owner&&draft.epoch()===epoch
    void(async()=>{
      try {
        const raw=sessionStorage.getItem(runKey(owner));if(!raw)return
        const run:Run=JSON.parse(raw)
        if(!run||typeof run.finished!=='boolean'||!run.copyInput)throw Error('任务恢复记录损坏；请保留原记录，不要重复提交')
        const copy=run.copyId?await api05F<Job05F>(`/jobs/${run.copyId}`):undefined
        const image=run.imageId?await api05F<Job05F>(`/jobs/${run.imageId}`):undefined
        if(!check())return
        setState({...empty,copy,image,status:run.finished?(copy?.state==='completed'&&(!run.imageInput||image?.state==='completed')?'completed':copy?.delivered||image?.delivered?'partial':'failed'):'unknown',message:run.finished?'已从服务端恢复上次交付':'有待确认任务；再次起笔仅恢复原任务，不新建副本',runId:1})
      }catch(e){if(check())setState({...empty,status:'unknown',message:(e as Error).message})}
    })()
    return()=>{active=false}
  },[owner,epoch])
  const run=async(selection:CreationSelection05F)=>{
    if(lock.current||!owner)return
    if(activeStudioRuns.has(owner)){setState({...empty,status:'unknown',message:'原任务仍在查询，请稍后查询原任务；未新建任务'});return}
    sequence.current++;activeStudioRuns.add(owner)
    lock.current=true
    const guard=()=>draft.assertOwner(owner,epoch)
    const publish=(s:Partial<State>)=>{guard();if(mounted.current)setState(x=>({...x,...empty,...s}))}
    let journal:Run|undefined,copy:Job05F|undefined,image:Job05F|undefined
    const save=()=>{guard();sessionStorage.setItem(runKey(owner),JSON.stringify(journal))}
    try{
      guard()
      const raw=sessionStorage.getItem(runKey(owner)),old:Run|undefined=raw?JSON.parse(raw):undefined
      if(old&&!old.finished)journal=old
      else{
        const snapshot=draft.forRequest()
        journal={copyInput:buildCreationInput05F('copy',snapshot,selection),imageInput:snapshot.imageCount?buildCreationInput05F('image',snapshot,selection):null,finished:false}
        save()
      }
      publish({status:'generating',message:'服务端正在生成文案；输入改动仅用于下一次新任务'})
      copy=journal.copyId?await api05F<Job05F>(`/jobs/${journal.copyId}`):undefined
      if(!copy||!terminal(copy))copy=await generateJob05F(journal.copyInput,{returnTerminal:true,onProgress:j=>{guard();journal!.copyId=j.id;save()}})
      guard();journal.copyId=copy.id;save()
      if(!terminal(copy)){publish({status:'unknown',message:'文案任务结果未知；仅可查询原任务，未自动发起图片任务',copy});return}
      if(copy.delivered&&journal.imageInput){
        publish({status:'generating',message:`文案已交付 ${copy.delivered}/${copy.requested}；正在生成配图`,copy})
        image=journal.imageId?await api05F<Job05F>(`/jobs/${journal.imageId}`):undefined
        if(!image||!terminal(image))image=await generateJob05F(journal.imageInput,{returnTerminal:true,onProgress:j=>{guard();journal!.imageId=j.id;save()}})
        guard();journal.imageId=image.id;save()
        if(!terminal(image)){publish({status:'unknown',message:'图片任务结果未知；文案已保留，查询原任务不会重新生成文案',copy,image});return}
      }
      journal.finished=true;save()
      const complete=copy.state==='completed'&&(!journal.imageInput||image?.state==='completed')
      const status=complete?'completed':copy.delivered||image?.delivered?'partial':'failed'
      publish({status,message:`${status==='completed'?'成功':status==='partial'?'部分成功':'失败'}：交付 ${copy.delivered}/${copy.requested} 篇文案、${image?.delivered??0} 张图${copy.error||image?.error?`；${copy.error??image?.error}`:''}`,copy,image,runId:state.runId+1})
    }catch(e){
      if(draft.epoch()!==epoch||draft.owner()!==owner)return
      const status=Number((e as {status?:number}).status)
      const definite=!journal||[400,401,402,403,404,409,413,422,429].includes(status)
      if(definite&&journal){journal.finished=true;try{save()}catch{/* preserve journal on storage rejection */}}
      publish({status:definite?(copy?.delivered?'partial':'failed'):'unknown',copy,image,message:`${definite?'提交失败':'提交结果未知，请查询原任务；未自动重发'}：${(e as Error).message}`})
    }finally{activeStudioRuns.delete(owner);if(draft.epoch()===epoch)lock.current=false}
  }
  const gen:GenDemo={busy:state.status==='generating',phase:state.status==='generating'?'generating':state.status==='completed'||state.status==='partial'?'done':'idle',runId:state.runId,run:()=>{}}
  return {state,gen,run}
}

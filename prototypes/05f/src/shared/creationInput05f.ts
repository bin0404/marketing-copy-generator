// Author: 李斌. One lossless, peer-field contract for the P01 brief; no prompt inference.
import { creationAmounts05F } from './creationEstimate05f.ts'
export type CreationFields05F = {
  prompt: string
  product?: string
  topic?: string
  keywords?: string[]
  tags?: string[]
  goal?: string
  facts?: string
  writingStyle?: string
  minWords?: number
  maxWords?: number
  unlimitedWords?: boolean
  wordCount?: string
  specification?: string
  sellingPoints?: string[]
  audience?: string
  tone?: string[]
  toneTraits?: { label: string; value: number }[]
  campaign?: string
  contentKind?: string
  imageStyle?: string
  imageDimensions?: { width: number; height: number }
  platformRequirements?: { platform: string; kind: string; length: string }[]
}
export const creationTextFields05F = ['product','topic','goal','wordCount','specification','audience','campaign','contentKind','imageStyle','facts','writingStyle'] as const
export const creationListFields05F = ['keywords','tags','sellingPoints','tone'] as const
export type CreationDraft05F = CreationFields05F & { references: string[]; imageCount: number; imageSize?: string; imageResolution?: string; platforms?: string[]; versions?: number; brand?: {brandId:string;revisionId:string} | null; useData?: boolean }
export type CreationSelection05F = {
  platforms: string[]; versions: number
  brand?: { brandId: string; revisionId: string } | null
  marketing?: unknown
  campaign?: string; contentKind?: string
  platformRequirements?: CreationFields05F['platformRequirements']
}
export function buildCreationInput05F(kind: 'copy'|'image', draft: CreationDraft05F, selection: CreationSelection05F) {
  const issues = validateCreationDraft05F(draft)
  if (issues.length) throw new Error(issues.map(issue => `${issue.field}：${issue.message}`).join('；'))
  const { references, imageCount, imageSize, imageResolution, platforms: _platforms, versions: _versions, brand: _brand, useData: _useData, ...fields } = structuredClone(draft)
  const { brand, marketing, ...selected } = structuredClone(selection)
  const amounts=creationAmounts05F({...selected,imageCount})
  if(kind==='copy' && !selected.platforms.length)throw new Error('请选择至少一个发布平台')
  for (const [key, value] of Object.entries(selected)) {
    if (key in fields && JSON.stringify(fields[key as keyof typeof fields]) !== JSON.stringify(value)) {
      throw new Error(`创作字段冲突：${key}；请确认后再生成`)
    }
  }
  return {
    ...fields, ...selected, kind,
    count: amounts[kind],
    referenceIds: references,
    ...(kind === 'image' ? { size: imageSize ?? '3:4', resolution: imageResolution ?? '2K' } : {}),
    ...(brand ? { brandId: brand.brandId, brandRevision: brand.revisionId } : {}),
    ...(marketing != null ? { marketing } : {}),
  }
}
export type DraftStorage05F = Pick<Storage, 'getItem'|'setItem'|'removeItem'>
export type NumericInput05F = 'imageCount'|'minWords'|'maxWords'
export const draftKey05F = (owner:string) => `yb05f-creation-v1:${owner}`
// Tab-local refresh protection is not a cloud save. Identity transitions destroy the previous draft.
export function createCreationDraft05F(initial: CreationDraft05F, persistence?: {storage:()=>DraftStorage05F; notice:(message:string)=>void}) {
  let owner = '', epoch = 0, revision = 0, persistenceBlocked = false
  const value = structuredClone(initial), numbers:Partial<Record<NumericInput05F,string>> = {}
  const listeners = new Set<() => void>(), edits = new Set<() => void>()
  const notice = (message:string) => persistence?.notice(message)
  const issues = () => {
    const errors=validateCreationDraft05F(value)
    for(const [field,raw] of Object.entries(numbers)) if (!(raw === '' && field !== 'imageCount') && !/^\d+$/.test(raw)) errors.push({field,message:'请输入整数或将可选字数留空'})
    return errors
  }
  const save = () => {
    if (!persistence || !owner) return false
    if (persistenceBlocked) { notice('原始损坏草稿仍保留；请先导出或明确清除后再保存'); return false }
    try { persistence.storage().setItem(draftKey05F(owner),JSON.stringify({version:1,owner,value,numbers})); return true }
    catch { notice('创作草稿保存失败，当前输入仍在内存中；刷新前请复制备份'); return false }
  }
  const changed = () => { revision++; edits.forEach(fn=>fn()); save() }
  const update = <K extends keyof CreationDraft05F>(field:K,next:CreationDraft05F[K],expected=epoch) => {
    if(expected!==epoch)return false
    const allowed=new Set(['prompt',...creationTextFields05F,...creationListFields05F,'toneTraits','imageDimensions','platformRequirements','minWords','maxWords','unlimitedWords','references','imageCount','imageSize','imageResolution','platforms','versions','brand','useData'])
    if(!allowed.has(field))throw new Error('未知创作字段')
    if(next===undefined)delete value[field];else value[field]=structuredClone(next)
    if(['imageCount','minWords','maxWords'].includes(field))delete numbers[field as NumericInput05F]
    changed();return true
  }
  return {
    value,
    owner: () => owner,
    epoch: () => epoch,
    revision: () => revision,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener) } },
    subscribeEdits: (listener:()=>void) => { edits.add(listener); return () => { edits.delete(listener) } },
    snapshot: () => structuredClone({value,numbers,issues:issues()}),
    issues, save, update,
    forRequest() { const errors=issues();if(errors.length)throw new Error(errors.map(x=>`${x.field}：${x.message}`).join('；'));return structuredClone(value) },
    setNumeric(field:NumericInput05F,raw:string,expected=epoch) {
      if(expected!==epoch)return false
      numbers[field]=raw
      if(raw==='' && field!=='imageCount')delete value[field]
      else value[field]=/^\d+$/.test(raw)?Number(raw):NaN
      changed();return true
    },
    stepImages(delta:-1|1,expected=epoch) {
      if(expected!==epoch || !Number.isInteger(value.imageCount) || value.imageCount<0 || value.imageCount>9)return false
      return update('imageCount',Math.min(9,Math.max(0,value.imageCount+delta)),expected)
    },
    changeOwner(next: string) {
      if (next === owner) return false
      if(persistence && owner)try{persistence.storage().removeItem(draftKey05F(owner))}catch{notice('旧账户草稿清理失败；新账户不会读取旧账户命名空间')}
      owner = next; epoch++; persistenceBlocked=false
      for (const key of Object.keys(value)) delete (value as unknown as Record<string, unknown>)[key]
      for (const key of Object.keys(numbers))delete numbers[key as NumericInput05F]
      Object.assign(value, structuredClone(initial))
      if(persistence && owner) {
        let raw:string|null=null
        try {
          raw=persistence.storage().getItem(draftKey05F(owner))
          if(raw!==null){
            const saved=JSON.parse(raw)
            const allowed=new Set([...Object.keys(initial),...creationTextFields05F,...creationListFields05F,'prompt','toneTraits','imageDimensions','platformRequirements','minWords','maxWords','unlimitedWords','references','imageCount','imageSize','imageResolution','platforms','versions','brand','useData'])
            if(saved.version!==1||saved.owner!==owner||!saved.value||typeof saved.value!=='object'||Array.isArray(saved.value)||Object.keys(saved.value).some(k=>!allowed.has(k))||!saved.numbers||typeof saved.numbers!=='object'||Array.isArray(saved.numbers)||Object.entries(saved.numbers).some(([k,v])=>!['imageCount','minWords','maxWords'].includes(k)||typeof v!=='string'||v.length>64))throw Error('SHAPE')
            // Restore invalid numeric edits as edits, never trust them as generation values.
            const candidate={...saved.value}
            for(const [k,rawNumber] of Object.entries(saved.numbers) as [NumericInput05F,string][]){if(rawNumber===''&&k!=='imageCount')delete candidate[k];else candidate[k]=/^\d+$/.test(rawNumber)?Number(rawNumber):NaN}
            const structural=validateCreationDraft05F(candidate).filter(x=>!['minWords','maxWords','unlimitedWords','imageCount'].includes(x.field))
            if(structural.length)throw Error('SHAPE')
            if(!('imageCount' in saved.value)&&!('imageCount' in saved.numbers))throw Error('SHAPE')
            if(saved.value.unlimitedWords!==undefined&&typeof saved.value.unlimitedWords!=='boolean')throw Error('SHAPE')
            for(const key of ['imageCount','minWords','maxWords'])if(!(key in saved.numbers)&&saved.value[key]!==undefined&&!Number.isSafeInteger(saved.value[key]))throw Error('SHAPE')
            for(const key of Object.keys(value))delete (value as unknown as Record<string,unknown>)[key]
            Object.assign(value,candidate);Object.assign(numbers,saved.numbers)
          }
        }catch{
          persistenceBlocked=true
          notice(raw===null?'创作草稿读取失败；当前使用初始输入':'创作草稿损坏；已恢复初始输入并保留原始存储，不覆盖损坏内容')
        }
      }
      revision++;listeners.forEach(listener => listener());edits.forEach(listener=>listener())
      return true
    },
    assertOwner(expected: string, expectedEpoch: number) {
      if (!expected || owner !== expected || epoch !== expectedEpoch) throw new Error('账户已变化，原需求未发送或应用；请在当前账户重新填写')
    },
    setPrompt(prompt: string, expected: number) { return update('prompt',prompt,expected) },
  }
}

export type InputIssue05F = { field: string; message: string }
export const imageRatios05F = ['1:1','4:3','3:4','16:9','9:16','3:2','2:3','2:1','1:2','21:9','9:21','auto'] as const
export function validateCreationFields05F(raw: Record<string, unknown>): InputIssue05F[] {
  const issues: InputIssue05F[] = [], add = (field:string,message:string) => issues.push({field,message})
  for (const key of ['prompt',...creationTextFields05F]) {
    if (raw[key] === undefined && key !== 'prompt') continue
    const limit = key === 'prompt' || key === 'facts' ? 16000 : 2000
    if (typeof raw[key] !== 'string' || raw[key].length > limit) add(key,`必须是最多 ${limit} 个字符的文本`)
  }
  for (const key of creationListFields05F) if (raw[key] !== undefined) {
    if (!Array.isArray(raw[key]) || raw[key].length > 100 || raw[key].some(x => typeof x !== 'string' || x.length > 1000)) add(key,'最多 100 项，每项最多 1000 个字符')
  }
  for (const key of ['minWords','maxWords']) if (raw[key] !== undefined && (!Number.isSafeInteger(raw[key]) || Number(raw[key]) < 0)) add(key,'请输入非负安全整数或留空')
  if (raw.unlimitedWords !== undefined && typeof raw.unlimitedWords !== 'boolean') add('unlimitedWords','必须是布尔值')
  if (typeof raw.minWords === 'number' && typeof raw.maxWords === 'number' && raw.minWords > raw.maxWords) add('maxWords','字数上限不能小于下限')
  if (raw.unlimitedWords === true && (raw.minWords !== undefined || raw.maxWords !== undefined)) add('unlimitedWords','不限与字数上下限不能同时设置，请明确选择；未自动清空任何值')
  if (raw.toneTraits !== undefined && (!Array.isArray(raw.toneTraits) || raw.toneTraits.length > 50 || raw.toneTraits.some(x => !x || typeof x.label !== 'string' || x.label.length > 100 || !Number.isInteger(x.value) || x.value < 0 || x.value > 100))) add('toneTraits','语气强度必须在 0–100 之间')
  if (raw.imageDimensions !== undefined) {
    const d=raw.imageDimensions as {width?:unknown;height?:unknown}|null
    if (!d || ![d.width,d.height].every(x => Number.isInteger(x) && Number(x)>0 && Number(x)<=16384)) add('imageDimensions','期望像素必须为 1–16384 的整数；不代表已支持精确像素输出')
  }
  if (raw.platformRequirements !== undefined && (!Array.isArray(raw.platformRequirements) || raw.platformRequirements.length>8 || raw.platformRequirements.some(x => !x || !['platform','kind','length'].every(k => typeof x[k]==='string' && x[k].length<=(k==='platform'?60:100))))) add('platformRequirements','平台要求格式不合法')
  return issues
}
export function validateCreationDraft05F(draft:CreationDraft05F): InputIssue05F[] {
  const issues=validateCreationFields05F(draft as unknown as Record<string,unknown>)
  if(draft.platforms!==undefined || draft.versions!==undefined)try{creationAmounts05F({platforms:draft.platforms??[],versions:draft.versions??1,imageCount:0})}catch(e){issues.push({field:'platforms',message:(e as Error).message})}
  if(draft.brand!=null && (!/^[-\w]{1,120}$/.test(draft.brand.brandId)||!/^[-\w]{1,120}$/.test(draft.brand.revisionId)))issues.push({field:'brand',message:'品牌与修订 ID 不合法'})
  if(draft.useData!==undefined && typeof draft.useData!=='boolean')issues.push({field:'useData',message:'营销摘要开关不合法'})
  if (!Number.isInteger(draft.imageCount) || draft.imageCount<0 || draft.imageCount>9) issues.push({field:'imageCount',message:'图片数量必须为 0–9 的整数'})
  if (!Array.isArray(draft.references) || draft.references.length>14 || new Set(draft.references).size!==draft.references.length || draft.references.some(x=>typeof x!=='string'||!/^[-\w]{1,120}$/.test(x))) issues.push({field:'references',message:'参考图必须是最多 14 个不同的合法资产 ID'})
  if (draft.imageSize!==undefined && !(imageRatios05F as readonly string[]).includes(draft.imageSize)) issues.push({field:'imageSize',message:'请选择受支持的宽高比'})
  if (draft.imageResolution!==undefined && !['2K','4K'].includes(draft.imageResolution)) issues.push({field:'imageResolution',message:'仅支持 2K 或 4K'})
  if (draft.imageSize==='auto' && !draft.references?.length) issues.push({field:'imageSize',message:'auto 比例需要参考图'})
  return issues
}

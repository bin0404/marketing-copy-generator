// Author: 李斌. One lossless, peer-field contract for the P01 brief; no prompt inference.
export type CreationFields05F = {
  prompt: string
  product?: string
  topic?: string
  keywords?: string[]
  tags?: string[]
  goal?: string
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
export const creationTextFields05F = ['product','topic','goal','wordCount','specification','audience','campaign','contentKind','imageStyle'] as const
export const creationListFields05F = ['keywords','tags','sellingPoints','tone'] as const
export type CreationDraft05F = CreationFields05F & { references: string[]; imageCount: number }
export type CreationSelection05F = {
  platforms: string[]; versions: number
  brand?: { brandId: string; revisionId: string } | null
  marketing?: unknown
  campaign?: string; contentKind?: string
  platformRequirements?: CreationFields05F['platformRequirements']
}
export function buildCreationInput05F(kind: 'copy'|'image', draft: CreationDraft05F, selection: CreationSelection05F) {
  const { references, imageCount, ...fields } = structuredClone(draft)
  const { brand, marketing, ...selected } = structuredClone(selection)
  for (const [key, value] of Object.entries(selected)) {
    if (key in fields && JSON.stringify(fields[key as keyof typeof fields]) !== JSON.stringify(value)) {
      throw new Error(`创作字段冲突：${key}；请确认后再生成`)
    }
  }
  return {
    ...fields, ...selected, kind,
    count: kind === 'copy' ? selected.platforms.length * selected.versions : imageCount,
    referenceIds: references,
    ...(kind === 'image' ? { size: '3:4', resolution: '2K' } : {}),
    ...(brand ? { brandId: brand.brandId, brandRevision: brand.revisionId } : {}),
    ...(marketing != null ? { marketing } : {}),
  }
}
// All private mutable draft values are destroyed on identity change, including delayed input events.
export function createCreationDraft05F(initial: CreationDraft05F) {
  let owner = '', epoch = 0
  const value = structuredClone(initial), listeners = new Set<() => void>()
  return {
    value,
    owner: () => owner,
    epoch: () => epoch,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener) } },
    changeOwner(next: string) {
      if (next === owner) return false
      owner = next; epoch++
      for (const key of Object.keys(value)) delete (value as unknown as Record<string, unknown>)[key]
      Object.assign(value, structuredClone(initial))
      listeners.forEach(listener => listener())
      return true
    },
    assertOwner(expected: string, revision: number) {
      if (!expected || owner !== expected || epoch !== revision) throw new Error('账户已变化，原需求未发送或应用；请在当前账户重新填写')
    },
    setPrompt(prompt: string, revision: number) {
      if (epoch === revision) value.prompt = prompt
    },
  }
}

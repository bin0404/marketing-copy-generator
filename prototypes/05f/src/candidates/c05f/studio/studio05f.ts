import type { IconName } from '../../../shared/Icon'
import { product, request, tone } from '../../../shared/content'
import { orbit05F, versionRange05F } from '../channels05f'

/**
 * #/fusion/studio — data for the isolated P01 creation-input prototype. Everything stays in
 * component state: no model, API or storage call stands behind it.
 */

export type GoalId = 'seed' | 'convert' | 'launch' | 'retain' | 'story'
export const goals05S: { id: GoalId; label: string; hint: string; icon: IconName }[] = [
  { id: 'seed', label: '种草收藏', hint: '激发兴趣，引导收藏关注', icon: 'bookmark' },
  { id: 'convert', label: '预售转化', hint: '突出价格与时间，促成加购', icon: 'zap' },
  { id: 'launch', label: '新品认知', hint: '讲清是什么、哪里不同', icon: 'sparkles' },
  { id: 'retain', label: '老客复购', hint: '唤起体验，给出回购理由', icon: 'refresh' },
  { id: 'story', label: '品牌故事', hint: '传递产地、工艺与理念', icon: 'heart' },
]
export const goalById05S = Object.fromEntries(goals05S.map((g) => [g.id, g])) as Record<GoalId, (typeof goals05S)[number]>

export const audiencePresets05S = [product.audience, '通勤上班族', '大学生与职场新人', '茶饮爱好者', '节日送礼人群']
export const styleOptions05S = ['温和', '克制', '画面感', '亲切', '专业', '活泼', '文艺', '幽默']
export const themeSuggestions05S = ['双11预售 · 秋日冷泡', '办公室下午茶', '桂花季限定']
export const phrases05S = ['结尾引导收藏', '加入一个真实使用场景', '避免夸大功效', '少用感叹号', '提到冷藏后口感更好']
export const lengthPresets05S = [
  { label: '短文', min: 80, max: 150, note: '朋友圈 · 微博' },
  { label: '中篇', min: 300, max: 400, note: '小红书笔记' },
  { label: '长文', min: 800, max: 1200, note: '公众号推文' },
]

export const LIMITS05S = { keywords: 100, tags: 100, facts: 100, styles: 100, images: 9, extra: 16000, lenMin: 50, lenMax: 2000, lenStep: 10 }

/** The four sample scenes cycle across the nine image frames. */
export const frameScenes05S = ['box', 'desk', 'ice', 'flower'] as const

export type Fact05S = { id: string; text: string }
export type Token05S = 'audience' | 'goal' | 'style' | 'length'

export type Brief05S = {
  name: string
  theme: string
  keywords: string[]
  tags: string[]
  audience: string
  goal: string
  styles: string[]
  facts: Fact05S[]
  min: number | string
  max: number | string
  unlimited?: boolean
  extra: string
  images: number
  /** null = create without a brand style. */
  brandId: string | null
  versionId: string | null
  useData: boolean
  platforms: string[]
  versions: number
}

let seq = 0
export const factId05S = () => `f${Date.now().toString(36)}${(++seq).toString(36)}`

export function initialBrief05S(brand: { brandId: string | null; versionId: string | null }): Brief05S {
  return {
    name: product.name,
    theme: themeSuggestions05S[0],
    keywords: ['冷泡', '桂花香', '办公室', '零糖'],
    tags: ['#冷泡茶', '#桂花乌龙', '#办公室好物', '#双11预售'],
    audience: product.audience,
    goal: 'seed',
    styles: [...tone.tags],
    facts: [...product.points, product.spec, '双11预售六瓶到手价 59 元，10 月 31 日 20:00 开售'].map((text) => ({ id: factId05S(), text })),
    min: 300,
    max: 400,
    extra: request.text,
    images: 3,
    brandId: brand.brandId,
    versionId: brand.versionId,
    useData: true,
    platforms: orbit05F.map((c) => c.id),
    versions: versionRange05F.initial,
  }
}

export type Check05S = { id: 'name' | 'theme' | 'facts' | 'platforms'; label: string; ok: boolean }

/** Required before 起笔; everything else has a usable default. */
export function checks05S(b: Brief05S): Check05S[] {
  return [
    { id: 'name', label: '商品名称', ok: b.name.trim().length > 0 },
    { id: 'theme', label: '主题', ok: b.theme.trim().length > 0 },
    { id: 'facts', label: '商品事实', ok: b.facts.some((f) => f.text.trim()) },
    { id: 'platforms', label: '平台', ok: b.platforms.length > 0 },
  ]
}

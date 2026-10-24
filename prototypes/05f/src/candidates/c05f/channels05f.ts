import type { IconName } from '../../shared/Icon'
import { batch, copy } from '../../shared/content'

export type Channel05F = {
  id: string
  name: string
  kind: string
  limit: string
  icon: IconName
  /** Selected for this batch; selected channels ride the orbit in list order. */
  on: boolean
  /** Opening of this channel's version A, previewed on its orbit card. */
  draft?: { title: string; body: string; tags: string[] }
}

const plain = (i: number) => copy.paragraphs[i].map((s) => s.t).join('')

/**
 * Display configuration for the fusion workbench, not a platform registry: the orbit, tabs
 * and every count follow whichever rows are selected, so another platform is one more row.
 */
export const channels05F: Channel05F[] = [
  {
    id: 'xhs',
    name: '小红书',
    kind: '种草笔记',
    limit: '300–400 字',
    icon: 'bookmark',
    on: true,
    draft: { title: copy.title, body: plain(0), tags: copy.tags.slice(0, 2) },
  },
  {
    id: 'dy',
    name: '抖音',
    kind: '口播脚本',
    limit: '30 秒',
    icon: 'play',
    on: true,
    draft: {
      title: '三分钟，摇出一瓶桂花秋天',
      body: '【0–3 秒】镜头推近琥珀色茶汤：“下午这杯奶茶，换掉吧。”【4–20 秒】茶包丢进矿泉水瓶，轻轻摇一摇……',
      tags: ['#冷泡茶', '#办公室好物'],
    },
  },
  {
    id: 'pyq',
    name: '微信朋友圈',
    kind: '短文案',
    limit: '80 字',
    icon: 'heart',
    on: true,
    draft: {
      title: '工位上的一瓶秋天',
      body: '安溪乌龙配鲜桂花，冷水三分钟就出香，零糖也有回甘。双11预售六瓶 59 元，10 月 31 日 20:00 开抢。',
      tags: ['#双11预售'],
    },
  },
  {
    id: 'gzh',
    name: '微信公众号',
    kind: '图文推送',
    limit: '800 字',
    icon: 'fileText',
    on: true,
    draft: {
      title: '一瓶冷泡茶里的桂花秋天',
      body: '从安溪茶园到你的工位：鲜桂花一层层窨进乌龙，只为冷水三分钟，也能喝到完整的花香与回甘。',
      tags: ['#品牌故事', '#冷泡茶'],
    },
  },
  { id: 'tb', name: '淘宝', kind: '详情卖点', limit: '5 条', icon: 'grid', on: false },
  { id: 'wb', name: '微博', kind: '短博文', limit: '140 字', icon: 'globe', on: false },
]

/** Channels in this batch, in tab and orbit order. */
export const orbit05F = channels05F.filter((c) => c.on)

export type Plan05F = { platforms: number; versions: number; total: number; letters: string[] }

/** Batch size, always derived from the selected channels and the versions-per-platform setting. */
export function plan05F(versions: number, platforms = orbit05F.length): Plan05F {
  return {
    platforms,
    versions,
    total: platforms * versions,
    letters: Array.from({ length: versions }, (_, i) => String.fromCharCode(65 + i)),
  }
}

/** Versions per platform start from the shared batch setting; the brief's stepper changes it. */
export const versionRange05F = { min: 1, max: 3, initial: batch.versions }

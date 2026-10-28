import type { IconName } from '../../shared/Icon'
import { copy, imageGen, product, project, type ArtScene, type Segment } from '../../shared/content'

/*
 * P04 作品库 — local mock data (no backend). Three record kinds stay separate:
 *  · Work05F    历史作品: a saved piece with its version history (v1…vn) and images.
 *  · favorite   我的收藏: a flag on a saved work, never a copy of it.
 *  · Stash05F   暂存内容: a loose title, body or image kept for recombining later.
 * Editor05F is what P01 currently shows; it is saved into a work as a new version.
 */

/** Day the mock library was written: seed works keep these historical dates; new saves use the real clock (stamp). */
export const SEED_DAY = '2026-10-22'
export const STASH_LIMIT = 30
export const ME = '林知夏'

export type LibImage05F = { assetId?: string; url?: string; id: string; scene: ArtScene; label: string; ratio: string; expired?: boolean }
export type Origin05F = 'ai' | 'edit' | 'restore' | 'combine'
export type WorkVersion05F = {
  id: string
  label: string
  title: string
  paragraphs: Segment[][]
  tags: string[]
  images: LibImage05F[]
  savedAt: string
  author: string
  note: string
  origin: Origin05F
  /** The original P01 copy with its highlight marks and suggestion badges. */
  annotated?: boolean
}
export type Work05F = {
  id: string
  platform: string
  kind: string
  campaign: string
  product: string
  brand: string
  owner: string
  role: 'owner' | 'viewer'
  favorite: boolean
  createdAt: string
  /** Newest first. */
  versions: WorkVersion05F[]
  currentId: string
}
export type StashKind05F = 'title' | 'body' | 'image'
export type Stash05F = { id: string; kind: StashKind05F; text?: string; image?: LibImage05F; from: string; workId?: string; createdAt: string }
export type Editor05F = {
  generationVersion?: string
  workId: string | null
  versionId: string | null
  baseLabel: string | null
  platform: string
  kind: string
  campaign: string
  product: string
  title: string
  paragraphs: Segment[][]
  tags: string[]
  images: LibImage05F[]
  annotated: boolean
  dirty: boolean
  reason: string
  origin: Origin05F
  savedAt: string | null
}

let seq = 0
export const lid = (p: string) => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`
const pad = (n: number) => String(n).padStart(2, '0')
const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
/** Local date of the operation, 'YYYY-MM-DD'. */
export const today05 = () => ymd(new Date())
/** Local time of the operation as 'YYYY-MM-DD HH:mm': the seed format, so string order stays chronological. */
export const stamp = () => {
  const d = new Date()
  return `${ymd(d)} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}
/** '2026-10-22 16:02' → '今天 16:02' / '昨天 18:40' / '9/28 10:32' / '2025/9/28 10:32', relative to the real date. */
export function when05(s: string) {
  const [d, t = ''] = s.split(' ')
  const now = new Date()
  if (d === ymd(now)) return `今天 ${t}`
  if (d === ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))) return `昨天 ${t}`
  const [y, m, dd] = d.split('-')
  return `${Number(y) === now.getFullYear() ? '' : `${y}/`}${Number(m)}/${Number(dd)} ${t}`.trim()
}
export const textOf = (paras: Segment[][]) => paras.map((p) => p.map((s) => s.t).join(''))
export const charsOf = (paras: Segment[][]) => textOf(paras).join('').replace(/\s/g, '').length
export const plain = (lines: string[]): Segment[][] => lines.map((t) => [{ t }])
export const curOf = (w: Work05F) => w.versions.find((v) => v.id === w.currentId) ?? w.versions[0]
export const nextVer = (w: Work05F) => `v${Math.max(0, ...w.versions.map((v) => Number(v.label.slice(1)) || 0)) + 1}`
export const originLabel: Record<Origin05F, string> = { ai: 'AI 生成', edit: '人工修改', restore: '版本恢复', combine: '暂存组合' }

export type ExportPiece05F = { workId: string; versionId: string; title: string; paragraphs: Segment[][]; tags: string[]; images: LibImage05F[]; platform: string; kind: string; label: string }
export const pieceOf = (w: Work05F, v: WorkVersion05F): ExportPiece05F => ({ ...v, workId: w.id, versionId: v.id, platform: w.platform, kind: w.kind })
export function exportText05(p: ExportPiece05F) {
  return [p.title, '', ...textOf(p.paragraphs).flatMap((t) => [t, '']), p.tags.join(' '), '', `—— ${p.platform} · ${p.kind} · ${p.label} · 云笔工坊AI 作品库（原型导出）`].join('\n')
}
export const fileName05 = (s: string) => s.replace(/[\\/:*?"<>|\s｜]+/g, '_').slice(0, 36) || '作品'

export const platformMeta05: Record<string, { icon: IconName; color: string; short: string }> = {
  小红书: { icon: 'bookmark', color: '#d9634a', short: '小红书' },
  抖音: { icon: 'play', color: '#062b2f', short: '抖音' },
  微信朋友圈: { icon: 'heart', color: '#2fb3a3', short: '朋友圈' },
  微信公众号: { icon: 'fileText', color: '#0e6e6a', short: '公众号' },
}
export const platformKinds05: Record<string, string> = { 小红书: '种草笔记', 抖音: '口播脚本', 微信朋友圈: '短文案', 微信公众号: '图文推送' }
export const meta05 = (p: string) => platformMeta05[p] ?? { icon: 'fileText' as IconName, color: '#5b7472', short: p }

/* ---------------- seed data ---------------- */

const img = (id: string, scene: ArtScene, label: string, expired?: boolean): LibImage05F => ({ id, scene, label, ratio: '3:4', ...(expired ? { expired } : {}) })
const v = (id: string, label: string, savedAt: string, origin: Origin05F, note: string, title: string, paragraphs: Segment[][], tags: string[], images: LibImage05F[], author = ME): WorkVersion05F => ({
  id,
  label,
  title,
  paragraphs,
  tags,
  images,
  savedAt,
  author,
  note,
  origin,
})
const work = (id: string, platform: string, campaign: string, createdAt: string, versions: WorkVersion05F[], extra: Partial<Work05F> = {}): Work05F => ({
  id,
  platform,
  kind: platformKinds05[platform],
  campaign,
  product: product.name,
  brand: '山野茶事',
  owner: ME,
  role: 'owner',
  favorite: false,
  createdAt,
  versions,
  currentId: versions[0].id,
  ...extra,
})

const p01Images = imageGen.results.map((r, i) => img(`img-p01-${i}`, r.scene, r.label))
export const SEED_WORK = 'w-osm'
export const SEED_VER = 'w-osm-3'

export const seedWorks05F: Work05F[] = [
  work('w-osm', '小红书', project.campaign, '2026-10-21 17:12', [
    { ...v(SEED_VER, project.version, `${SEED_DAY} ${project.savedAt}`, 'edit', '采纳 2 条修改建议，补充价格锚点', copy.title, copy.paragraphs, copy.tags, p01Images), annotated: true },
    v(
      'w-osm-2',
      'v2',
      '2026-10-21 18:40',
      'ai',
      'AI 生成 · 品牌语气 v3',
      '三分钟，把桂花秋天泡进矿泉水瓶',
      plain([
        '同事总问我工位上那瓶琥珀色的茶是什么——是山野茶事的桂花乌龙冷泡茶。',
        '一袋茶包丢进矿泉水瓶，摇一摇，三分钟就能喝。桂花香先出来，乌龙的回甘在后面。',
        '零糖零卡，双11预售六瓶 59 元，记得先收藏。',
      ]),
      ['#冷泡茶', '#桂花乌龙', '#双11预售'],
      [img('img-osm2-a', 'desk', '工位午后'), img('img-osm2-b', 'ice', '冰镇特写')],
    ),
    v(
      'w-osm-1',
      'v1',
      '2026-10-21 17:12',
      'ai',
      '首次生成 · 品牌语气 v3',
      '桂花乌龙冷泡茶，办公室里的秋天',
      plain(['安溪乌龙配鲜桂花，冷水冲泡三分钟出香，清爽不涩。', '下午犯困的时候来一瓶，零糖零卡，比奶茶轻松。']),
      ['#冷泡茶', '#办公室好物'],
      [],
    ),
  ]),
  work(
    'w-dy',
    '抖音',
    project.campaign,
    '2026-10-22 11:05',
    [
      v(
        'w-dy-2',
        'v2',
        '2026-10-22 15:20',
        'edit',
        '价格锚点前置到开头 3 秒',
        '三分钟，摇出一瓶桂花秋天',
        plain([
          '【0–3 秒】镜头推近琥珀色茶汤：“六瓶 59 元，下午这杯奶茶，换掉吧。”',
          '【4–20 秒】茶包丢进矿泉水瓶，轻轻摇一摇，三分钟出香。桂花先到，乌龙的回甘慢慢跟上。',
          '【21–30 秒】零糖零卡，冰一下更好喝。10 月 31 日 20:00，记得回来加购。',
        ]),
        ['#冷泡茶', '#办公室好物'],
        [img('img-dy2', 'ice', '冰镇特写')],
      ),
      v(
        'w-dy-1',
        'v1',
        '2026-10-22 11:05',
        'ai',
        'AI 生成 · 口播 30 秒',
        '三分钟，摇出一瓶桂花秋天',
        plain([
          '【0–3 秒】镜头推近琥珀色茶汤：“下午这杯奶茶，换掉吧。”',
          '【4–20 秒】茶包丢进矿泉水瓶，轻轻摇一摇，三分钟出香。',
          '【21–30 秒】零糖零卡，双11预售六瓶 59 元。',
        ]),
        ['#冷泡茶'],
        [img('img-dy1', 'ice', '冰镇特写')],
      ),
    ],
    { favorite: true },
  ),
  work('w-pyq', '微信朋友圈', project.campaign, '2026-10-22 14:48', [
    v(
      'w-pyq-1',
      'v1',
      '2026-10-22 14:48',
      'ai',
      'AI 生成 · 80 字',
      '工位上的一瓶秋天',
      plain(['安溪乌龙配鲜桂花，冷水三分钟就出香，零糖也有回甘。双11预售六瓶 59 元，10 月 31 日 20:00 开抢。']),
      ['#双11预售'],
      [],
    ),
  ]),
  work(
    'w-gzh',
    '微信公众号',
    '品牌故事',
    '2026-10-19 16:00',
    [
      v(
        'w-gzh-2',
        'v2',
        '2026-10-20 21:30',
        'edit',
        '补充窨制工艺段落',
        '一瓶冷泡茶里的桂花秋天',
        plain([
          '从安溪茶园到你的工位，这瓶茶走了很长的路。',
          '每年九月，鲜桂花一层层铺进乌龙茶坯，静置、翻拌、再静置，七天里花香慢慢进了茶里。',
          '所以冷水三分钟，也能喝到完整的花香与回甘。',
          '这个秋天，把一瓶山野装进包里。',
        ]),
        ['#品牌故事', '#冷泡茶'],
        [img('img-gzh-a', 'box', '礼盒主图'), img('img-gzh-b', 'flower', '桂花静物')],
      ),
      v(
        'w-gzh-1',
        'v1',
        '2026-10-19 16:00',
        'ai',
        'AI 生成 · 图文 800 字（节选）',
        '一瓶冷泡茶里的桂花秋天',
        plain(['从安溪茶园到你的工位：鲜桂花一层层窨进乌龙，只为冷水三分钟，也能喝到完整的花香与回甘。']),
        ['#品牌故事'],
        [img('img-gzh1', 'box', '礼盒主图')],
      ),
    ],
    { favorite: true },
  ),
  work(
    'w-1012',
    '小红书',
    '日常种草',
    '2026-10-12 19:30',
    [
      v(
        'w-1012-2',
        'v2',
        '2026-10-12 21:08',
        'edit',
        '10/12 发布版本',
        '办公室冷泡茶｜下午三点的桂花香',
        plain([
          '下午三点，是工位最容易犯困的时候。',
          '我会从抽屉里拿一袋桂花乌龙，丢进刚买的矿泉水里，等开完一个短会，茶就好了。',
          '桂花香很轻，乌龙的底子很稳，喝完人是清醒的。',
        ]),
        ['#办公室好物', '#冷泡茶', '#下午茶'],
        [img('img-1012-a', 'desk', '工位午后'), img('img-1012-b', 'ice', '冰镇特写'), img('img-1012-c', 'flower', '桂花静物')],
      ),
      v(
        'w-1012-1',
        'v1',
        '2026-10-12 19:30',
        'ai',
        'AI 生成',
        '下午三点，来一瓶桂花冷泡茶',
        plain(['下午三点犯困，就泡一瓶桂花乌龙。', '冷水三分钟，花香清楚，回甘也在。']),
        ['#办公室好物'],
        [img('img-1012-1', 'desk', '工位午后')],
      ),
    ],
    { favorite: true },
  ),
  work(
    'w-mid',
    '小红书',
    '中秋礼赠',
    '2026-09-18 14:20',
    [
      v(
        'w-mid-3',
        'v3',
        '2026-09-20 20:16',
        'edit',
        '收紧结尾，去掉促销口吻',
        '月亮升起来之前，先泡一壶桂花乌龙',
        plain(['中秋的晚饭总是很满，饭后来一杯清口的茶刚刚好。', '桂花乌龙用冷水泡上，放进冰箱，等月亮升起来，花香也正好。', '礼盒里十二袋，分给家人，一人一瓶。']),
        ['#中秋礼物', '#桂花乌龙'],
        [img('img-mid-a', 'flower', '桂花静物'), img('img-mid-b', 'box', '礼盒主图')],
      ),
      v('w-mid-2', 'v2', '2026-09-19 11:02', 'edit', '改为家庭场景', '中秋饭后，一杯清口的桂花乌龙', plain(['中秋饭后，泡一壶桂花乌龙清清口。', '礼盒十二袋，适合带回家分给家人。']), ['#中秋礼物'], [img('img-mid2', 'box', '礼盒主图')]),
      v('w-mid-1', 'v1', '2026-09-18 14:20', 'ai', 'AI 生成', '中秋送礼，送一盒桂花秋天', plain(['中秋送礼不知道选什么？桂花乌龙冷泡茶礼盒，好看也好喝。']), ['#中秋礼物'], []),
    ],
    { favorite: true },
  ),
  work('w-gq', '小红书', '国庆出游', '2026-09-28 10:32', [
    v(
      'w-gq-1',
      'v1',
      '2026-09-28 10:32',
      'ai',
      'AI 生成 · 配图链接已过期',
      '把假期的山野，装进随身茶包',
      plain(['国庆出门，背包里放几袋冷泡茶包。', '路上买一瓶矿泉水，丢进去摇一摇，到景点刚好能喝。']),
      ['#国庆出游', '#随身茶包'],
      [img('img-gq', 'desk', '出游随拍', true)],
    ),
  ]),
  work(
    'w-share',
    '小红书',
    '秋季上新',
    '2026-10-06 15:10',
    [
      v(
        'w-share-2',
        'v2',
        '2026-10-09 17:40',
        'edit',
        '补充产品全称',
        '一器一用：随行杯里的秋日茶单',
        plain(['溪畔随行杯 380ml，杯盖内置滤网，冷泡热泡都顺手。', '这个秋天，我们把三款茶写进了一张小茶单：桂花乌龙、陈皮白茶、焙火铁观音。']),
        ['#一器一用', '#随行杯'],
        [img('img-share', 'ice', '随行杯冷泡')],
        '周以宁',
      ),
      v('w-share-1', 'v1', '2026-10-06 15:10', 'ai', 'AI 生成', '随行杯里的秋日茶单', plain(['一只随行杯，装下秋天的三款茶。']), ['#随行杯'], [], '周以宁'),
    ],
    { brand: '溪畔茶器', owner: '周以宁 · 溪畔市场部', role: 'viewer', product: '溪畔随行杯 380ml' },
  ),
  work('w-diary', '微信公众号', '品牌故事', '2026-09-15 09:30', [
    v(
      'w-diary-1',
      'v1',
      '2026-09-15 09:30',
      'edit',
      '人工撰写',
      '茶园日记：桂花开的那一周',
      plain(['九月中旬，茶园旁的桂花一夜之间开了。', '师傅说，窨花要赶在花开第二天的上午，香气最足。我们跟着采了三个早上。']),
      ['#茶园日记', '#品牌故事'],
      [],
    ),
  ]),
]

export const seedStash05F: Stash05F[] = [
  { id: 'st-t1', kind: 'title', text: '桂花香先飘出来，乌龙的回甘慢慢跟上', from: '把桂花秋天… · v3', workId: 'w-osm', createdAt: `${SEED_DAY} 16:08` },
  { id: 'st-t2', kind: 'title', text: '六瓶 59 元，替掉下午那杯奶茶', from: '三分钟，摇出一瓶… · v2', workId: 'w-dy', createdAt: `${SEED_DAY} 15:26` },
  { id: 'st-t3', kind: 'title', text: '月亮升起来之前，先泡一壶桂花乌龙', from: '月亮升起来之前… · v3', workId: 'w-mid', createdAt: '2026-09-20 20:20' },
  {
    id: 'st-b1',
    kind: 'body',
    text: '一袋茶包丢进矿泉水瓶，轻轻摇一摇，三分钟就能喝。桂花香先飘出来，乌龙的回甘慢慢跟上，清爽不涩。',
    from: '把桂花秋天… · v3',
    workId: 'w-osm',
    createdAt: `${SEED_DAY} 16:09`,
  },
  { id: 'st-b2', kind: 'body', text: '每年九月，鲜桂花一层层铺进乌龙茶坯，静置、翻拌、再静置，七天里花香慢慢进了茶里。', from: '一瓶冷泡茶里的… · v2', workId: 'w-gzh', createdAt: '2026-10-20 21:34' },
  { id: 'st-b3', kind: 'body', text: '零糖零卡，刚好替掉下午那杯奶茶。双11预售六瓶 59 元，10 月 31 日 20:00 记得回来加购。', from: '手动添加', createdAt: `${SEED_DAY} 10:12` },
  { id: 'st-i1', kind: 'image', image: img('img-st1', 'flower', '桂花静物'), from: '把桂花秋天… · v3', workId: 'w-osm', createdAt: `${SEED_DAY} 16:10` },
  { id: 'st-i2', kind: 'image', image: img('img-st2', 'box', '礼盒主图'), from: '一瓶冷泡茶里的… · v2', workId: 'w-gzh', createdAt: '2026-10-20 21:35' },
  { id: 'st-i3', kind: 'image', image: img('img-st3', 'ice', '冰镇特写'), from: '三分钟，摇出一瓶… · v2', workId: 'w-dy', createdAt: `${SEED_DAY} 15:27` },
]

export function editorOf(w: Work05F, ver: WorkVersion05F, patch: Partial<Editor05F> = {}): Editor05F {
  return {
    workId: w.id,
    versionId: ver.id,
    baseLabel: ver.label,
    platform: w.platform,
    kind: w.kind,
    campaign: w.campaign,
    product: w.product,
    title: ver.title,
    paragraphs: ver.paragraphs,
    tags: ver.tags,
    images: ver.images,
    annotated: !!ver.annotated,
    dirty: false,
    reason: '',
    origin: ver.origin,
    savedAt: ver.savedAt,
    ...patch,
  }
}
export const seedEditor05F = (): Editor05F => editorOf(seedWorks05F[0], seedWorks05F[0].versions[0])
export const short05 = (s: string, n = 9) => (s.length > n ? `${s.slice(0, n)}…` : s)

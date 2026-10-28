import { serviceMode05F } from '../../shared/service05f'
/**
 * P03 品牌中心 · 模拟数据.
 *
 * Three brand profiles for 林知夏's workspace: the main brand 山野茶事 (its v3 style matches
 * the 「品牌语气 · v3 · 已学习 36 篇」 shown on P01), a sub-brand that has not built a style
 * yet, and a partner brand shared read-only. Reference-copy parsing and the tone analysis are
 * local, deterministic stand-ins — nothing here calls DeepSeek, 混元, a database or a network.
 */
import { tone } from '../../shared/content'

export const BRAND_TODAY = serviceMode05F ? new Date().toLocaleDateString('sv-SE', { timeZone:'Asia/Shanghai' }) : '2026-10-22'
export const BRAND_QUOTA = 5
export const MIN_PIECES = 5

export type Role05F = 'owner' | 'viewer'
export type BrandKind05F = '主品牌' | '子品牌' | '合作品牌'

export type TraitKey = 'warm' | 'restrained' | 'visual' | 'pro' | 'friendly'
export type Traits05F = Record<TraitKey, number>
export const traitKeys: TraitKey[] = ['warm', 'restrained', 'visual', 'pro', 'friendly']
export const traitMeta: Record<TraitKey, { label: string; low: string; high: string }> = {
  warm: { label: '温和', low: '直接', high: '温和' },
  restrained: { label: '克制', low: '热烈', high: '克制' },
  visual: { label: '画面感', low: '陈述', high: '画面' },
  pro: { label: '专业度', low: '口语', high: '专业' },
  friendly: { label: '亲和力', low: '疏离', high: '亲和' },
}

export type Rule05F = { id: string; text: string; on: boolean; origin: 'ai' | 'manual' }
export type BanReason05F = '广告法' | '功效宣称' | '语气不符' | '平台规范'
export const banReasons05F: BanReason05F[] = ['广告法', '功效宣称', '语气不符', '平台规范']
export type Ban05F = { id: string; phrase: string; instead: string; reason: BanReason05F }
export type Style05F = { traits: Traits05F; rules: Rule05F[]; words: string[]; bans: Ban05F[]; sample: string }

export type Version05F = {
  id: string
  label: string
  createdAt: string
  author: string
  source: 'ai' | 'manual' | 'restore'
  pieces: number
  note: string
  style: Style05F
}

export type FileKind05F = 'txt' | 'md' | 'docx' | 'pdf' | 'paste'
export type RefFile05F = {
  id: string
  name: string
  kind: FileKind05F
  platform: string
  pieces: number
  chars: number
  uploadedAt: string
  status: 'parsing' | 'ready' | 'failed'
  error?: string
  included: boolean
  /** docx / pdf are not parsed in the prototype; their counts are simulated and labelled. */
  simulated?: boolean
  /** Plain text actually read from .txt / .md / pasted input (capped), used by the analysis. */
  text?: string
}

/** Unconfirmed edits. `aiWords` / `aiBans` mark what the analysis suggested, for highlighting. */
export type Draft05F = {
  baseId: string | null
  origin: 'ai' | 'manual'
  pieces: number
  createdAt: string
  style: Style05F
  aiWords: string[]
  aiBans: string[]
}

export type Brand05F = {
  id: string
  name: string
  kind: BrandKind05F
  color: string
  positioning: string
  audience: string
  intro: string
  role: Role05F
  owner: string
  createdAt: string
  updatedAt: string
  files: RefFile05F[]
  versions: Version05F[]
  currentId: string | null
  draft: Draft05F | null
}

/** Shown on P01 after 「用于创作」. */
export type BrandBrief05F = {
  brandId: string
  name: string
  kind: BrandKind05F
  color: string
  version: string
  versionDate: string
  traits: { label: string; value: number }[]
  words: string[]
  rules: number
  bans: number
  pieces: number
  linkedAt: string
}

/** Brand mark colours: tide, sand-tan, slate-teal, moss, deep-sea (no error rust). */
export const brandColors05F = ['#0E6E6A', '#C28A2E', '#5F7F7C', '#5E8C61', '#2F5D7C']

let uid = 0
export const nid = (p: string) => `${p}${Date.now().toString(36)}${(++uid).toString(36)}`

const r = (id: string, text: string, origin: Rule05F['origin'] = 'ai'): Rule05F => ({ id, text, on: true, origin })
const b = (id: string, phrase: string, instead: string, reason: BanReason05F): Ban05F => ({ id, phrase, instead, reason })

/* ---------------- 山野茶事 · styles v1–v3 ---------------- */

const syRules = [
  r('sy-r1', '多用短句与留白，单句不超过 25 字'),
  r('sy-r2', '先写场景画面，再引出产品卖点'),
  r('sy-r3', '称呼读者为「你」，不用「宝宝」「家人们」'),
  r('sy-r4', '感叹号每篇不超过 2 个，避免连用', 'manual'),
  r('sy-r5', '结尾用轻提醒收束，如「收藏起来，慢慢喝」', 'manual'),
  r('sy-r6', '卖点用具体动作或数字表达，如「冷泡三分钟」'),
]
const syBans = [
  b('sy-b1', '最好喝', '很耐喝', '广告法'),
  b('sy-b2', '家人们', '你', '语气不符'),
  b('sy-b3', '第一', '我们常喝的', '广告法'),
  b('sy-b4', '秒杀', '限时', '语气不符'),
  b('sy-b5', '降脂减肥', '零糖零卡', '功效宣称'),
  b('sy-b6', '震惊', '（删除）', '平台规范'),
]
const syV3: Style05F = {
  // The first three traits are exactly P01's 「品牌语气 · v3」.
  traits: { warm: tone.traits[0].value, restrained: tone.traits[1].value, visual: tone.traits[2].value, pro: 64, friendly: 81 },
  rules: syRules,
  words: ['慢一点', '山野', '一口回甘', '清清爽爽', '冷泡三分钟', '桂花香', '刚刚好', '留白'],
  bans: syBans,
  sample: '冷泡三分钟，桂花香慢慢浮上来。不必赶时间，这一杯，刚刚好。',
}
const syV2: Style05F = {
  traits: { warm: 86, restrained: 80, visual: 84, pro: 66, friendly: 78 },
  rules: syRules.slice(0, 5),
  words: ['慢一点', '山野', '一口回甘', '清清爽爽', '桂花香', '刚刚好'],
  bans: syBans.slice(0, 5),
  sample: '一口回甘，清清爽爽。山野里的桂花，装进了你的杯子。',
}
const syV1: Style05F = {
  traits: { warm: 82, restrained: 70, visual: 78, pro: 60, friendly: 80 },
  rules: syRules.slice(0, 3),
  words: ['慢一点', '山野', '一口回甘', '桂花香'],
  bans: syBans.slice(0, 2),
  sample: '山野的桂花香，一口回甘，慢一点喝。',
}

/* ---------------- 溪畔茶器 · shared read-only ---------------- */

const xpRules = [
  r('xp-r1', '强调材质与工艺细节，如「高硼硅玻璃」'),
  r('xp-r2', '少用形容词堆叠，每句只讲一个点'),
  r('xp-r3', '不使用网络流行语', 'manual'),
  r('xp-r4', '首次出现时使用产品全称「溪畔·随行杯」', 'manual'),
]
const xpBans = [b('xp-b1', '网红爆款', '人气款', '语气不符'), b('xp-b2', '永不破裂', '耐冷热温差', '广告法'), b('xp-b3', '绝绝子', '（删除）', '语气不符')]
const xpV2: Style05F = {
  traits: { warm: 72, restrained: 84, visual: 70, pro: 82, friendly: 66 },
  rules: xpRules,
  words: ['手作', '温润', '一器一用', '随行', '质感'],
  bans: xpBans,
  sample: '高硼硅玻璃杯身，冷热都稳。带上它，去溪边坐一会儿。',
}
const xpV1: Style05F = {
  traits: { warm: 70, restrained: 80, visual: 62, pro: 85, friendly: 60 },
  rules: xpRules.slice(0, 3),
  words: ['手作', '温润', '质感'],
  bans: xpBans.slice(0, 2),
  sample: '高硼硅玻璃，手作吹制，温润耐用。',
}

const file = (id: string, name: string, kind: FileKind05F, platform: string, pieces: number, chars: number, uploadedAt: string, extra: Partial<RefFile05F> = {}): RefFile05F => ({
  id,
  name,
  kind,
  platform,
  pieces,
  chars,
  uploadedAt,
  status: 'ready',
  included: true,
  ...extra,
})

export const initialBrands05F: Brand05F[] = [
  {
    id: 'shanye',
    name: '山野茶事',
    kind: '主品牌',
    color: brandColors05F[0],
    positioning: '新中式轻养生茶饮：把一杯好茶，做得简单而有画面',
    audience: '25–35 岁城市白领，注重健康、偏爱冷泡与便携；常在小红书、抖音获取种草内容，反感夸张的促销话术',
    intro: '山野茶事创立于 2019 年，源自福建安溪的家族茶园。坚持原产地直采与鲜花窨制，用冷泡、袋泡等轻量方式，让年轻人在通勤与办公间隙也能喝到一杯干净的好茶。',
    role: 'owner',
    owner: '林知夏',
    createdAt: '2026-05-08',
    updatedAt: '2026-09-30',
    // 14 + 8 + 6 + 5 + 3 = 36 included pieces, the 「已学习 36 篇」 behind v3.
    files: [
      file('sy-f1', '2026夏季_小红书种草笔记.docx', 'docx', '小红书', 14, 6820, '2026-09-28', { simulated: true }),
      file('sy-f2', '抖音口播稿_9月.txt', 'txt', '抖音', 8, 3460, '2026-09-26'),
      file('sy-f3', '淘宝详情页文案.docx', 'docx', '淘宝', 6, 4120, '2026-09-16', { simulated: true }),
      file('sy-f4', '公众号推文精选.pdf', 'pdf', '微信', 5, 7980, '2026-09-02', { simulated: true }),
      file('sy-f5', '朋友圈日常文案.txt', 'txt', '微信', 3, 640, '2026-09-20'),
      file('sy-f6', '直播间口播_扫描件.pdf', 'pdf', '抖音', 0, 0, '2026-10-10', {
        status: 'failed',
        included: false,
        simulated: true,
        error: '扫描件中未识别到文字，请上传可复制文本的 PDF 或 TXT',
      }),
    ],
    versions: [
      { id: 'sy-v3', label: 'v3', createdAt: '2026-09-30', author: '林知夏', source: 'ai', pieces: tone.learned, note: '加入夏季笔记与口播稿，强化画面感与具体卖点表达', style: syV3 },
      { id: 'sy-v2', label: 'v2', createdAt: '2026-07-03', author: '林知夏', source: 'manual', pieces: 21, note: '补充广告法禁用表达，调低促销感', style: syV2 },
      { id: 'sy-v1', label: 'v1', createdAt: '2026-05-12', author: '林知夏', source: 'ai', pieces: 12, note: '首次 AI 分析，建立基础语气', style: syV1 },
    ],
    currentId: 'sy-v3',
    draft: null,
  },
  {
    id: 'jieling',
    name: '山野茶事 · 节令礼盒',
    kind: '子品牌',
    color: brandColors05F[1],
    positioning: '节令送礼的体面之选：中秋、春节限定礼盒',
    audience: '30–45 岁送礼人群与企业采购，看重包装质感与寓意',
    intro: '',
    role: 'owner',
    owner: '林知夏',
    createdAt: '2026-10-15',
    updatedAt: '2026-10-15',
    files: [file('jl-f1', '中秋礼盒详情页.docx', 'docx', '淘宝', 2, 1860, '2026-10-15', { simulated: true })],
    versions: [],
    currentId: null,
    draft: null,
  },
  {
    id: 'xipan',
    name: '溪畔茶器',
    kind: '合作品牌',
    color: brandColors05F[2],
    positioning: '手作茶器与随行杯，为日常饮茶添一点仪式感',
    audience: '喜欢露营与通勤饮茶的年轻人，重视设计与材质',
    intro: '溪畔茶器是山野茶事的联名合作方，提供冷泡随行杯等周边。品牌规则由溪畔市场部维护，共享给合作店铺用于创作。',
    role: 'viewer',
    owner: '周以宁 · 溪畔市场部',
    createdAt: '2026-06-20',
    updatedAt: '2026-10-09',
    files: [
      file('xp-f1', '溪畔品牌手册_文案篇.pdf', 'pdf', '通用', 9, 5200, '2026-06-20', { simulated: true }),
      file('xp-f2', '随行杯上新文案.txt', 'txt', '小红书', 6, 2280, '2026-10-09'),
    ],
    versions: [
      { id: 'xp-v2', label: 'v2', createdAt: '2026-10-09', author: '周以宁', source: 'ai', pieces: 15, note: '加入随行杯上新文案，补充产品全称规则', style: xpV2 },
      { id: 'xp-v1', label: 'v1', createdAt: '2026-06-22', author: '周以宁', source: 'ai', pieces: 9, note: '根据品牌手册建立', style: xpV1 },
    ],
    currentId: 'xp-v2',
    draft: null,
  },
]

/* ---------------- derived ---------------- */

export const md05 = (d: string) => `${Number(d.slice(5, 7))}/${Number(d.slice(8, 10))}`
export const nowHM = () => new Date().toTimeString().slice(0, 5)
export const currentOf = (bd: Brand05F) => bd.versions.find((v) => v.id === bd.currentId) ?? null
export const readyFiles = (bd: Brand05F) => bd.files.filter((f) => f.status === 'ready')
export const includedFiles = (bd: Brand05F) => readyFiles(bd).filter((f) => f.included)
export const includedPieces = (bd: Brand05F) => includedFiles(bd).reduce((a, f) => a + f.pieces, 0)
export const includedChars = (bd: Brand05F) => includedFiles(bd).reduce((a, f) => a + f.chars, 0)
export const nextLabel = (bd: Brand05F) => `v${bd.versions.reduce((m, v) => Math.max(m, Number(v.label.slice(1)) || 0), 0) + 1}`
export const cloneStyle = (s: Style05F): Style05F => ({ ...s, traits: { ...s.traits }, rules: s.rules.map((x) => ({ ...x })), words: [...s.words], bans: s.bans.map((x) => ({ ...x })) })
export const emptyStyle = (): Style05F => ({ traits: { warm: 60, restrained: 60, visual: 60, pro: 60, friendly: 60 }, rules: [], words: [], bans: [], sample: '' })
export const topTraits = (s: Style05F, n = 3) =>
  [...traitKeys]
    .sort((x, y) => s.traits[y] - s.traits[x])
    .slice(0, n)
    .map((k) => ({ label: traitMeta[k].label, value: s.traits[k] }))

/** Change lines between two style snapshots, used for version cards and the publish dialog. */
export function diffStyle05F(prev: Style05F | null, next: Style05F) {
  if (!prev) return { lines: [`建立 ${next.rules.length} 条规则 · ${next.words.length} 个常用词 · ${next.bans.length} 条禁用表达`], count: 1 }
  const lines: string[] = []
  const pr = new Map(prev.rules.map((x) => [x.id, x]))
  const nr = new Map(next.rules.map((x) => [x.id, x]))
  const addR = next.rules.filter((x) => !pr.has(x.id)).length
  const delR = prev.rules.filter((x) => !nr.has(x.id)).length
  const editR = next.rules.filter((x) => pr.has(x.id) && (pr.get(x.id)!.text !== x.text || pr.get(x.id)!.on !== x.on)).length
  if (addR || delR || editR) lines.push(['规则', addR && `+${addR}`, delR && `−${delR}`, editR && `改 ${editR}`].filter(Boolean).join(' '))
  const addW = next.words.filter((w) => !prev.words.includes(w))
  const delW = prev.words.filter((w) => !next.words.includes(w))
  if (addW.length || delW.length) lines.push(['常用词', addW.length && `+${addW.join('、')}`, delW.length && `−${delW.join('、')}`].filter(Boolean).join(' '))
  const pb = prev.bans.map((x) => x.phrase)
  const nb = next.bans.map((x) => x.phrase)
  const addB = nb.filter((x) => !pb.includes(x))
  const delB = pb.filter((x) => !nb.includes(x))
  const editB = next.bans.filter((x) => {
    const o = prev.bans.find((y) => y.phrase === x.phrase)
    return o && (o.instead !== x.instead || o.reason !== x.reason)
  }).length
  if (addB.length || delB.length || editB) lines.push(['禁用', addB.length && `+${addB.join('、')}`, delB.length && `−${delB.join('、')}`, editB && `改 ${editB}`].filter(Boolean).join(' '))
  traitKeys.forEach((k) => prev.traits[k] !== next.traits[k] && lines.push(`${traitMeta[k].label} ${prev.traits[k]}→${next.traits[k]}`))
  if (prev.sample !== next.sample && next.sample) lines.push('风格示例已更新')
  return { lines, count: lines.length }
}

/* ---------------- simulated tone analysis ---------------- */

export const analysisSteps05F = ['读取参与分析的参考文案', '统计句长、称呼与高频表达', '识别语气维度与禁用风险', '对照当前版本生成规则草案']

const rulePool = [
  '开头用一个具体时刻或场景引入，如「下午三点」',
  '每段不超过 3 句，段与段之间留空行',
  '同一卖点全文只强调一次，避免重复堆叠',
  '数字使用阿拉伯数字，单位紧随其后',
]
const wordPool = ['慢慢喝', '轻轻', '一杯刚好', '回味', '日常']
const banPool = [b('pool-b1', '全网最低', '限时价', '广告法'), b('pool-b2', '包治失眠', '睡前也能喝', '功效宣称'), b('pool-b3', '史上最强', '更耐喝', '广告法')]

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}
const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v)))

/** Repeated 2–6 character fragments in text the user actually supplied (txt / md / paste). */
function frequentPhrases(texts: string[]) {
  const counts = new Map<string, number>()
  texts
    .join('\n')
    .split(/[\s，。、！？；：,.!?;:「」“”"'（）()\n]+/)
    .filter((x) => x.length >= 2 && x.length <= 6 && !/\d/.test(x))
    .forEach((x) => counts.set(x, (counts.get(x) ?? 0) + 1))
  return [...counts.entries()]
    .filter(([, n]) => n >= 2)
    .sort((x, y) => y[1] - x[1])
    .map(([w]) => w)
}

/** Deterministic stand-in for the AI call: same files → same draft. */
export function analyzeBrand05F(bd: Brand05F): Draft05F {
  const cur = currentOf(bd)
  const pieces = includedPieces(bd)
  const seed = hash(`${bd.id}|${includedFiles(bd).map((f) => f.id).join(',')}|${pieces}`)
  const base = cur ? cloneStyle(cur.style) : starterStyle(bd, seed)
  const traits = { ...base.traits }
  traitKeys.forEach((k, i) => (traits[k] = clamp(traits[k] + (((seed >>> (i * 4)) % 7) - 3))))
  const fresh = <T,>(pool: T[], has: (x: T) => boolean, n: number) => {
    const left = pool.filter((x) => !has(x))
    const off = seed % Math.max(1, left.length)
    return [...left.slice(off), ...left.slice(0, off)].slice(0, n)
  }
  const userWords = frequentPhrases(includedFiles(bd).flatMap((f) => (f.text ? [f.text] : []))).filter((w) => !base.words.includes(w) && !base.bans.some((x) => x.phrase === w))
  const aiWords = [...userWords.slice(0, 2), ...fresh(wordPool, (w) => base.words.includes(w) || userWords.includes(w), cur ? 2 : 3)].slice(0, 3)
  const aiRules = fresh(rulePool, (t) => base.rules.some((x) => x.text === t), cur ? 1 : 0).map((text) => r(nid('r'), text))
  const aiBans = fresh(banPool, (x) => base.bans.some((y) => y.phrase === x.phrase), 1).map((x) => ({ ...x, id: nid('b') }))
  return {
    baseId: cur?.id ?? null,
    origin: 'ai',
    pieces,
    createdAt: `${BRAND_TODAY} ${nowHM()}`,
    style: { traits, rules: [...base.rules, ...aiRules], words: [...base.words, ...aiWords], bans: [...base.bans, ...aiBans], sample: base.sample },
    aiWords,
    aiBans: aiBans.map((x) => x.phrase),
  }
}

/** First analysis of a brand without versions: rules are seeded from its profile. */
function starterStyle(bd: Brand05F, seed: number): Style05F {
  const traits = Object.fromEntries(traitKeys.map((k, i) => [k, 58 + ((seed >>> (i * 3)) % 28)])) as Traits05F
  const words = bd.positioning
    .split(/[，、：:；;。\s]+/)
    .filter((x) => x.length >= 2 && x.length <= 6)
    .slice(0, 3)
  const head = bd.positioning.split(/[：:，,]/)[0]
  return {
    traits,
    rules: [
      r(nid('r'), '句子简洁，单句不超过 30 字'),
      r(nid('r'), `先写目标客户的使用场景，再讲${bd.kind === '子品牌' ? '礼盒' : '产品'}卖点`),
      r(nid('r'), '避免夸张促销话术，用具体细节代替形容词'),
      r(nid('r'), '结尾给出一个明确而轻量的行动建议'),
    ],
    words,
    bans: [b(nid('b'), '最好', '更适合', '广告法'), b(nid('b'), '第一', '（删除）', '广告法'), b(nid('b'), '国家级', '（删除）', '广告法')],
    sample: `${head}。${bd.name}，把心意放在细节里。`,
  }
}

/* ---------------- reference uploads ---------------- */

export const acceptedExt05F = ['txt', 'md', 'docx', 'pdf']
export const MAX_FILE_MB = 5

export function guessPlatform05F(name: string) {
  if (/小红书|xhs|笔记/i.test(name)) return '小红书'
  if (/抖音|口播|直播|douyin/i.test(name)) return '抖音'
  if (/淘宝|详情|天猫/i.test(name)) return '淘宝'
  if (/公众号|微信|朋友圈/i.test(name)) return '微信'
  return '通用'
}

/** Pieces are separated by blank lines; characters exclude whitespace. */
export function splitPieces05F(text: string) {
  const pieces = text
    .replace(/^\uFEFF/, '')
    .split(/\n\s*\n/)
    .map((x) => x.trim())
    .filter((x) => x.replace(/\s/g, '').length >= 8)
  return { pieces: pieces.length, chars: text.replace(/\s/g, '').length }
}

export const sampleRefFile05F = {
  name: '双11预热_小红书笔记.txt',
  text: [
    '下午三点，工位上的冰块轻轻碰了一下杯壁。冷泡三分钟，桂花香慢慢浮上来，不必赶时间。',
    '通勤路上也能慢慢喝。一袋冷泡，一瓶清水，桂花香就够了，刚刚好。',
    '今年双11，把山野的桂花装进礼盒。慢慢喝，也慢慢送给在意的人。',
    '不加糖也有回味。安溪乌龙做茶底，鲜桂花窨制，冷泡三分钟，慢慢喝出一口回甘。',
  ].join('\n\n'),
}

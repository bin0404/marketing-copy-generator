// Shared sample content. Every candidate (05–08) renders exactly this data so the
// comparison is about visual language, not copy or numbers. Analytics totals, KPIs and
// insight copy are all derived from the daily arrays below to keep every chart consistent.

export const user = {
  name: '林知夏',
  initial: '林',
  role: '品牌主理人',
  plan: '专业版',
  planUntil: '2027.03.18 到期',
  credits: { left: 1714, total: 3000 },
}

export const navItems = [
  { id: 'create', label: '创作工作台', short: '创作', icon: 'pen' },
  { id: 'analytics', label: '营销分析', short: '分析', icon: 'lineChart' },
  { id: 'brand', label: '品牌中心', short: '品牌', icon: 'palette' },
  { id: 'library', label: '作品库', short: '作品', icon: 'folder' },
  { id: 'account', label: '我的账户', short: '账户', icon: 'user' },
] as const

export type NavId = (typeof navItems)[number]['id']

export const brand = { name: '山野茶事', shop: '山野茶事旗舰店' }

export const project = {
  campaign: '双11预售',
  piece: '小红书种草笔记',
  savedAt: '16:02',
  version: 'v3',
  drafts: 6,
  favorites: 18,
}

export const product = {
  name: '桂花乌龙冷泡茶礼盒',
  short: '桂花乌龙冷泡茶',
  spec: '12 袋装',
  points: ['安溪乌龙茶底', '鲜桂花窨制', '三分钟冷泡', '零糖零卡'],
  audience: '25–35 岁城市白领',
  channels: ['小红书', '抖音', '淘宝', '微信'],
  image: '礼盒主图.png',
  imageSize: '2.4 MB',
}

export const request = {
  text: '双11预售要发一篇小红书笔记：突出冷泡方便和桂花香气，语气温和克制、有画面感，结尾引导大家收藏。',
  limit: 500,
  length: '300–400 字',
}

export const tone = {
  tags: ['温和', '克制', '画面感'],
  learned: 36,
  version: 'v3',
  traits: [
    { label: '温和', value: 88 },
    { label: '克制', value: 76 },
    { label: '画面感', value: 92 },
  ],
}

export const platforms = [
  { id: 'xhs', name: '小红书', on: true, spec: '种草笔记 · 300–400 字' },
  { id: 'dy', name: '抖音', on: true, spec: '口播脚本 · 30 秒' },
  { id: 'tb', name: '淘宝', on: true, spec: '详情卖点 · 5 条' },
  { id: 'wx', name: '微信', on: true, spec: '朋友圈 · 80 字' },
  { id: 'wb', name: '微博', on: false, spec: '短博文 · 140 字' },
]

export const batch = { platforms: 4, versions: 2, total: 8 }

export type Segment = { t: string; mark?: 'select' | 'hl' }

export const copy = {
  platform: '小红书',
  version: 'A',
  title: '把桂花秋天，三分钟泡进一瓶水里',
  paragraphs: [
    [
      {
        t: '最近总有同事问我，工位上那瓶琥珀色的茶是什么。是山野茶事的桂花乌龙冷泡茶：安溪乌龙做茶底，配上新鲜桂花。',
      },
    ],
    [
      { t: '一袋茶包丢进矿泉水瓶，轻轻摇一摇，' },
      { t: '三分钟就能喝', mark: 'hl' },
      { t: '。' },
      { t: '桂花香先飘出来，乌龙的回甘慢慢跟上', mark: 'select' },
      { t: '，清爽不涩。' },
    ],
    [{ t: '零糖零卡', mark: 'hl' }, { t: '，刚好替掉下午那杯奶茶。放进冰箱冰一会儿，口感会更好。' }],
    [
      { t: '双11预售' },
      { t: '六瓶到手价 59 元', mark: 'hl' },
      { t: '，每瓶不到 10 元。先收藏这篇，10 月 31 日 20:00 记得回来加购。' },
    ],
  ] as Segment[][],
  tags: ['#冷泡茶', '#桂花乌龙', '#办公室好物', '#零糖饮品', '#双11预售'],
  notes: [
    { title: '可作封面标题', text: '「桂花香先飘出来」画面感最强，建议同步为封面文案。' },
    { title: '价格锚点清晰', text: '「每瓶不到 10 元」已覆盖，可在抖音版前置到开头 3 秒。' },
  ],
}

export const copyLength = copy.paragraphs
  .map((p) => p.map((s) => s.t).join(''))
  .join('')
  .replace(/\s/g, '').length

export const versionTabs = [
  { id: 'xhs-a', label: '小红书 A' },
  { id: 'xhs-b', label: '小红书 B' },
  { id: 'dy', label: '抖音' },
  { id: 'tb', label: '淘宝' },
  { id: 'wx', label: '微信' },
]

export const brandScore = {
  total: 92,
  items: [
    { label: '语气贴合', value: 94, display: '94' },
    { label: '卖点覆盖', value: 100, display: '4/4' },
    { label: '用词规范', value: 90, display: '90' },
    { label: '平台规范', value: 86, display: '86' },
  ],
}

export const editActions = [
  { id: 'expand', label: '扩写', icon: 'expand' },
  { id: 'shorten', label: '精简', icon: 'shorten' },
  { id: 'tone', label: '改写语气', icon: 'tone' },
  { id: 'polish', label: '润色', icon: 'wand' },
  { id: 'continue', label: '续写', icon: 'pen' },
] as const

export type ArtScene = 'box' | 'desk' | 'ice' | 'flower'

export const imageGen = {
  sizes: [
    { id: '1:1', label: '1:1', px: '1080×1080' },
    { id: '3:4', label: '3:4', px: '1080×1440' },
    { id: '9:16', label: '9:16', px: '1080×1920' },
    { id: '16:9', label: '16:9', px: '1920×1080' },
    { id: 'custom', label: '自定义', px: '' },
  ],
  selected: '3:4',
  custom: { w: 1080, h: 1440 },
  style: '自然光 · 浅景深 · 秋日暖调',
  results: [
    { scene: 'desk' as ArtScene, label: '工位午后' },
    { scene: 'ice' as ArtScene, label: '冰镇特写' },
    { scene: 'flower' as ArtScene, label: '桂花静物' },
  ],
}

// ---------------------------------------------------------------------------
// Marketing analytics — October 2026. Oct 1 is a Thursday; today is Oct 22.
// ---------------------------------------------------------------------------

export const month = { year: 2026, month: 10, label: '2026 年 10 月', days: 31, firstWeekday: 4, today: 22 }
export const todayNote = '今日数据截至 16:00'

/** Oct 1–22. National Day lift, post-holiday dip, note-driven peak on 13–14, pre-sale on 20–21. */
export const dailySales = [
  3200, 3400, 3650, 3800, 3950, 4100, 4250, 3900, 3750, 3800, 3700, 4100, 6900, 7600, 5600, 4900, 4700, 4800,
  5000, 8800, 9600, 6200,
]
export const dailyOrders = [
  82, 86, 92, 95, 98, 101, 104, 97, 94, 95, 93, 103, 176, 192, 141, 124, 119, 121, 125, 186, 201, 133,
]
export const dailyVisitors = [
  2050, 2150, 2300, 2380, 2450, 2530, 2600, 2370, 2290, 2320, 2270, 2510, 4890, 5330, 3710, 3100, 2980, 3030,
  3050, 3100, 3350, 2560,
]

/** Same period last month (Sep 1–22). */
export const lastSales = [
  4100, 4300, 4200, 4000, 4400, 4600, 4500, 4100, 4000, 4200, 4300, 4100, 4500, 4700, 4200, 4000, 4100, 4300,
  4400, 4600, 4300, 4100,
]
export const lastPeriod = { orders: 2391, visitors: 60500 }

/** Model forecast for Oct 23–31 (Oct 31 20:00 is the first Double 11 sales wave). */
export const forecastSales = [5600, 5900, 6400, 6000, 5800, 6100, 6600, 7400, 13800]
export const monthTarget = 180000

const sum = (a: number[]) => a.reduce((s, v) => s + v, 0)
const sales = sum(dailySales)
const orders = sum(dailyOrders)
const visitors = sum(dailyVisitors)
const lastSalesTotal = sum(lastSales)

export const totals = {
  sales,
  orders,
  visitors,
  aov: sales / orders,
  cvr: orders / visitors,
  lastSales: lastSalesTotal,
  salesGrowth: sales / lastSalesTotal - 1,
  ordersGrowth: orders / lastPeriod.orders - 1,
  aovGrowth: sales / orders / (lastSalesTotal / lastPeriod.orders) - 1,
  cvrDelta: (orders / visitors - lastPeriod.orders / lastPeriod.visitors) * 100,
  forecast: sales + sum(forecastSales),
}

export const fmtInt = (v: number) => Math.round(v).toLocaleString('en-US')
export const fmtSigned = (v: number, digits = 1) => `${v >= 0 ? '+' : '−'}${Math.abs(v * 100).toFixed(digits)}%`
export const fmtWan = (v: number) => `${(v / 10000).toFixed(2)}万`
export const fmtK = (v: number) => `${(v / 1000).toFixed(1)}k`

export const forecast = {
  value: totals.forecast,
  target: monthTarget,
  pct: totals.forecast / monthTarget,
}

export const kpis = [
  {
    id: 'sales',
    label: '本月销售额',
    en: 'REVENUE',
    unit: '¥',
    value: fmtInt(totals.sales),
    delta: fmtSigned(totals.salesGrowth),
    up: totals.salesGrowth >= 0,
  },
  {
    id: 'orders',
    label: '订单数',
    en: 'ORDERS',
    unit: '',
    value: fmtInt(totals.orders),
    delta: fmtSigned(totals.ordersGrowth),
    up: totals.ordersGrowth >= 0,
  },
  {
    id: 'aov',
    label: '客单价',
    en: 'AOV',
    unit: '¥',
    value: totals.aov.toFixed(2),
    delta: fmtSigned(totals.aovGrowth),
    up: totals.aovGrowth >= 0,
  },
  {
    id: 'cvr',
    label: '转化率',
    en: 'CVR',
    unit: '%',
    value: (totals.cvr * 100).toFixed(2),
    delta: `${totals.cvrDelta >= 0 ? '+' : '−'}${Math.abs(totals.cvrDelta).toFixed(2)}pt`,
    up: totals.cvrDelta >= 0,
  },
]

export const kpiCompare = '较上月同期（9/1–22）'

const shareNow = [0.38, 0.27, 0.21, 0.14]
const shareLast = [0.42, 0.28, 0.15, 0.15]

export const platformSales = ['淘宝', '抖音', '小红书', '微信'].map((name, i) => {
  const now = totals.sales * shareNow[i]
  const last = totals.lastSales * shareLast[i]
  return { name, now, last, share: shareNow[i], lastShare: shareLast[i], growth: now / last - 1 }
})

const day = (d: number) => dailySales[d - 1]
const visit = (d: number) => dailyVisitors[d - 1]
const noteAvg = (day(13) + day(14)) / 2
const baseAvg = (day(8) + day(9) + day(10) + day(11)) / 4
const noteVisitors = visit(13) + visit(14)
const baseVisitors = (visit(8) + visit(9) + visit(10) + visit(11)) / 4
const presale = day(20) + day(21)
const presaleOrders = dailyOrders[19] + dailyOrders[20]
const xhs = platformSales[2]

/** 10/13–14 vs the four days before the 10/12 note (10/8–11). */
export const noteLift = {
  sales: noteAvg / baseAvg,
  visitors: noteVisitors / 2 / baseVisitors,
  noteVisitors,
  noteAvg,
}

export const analysis = {
  summary: `本月销售额 ¥${fmtInt(totals.sales)}，较上月同期 ${fmtSigned(totals.salesGrowth)}。增长主要来自 10/12 的小红书笔记和 10/20 开启的双11预售。`,
  insights: [
    {
      title: '小红书笔记带动搜索与成交',
      metric: `×${noteLift.sales.toFixed(1)}`,
      body: `10/12 晚发布「办公室冷泡茶」笔记后，10/13–14 搜索进店访客 ${fmtInt(noteVisitors)}，日均为发布前 4 天（10/8–11）的 ${noteLift.visitors.toFixed(1)} 倍；日均销售额 ¥${fmtInt(noteAvg)}，为发布前的 ${noteLift.sales.toFixed(1)} 倍。`,
    },
    {
      title: '双11预售开局良好',
      metric: `${((presale / totals.sales) * 100).toFixed(1)}%`,
      body: `预售首两日（10/20–21）销售额 ¥${fmtInt(presale)}，占本月 ${((presale / totals.sales) * 100).toFixed(1)}%；订单 ${presaleOrders} 笔，客单价 ¥${(presale / presaleOrders).toFixed(1)}，高于本月均值 ¥${totals.aov.toFixed(1)}。`,
    },
    {
      title: '小红书渠道占比提升',
      metric: fmtSigned(xhs.growth, 0),
      body: `小红书销售占比由 ${Math.round(xhs.lastShare * 100)}% 升至 ${Math.round(xhs.share * 100)}%，销售额环比 ${fmtSigned(xhs.growth)}；淘宝仍是第一渠道，占 ${Math.round(platformSales[0].share * 100)}%。`,
    },
  ],
  recommendation: '双11预售期间，继续运营「办公室冷泡茶」场景',
  actions: [
    '10/24 补发 2 篇工位下午茶笔记，延续 10/12 的搜索热度',
    '抖音口播突出「三分钟冷泡、冰镇更好喝」，主推六瓶装',
    '10/31 18:00 提醒已收藏用户：20:00 开售，记得加购',
  ],
  updatedAt: '16:05',
  basis: '基于 22 天 · 4 个渠道数据',
}

export type EventKind = 'holiday' | 'content' | 'campaign' | 'today' | 'plan'

export const salesEvents: { day: number; end?: number; label: string; kind: EventKind }[] = [
  { day: 1, end: 7, label: '国庆假期', kind: 'holiday' },
  { day: 12, label: '小红书笔记发布', kind: 'content' },
  { day: 20, label: '双11预售开启', kind: 'campaign' },
  { day: 22, label: '今天', kind: 'today' },
  { day: 24, label: '补发场景笔记', kind: 'plan' },
  { day: 31, label: '20:00 开售提醒', kind: 'plan' },
]

export function salesLevel(v: number) {
  if (v >= 8000) return 4
  if (v >= 6000) return 3
  if (v >= 4500) return 2
  if (v >= 3800) return 1
  return 0
}

export const levelLegend = ['< 3.8k', '3.8–4.5k', '4.5–6k', '6–8k', '≥ 8k']

export type CalendarCell = {
  key: string
  day: number
  inMonth: boolean
  sales?: number
  forecast?: number
  level?: number
  future: boolean
  today: boolean
  holiday: boolean
  event?: { label: string; kind: EventKind }
}

/** Monday-first month grid for October 2026 (5 weeks). */
export function calendarWeeks(): CalendarCell[][] {
  const cells: CalendarCell[] = []
  for (let i = month.firstWeekday - 1; i > 0; i--) {
    cells.push({ key: `p${i}`, day: 31 - i, inMonth: false, future: false, today: false, holiday: false })
  }
  for (let d = 1; d <= month.days; d++) {
    const s = dailySales[d - 1]
    const ev = salesEvents.find((e) => e.day === d && e.kind !== 'holiday')
    cells.push({
      key: `d${d}`,
      day: d,
      inMonth: true,
      sales: s,
      forecast: s === undefined ? forecastSales[d - dailySales.length - 1] : undefined,
      level: s !== undefined ? salesLevel(s) : undefined,
      future: d > month.today,
      today: d === month.today,
      holiday: d <= 7,
      event: ev ? { label: ev.label, kind: ev.kind } : undefined,
    })
  }
  let n = 1
  while (cells.length % 7 !== 0) {
    cells.push({ key: `n${n}`, day: n++, inMonth: false, future: true, today: false, holiday: false })
  }
  const weeks: CalendarCell[][] = []
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7))
  return weeks
}

export const weekdays = ['一', '二', '三', '四', '五', '六', '日']

export const dataSources = [
  { name: '淘宝', status: '自动同步', time: '16:00' },
  { name: '抖音', status: '自动同步', time: '16:00' },
  { name: '小红书', status: '手动录入', time: '15:40' },
  { name: '微信', status: 'CSV 导入', time: '昨天' },
]

export const entryDraft = { date: '10 月 22 日', platform: '小红书', sales: '1,380', orders: '31' }

/** Series helpers for charts: 31 slots, actual values for 1–22 and forecast for 23–31. */
export const chartMax = 14000
export const forecastSeries = [dailySales[dailySales.length - 1], ...forecastSales]

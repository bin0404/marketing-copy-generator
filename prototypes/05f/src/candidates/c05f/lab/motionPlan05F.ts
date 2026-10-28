/**
 * 05F motion system — the first-round inventory. This is the hand-off table for review and,
 * once approved, for Codex: every row names its trigger, timing and easing, and whether this
 * round previews it (D1–D4) or it waits for round two.
 */

export type Layer05F = '环境' | '生灵' | '交互' | '生成' | '数据' | '转场'

export type MotionPoint05F = {
  code: string
  name: string
  layer: Layer05F
  where: string
  trigger: string
  timing: string
  ease: string
  /** Which demo shows it this round, or null for round two. */
  demo: 'D1' | 'D2' | 'D3' | 'D4' | null
  pref?: '动态背景' | '动物装饰' | '植物装饰'
}

export const EASE05F = {
  tide: 'cubic-bezier(.22,.61,.36,1)',
  buoy: 'cubic-bezier(.34,1.56,.64,1)',
  surge: 'cubic-bezier(.6,0,.4,1)',
  ink: 'cubic-bezier(.45,.05,.55,.95)',
} as const

/** Four motifs: the brand is a tide (潮), a pen (笔) and a star (星); 生灵 keep the world alive. */
export const MOTIFS05F = [
  {
    id: 'tide',
    glyph: '潮',
    name: '潮 · 环境',
    line: '页面像一片会呼吸的海：光晕起伏、星砂巡游、潮水换页。只在留白处流动，永远在内容之下。',
    used: 'M01–M03 · M18 · M19',
  },
  {
    id: 'ink',
    glyph: '笔',
    name: '笔 · 创作',
    line: '生成不是转圈，而是落笔：墨迹逐行写满骨架，文字随潮水浮出纸面。',
    used: 'M08 · M13 · M14',
  },
  {
    id: 'star',
    glyph: '星',
    name: '星 · 回馈',
    line: '标志里的四角星是信使：沿笔迹轨道投递版本、为收藏点亮、为完成盖上封缄。',
    used: 'M09 · M10 · M15 · M17',
  },
  {
    id: 'life',
    glyph: '灵',
    name: '生灵 · 陪伴',
    line: '海鸥、跃鱼、纸船与海草，只在 P05 与空状态出现，可在偏好里分别关闭。',
    used: 'M04–M07',
  },
] as const

/** Rhythm: five beats named after water, each with one easing. */
export const RHYTHM05F = [
  { id: 'ripple', name: '涟', ms: '120–200ms', use: '按压、悬停、开关', ease: EASE05F.tide, demoMs: 1200 },
  { id: 'wave', name: '浪', ms: '320–620ms', use: '状态反馈、收藏、回弹', ease: EASE05F.buoy, demoMs: 1400 },
  { id: 'surge', name: '潮', ms: '700–1000ms', use: '揭示、转场、数字', ease: EASE05F.surge, demoMs: 1800 },
  { id: 'ink', name: '墨', ms: '520ms / 行', use: '书写、画线', ease: EASE05F.ink, demoMs: 1800 },
  { id: 'breath', name: '息', ms: '5–80s', use: '环境呼吸、生灵', ease: 'ease-in-out', demoMs: 5200 },
] as const

export const POINTS05F: MotionPoint05F[] = [
  { code: 'M01', name: '潮汐呼吸', layer: '环境', where: 'P01 轨道画布光晕与虚线环', trigger: '常驻', timing: '8s 往返 · 14s 一周', ease: 'ease-in-out / linear', demo: 'D1', pref: '动态背景' },
  { code: 'M02', name: '星砂巡游', layer: '环境', where: 'P01 轨道外环 · 水光斑', trigger: '常驻', timing: '48–80s 一周', ease: 'linear', demo: 'D1', pref: '动态背景' },
  { code: 'M03', name: '潮汐时钟', layer: '环境', where: 'P05 身份卡页眉 · 空状态', trigger: '按本地时间 / 切换', timing: '1.6s 换景', ease: EASE05F.ink, demo: 'D4', pref: '动态背景' },
  { code: 'M04', name: '纸船漂流', layer: '生灵', where: 'P05 页眉 · P04 空状态', trigger: '常驻', timing: '4.6s 摇摆 · 40s 漂移', ease: 'ease-in-out', demo: 'D4', pref: '动态背景' },
  { code: 'M05', name: '海鸥信使', layer: '生灵', where: 'P05 页眉', trigger: '常驻 · 夜间隐去', timing: '26s 横穿 · 0.5s 振翅', ease: 'linear', demo: 'D4', pref: '动物装饰' },
  { code: 'M06', name: '跃鱼涟漪', layer: '生灵', where: 'P05 页眉 · 空状态', trigger: '每 9s · 点击海面', timing: '1.3s 抛物线', ease: 'ease-out → ease-in', demo: 'D4', pref: '动物装饰' },
  { code: 'M07', name: '海草与夜光', layer: '生灵', where: 'P05 页眉前景', trigger: '常驻 · 夜间发光', timing: '5–7s', ease: 'ease-in-out', demo: 'D4', pref: '植物装饰' },
  { code: 'M08', name: '墨晕起笔', layer: '交互', where: 'P01「起笔·生成」', trigger: '按下', timing: '600ms · 星跳 720ms', ease: EASE05F.tide, demo: 'D1' },
  { code: 'M09', name: '收藏星爆', layer: '交互', where: 'P01 页头 · P04 作品卡', trigger: '收藏', timing: '520ms + 620ms 星屑', ease: EASE05F.buoy, demo: 'D3' },
  { code: 'M10', name: '封缄入库', layer: '交互', where: 'P01 保存 → 侧栏「作品」', trigger: '保存成功', timing: '760ms 飞行 + 420ms 落点', ease: '双轴缓动', demo: 'D3' },
  { code: 'M11', name: '潮水开关', layer: '交互', where: 'P05 偏好 · 全站开关', trigger: '切换', timing: '420ms', ease: EASE05F.tide, demo: 'D3' },
  { code: 'M12', name: '退潮回弹', layer: '交互', where: 'P05 表单 · 全站校验', trigger: '校验失败', timing: '420ms 阻尼', ease: 'cubic-bezier(.36,.07,.19,.97)', demo: 'D3' },
  { code: 'M13', name: '笔迹书写', layer: '生成', where: 'P01 母稿 + 平台卡骨架', trigger: '生成中', timing: '520ms / 行 · 错峰 170ms', ease: EASE05F.ink, demo: 'D1' },
  { code: 'M14', name: '潮涌浮字', layer: '生成', where: 'P01 母稿 + 平台卡', trigger: '结果揭示', timing: '950ms · 错峰 110ms', ease: EASE05F.tide, demo: 'D1' },
  { code: 'M15', name: '星轨投递', layer: '生成', where: 'P01 轨道 → 四个平台卡', trigger: '揭示之后', timing: '2.4s 一周 + 600ms 封缄', ease: 'linear / ' + EASE05F.buoy, demo: 'D1' },
  { code: 'M16', name: '数字涨潮', layer: '数据', where: 'P02 指标卡 · 趋势线', trigger: '筛选变化', timing: '700ms · 逐位 40ms', ease: EASE05F.tide, demo: 'D3' },
  { code: 'M17', name: '雷达绽放', layer: '数据', where: 'P03 语气雷达', trigger: '切换版本', timing: '620ms', ease: EASE05F.buoy, demo: 'D3' },
  { code: 'M18', name: '潮汐转场', layer: '转场', where: 'P01–P05 内容区', trigger: '侧栏切页', timing: '760ms · 380ms 换页', ease: EASE05F.surge, demo: 'D2' },
  { code: 'M19', name: '导航潮标', layer: '转场', where: '侧栏选中态 · 面包屑', trigger: '切页（立即）', timing: '460ms', ease: 'cubic-bezier(.34,1.4,.64,1)', demo: 'D2' },
  { code: 'M20', name: '会员日出', layer: '环境', where: 'P05 升级成功', trigger: '升级完成', timing: '约 1.8s', ease: EASE05F.surge, demo: null },
]

export const DEMOS05F = [
  { id: 'D1', title: '一封信的涨潮', sub: '生成叙事', codes: ['M01', 'M02', 'M08', 'M13', 'M14', 'M15'] },
  { id: 'D2', title: '潮汐换页', sub: '跨页转场', codes: ['M18', 'M19'] },
  { id: 'D3', title: '六个回声', sub: '交互与数据反馈', codes: ['M09', 'M10', 'M11', 'M12', 'M16', 'M17'] },
  { id: 'D4', title: '潮汐时钟', sub: '环境与生灵', codes: ['M03', 'M04', 'M05', 'M06', 'M07'] },
] as const

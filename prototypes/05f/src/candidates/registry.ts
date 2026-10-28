export type CandidateId = '05' | '06' | '07' | '08'

/** Shared props every candidate logo accepts. */
export type LogoProps = {
  variant?: 'mark' | 'lockup'
  /** Mark height in px; the wordmark scales with it. */
  size?: number
  /** Mark sits on its own brand tile (app icon / favicon). */
  tile?: boolean
  /** Rendered on a dark ground (affects bare mark and wordmark colors). */
  onDark?: boolean
  animated?: boolean
}

export type Candidate = {
  id: CandidateId
  name: string
  en: string
  tagline: string
  concept: string
  keywords: string[]
  layout: string
  palette: { name: string; hex: string; role: string }[]
  fonts: { name: string; role: string; css: string }[]
  logo: string
  motion: { principle: string; tokens: { label: string; value: string }[] }
  keyframes: { t: string; title: string; body: string }[]
  rationale: { title: string; body: string }[]
  fit: string
  tradeoff: string
  /** Presentation-page theme (the page around the artboards). */
  page: { bg: string; panel: string; ink: string; sub: string; line: string; accent: string; dark: boolean; display: string }
  frame: 'light' | 'dark'
}

export const candidates: Candidate[] = [
  {
    id: '05',
    name: '潮汐字场',
    en: 'Tidal Type',
    tagline: '让文字像潮水一样涨落，写作只剩下专注',
    concept:
      '把写作看作一次涨潮：需求涌入，文字逐行浮上水面，AI 退去杂质。深海青的编辑器三栏让注意力像水面一样平静，正文是页面上唯一的浪。',
    keywords: ['编辑器三栏', '深海青', '宋体正文', '潮位指标'],
    layout: '编辑器式三栏：左侧需求与素材，中间正文，右侧 AI 助手；视线只在水平方向移动。',
    palette: [
      { name: '深渊', hex: '#062B2F', role: '导航 · 深色面' },
      { name: '潮青', hex: '#0E6E6A', role: '主色 · 主操作' },
      { name: '浪尖', hex: '#2FB3A3', role: '强调 · 进度' },
      { name: '泡沫', hex: '#E6F2EF', role: '背景' },
      { name: '月沙', hex: '#F2C46D', role: '高亮 · 批注' },
      { name: '墨', hex: '#10201F', role: '正文' },
    ],
    fonts: [
      { name: '思源宋体', role: '标题 · 正文', css: 'var(--font-serif-sc)' },
      { name: 'JetBrains Mono', role: '行号 · 元数据', css: 'var(--font-mono)' },
      { name: '思源黑体', role: '界面文字', css: 'var(--font-sans-sc)' },
    ],
    logo: '三道长短不一的水波即三行文字，右上角的圆点是牵动潮汐的月亮，也是落笔的句号。字标中的「AI」以编辑器标签的形式出现。',
    motion: {
      principle: '潮汐节奏：慢入慢出，元素沿 Y 轴轻微上浮，位移不超过 10px；生成时一道水波在按钮内来回起伏。',
      tokens: [
        { label: '缓动', value: 'cubic-bezier(.22,.61,.36,1)' },
        { label: '时长', value: '200 / 480 / 800ms' },
        { label: '位移', value: 'Y ≤ 10px' },
        { label: '环境动效', value: '4–6s 循环' },
      ],
    },
    keyframes: [
      { t: '0.0s', title: '静水', body: '需求写好，水面平静，光标在行末闪烁。' },
      { t: '0.3s', title: '涨潮', body: '点击生成，按钮内的水波开始起伏，正文区出现骨架行。' },
      { t: '1.2s', title: '浮字', body: '段落逐行上浮 10px 并淡入，间隔 110ms。' },
      { t: '2.0s', title: '标注', body: '月沙色高亮落在卖点词上，右栏建议依次滑入。' },
      { t: '2.6s', title: '潮位', body: '品牌一致性的潮位升到 92，顶部提示已生成 8 篇。' },
    ],
    rationale: [
      {
        title: '符合长文写作心智',
        body: '三栏结构与主流编辑器一致：输入、正文、AI 各占一栏，学习成本最低。',
      },
      {
        title: '冷静色温，长时间不疲劳',
        body: '深海青降低视觉温度；月沙色只用于高亮和关键动作，焦点始终明确。',
      },
      {
        title: '让 AI 文案读起来像作品',
        body: '宋体正文与行号让生成结果带有出版物的质感，而不是一段「输出」。',
      },
      {
        title: '数据也用同一套隐喻',
        body: '一致性评分用潮位表达，销售日历用水深色阶表达，品牌语言前后一致。',
      },
    ],
    fit: '以内容质量为核心卖点、重视专业感与长期写作效率的商家。',
    tradeoff: '整体克制，情绪感与节日氛围较弱，需要靠配图补充温度。',
    page: {
      bg: '#E6F2EF',
      panel: '#F8FBFA',
      ink: '#10201F',
      sub: '#5B7472',
      line: '#CFE0DC',
      accent: '#0E6E6A',
      dark: false,
      display: 'var(--font-serif-sc)',
    },
    frame: 'light',
  },
  {
    id: '06',
    name: '纸上星轨',
    en: 'Paper Orbit',
    tagline: '把零散的灵感，连成一道看得见的星轨',
    concept:
      '创作者的书桌：便签、胶带、剪下的图片拼在一张暖色稿纸上，AI 像夜里划过纸面的星轨，把零散灵感连成一条清晰的线。',
    keywords: ['拼贴手稿', '暖纸肌理', '珊瑚橙', '手写批注'],
    layout: '拼贴手稿工作区：需求便签、正文稿纸、拍立得配图围绕桌面摆放，容器有倾角，内容保持水平。',
    palette: [
      { name: '暖纸', hex: '#F5EEE3', role: '背景 · 稿纸' },
      { name: '牛皮', hex: '#E7D7BD', role: '桌面 · 次级面' },
      { name: '炭墨', hex: '#2A2420', role: '正文 · 导航' },
      { name: '珊瑚橙', hex: '#EE6A42', role: '主色 · 圈选' },
      { name: '杏', hex: '#F6B58E', role: '便签 · 辅助' },
      { name: '雾蓝', hex: '#5D7489', role: '次要数据' },
    ],
    fonts: [
      { name: '站酷小薇', role: '标题 · 手写批注', css: 'var(--font-xiaowei)' },
      { name: 'Bodoni Moda Italic', role: '数字 · 页码', css: 'var(--font-bodoni)' },
      { name: '思源黑体', role: '界面文字', css: 'var(--font-sans-sc)' },
    ],
    logo: '一颗四芒星拖出一道弧形星轨，弧线同时是落笔的笔迹；星的位置略偏离中心，保留手作的不完美。',
    motion: {
      principle: '纸张物理：便签以 1–3° 的倾角落定并轻微回弹，星轨用描线画出；整体节奏轻快。',
      tokens: [
        { label: '缓动', value: 'cubic-bezier(.34,1.4,.64,1)' },
        { label: '时长', value: '240 / 420 / 700ms' },
        { label: '倾角', value: '±1–3°' },
        { label: '描线', value: '900ms 星轨' },
      ],
    },
    keyframes: [
      { t: '0.0s', title: '摊开', body: '需求便签贴在左侧，胶带轻轻压住一角。' },
      { t: '0.3s', title: '起笔', body: '点击生成，按钮上的星星沿弧线划过一圈。' },
      { t: '1.0s', title: '落纸', body: '正文稿纸从 3° 倾斜回正并落定，带一点回弹。' },
      { t: '1.8s', title: '圈选', body: '珊瑚色手绘圈落在卖点上，手写批注出现。' },
      { t: '2.5s', title: '贴图', body: '三张 AI 配图像拍立得一样依次贴上桌面。' },
    ],
    rationale: [
      {
        title: '素材、文案、配图同桌呈现',
        body: '拼贴桌面让「边想边做」成为默认状态，适合内容型小团队与个人主理人。',
      },
      {
        title: '亲和、手作、有温度',
        body: '暖纸与珊瑚橙与茶饮、零食、生活方式类目天然契合，降低 AI 工具的距离感。',
      },
      {
        title: '倾角只给容器，不给内容',
        body: '便签与稿纸可以有倾角和胶带，文字与表单始终水平对齐，保证可读和可操作。',
      },
      {
        title: '最有「人味」的一套',
        body: '弱化工具感，强化创作陪伴；手写批注让 AI 建议更像一位编辑的意见。',
      },
    ],
    fit: '生活方式、食品茶饮、手作类品牌，以及重视内容温度的个人主理人。',
    tradeoff: '装饰元素较多，信息密度中等；高频批量运营时效率不如控制台式布局。',
    page: {
      bg: '#EFE6D8',
      panel: '#F8F2E8',
      ink: '#2A2420',
      sub: '#7A6B5E',
      line: '#DCCDB6',
      accent: '#EE6A42',
      dark: false,
      display: 'var(--font-xiaowei)',
    },
    frame: 'light',
  },
  {
    id: '07',
    name: '信号花园',
    en: 'Signal Garden',
    tagline: '每条内容是一次信号，每次转化长出一株新芽',
    concept:
      '把每一条内容当作发出的信号，把每一次转化当作长出的新芽。黑曜石控制台承载密集信息，荧光绿只在信号出现时亮起。',
    keywords: ['数据控制台', '黑曜石', '荧光绿信号', '点阵数字'],
    layout: '仪器控制台：模块化面板网格，左侧指令输入，中间输出监视器，右侧信号与配图队列；一屏完成生成与监测。',
    palette: [
      { name: '黑曜石', hex: '#0A0C0B', role: '背景' },
      { name: '玄武', hex: '#141815', role: '面板' },
      { name: '石墨线', hex: '#262D28', role: '分隔 · 网格' },
      { name: '荧光绿', hex: '#B8FF3C', role: '信号 · 主操作' },
      { name: '苔绿', hex: '#5E8C3E', role: '次级数据' },
      { name: '琥珀', hex: '#FFB443', role: '预警 · 计划' },
    ],
    fonts: [
      { name: 'Doto 点阵', role: '大数字 · 读数', css: 'var(--font-doto)' },
      { name: 'JetBrains Mono', role: '标签 · 数据', css: 'var(--font-mono)' },
      { name: '思源黑体', role: '界面文字', css: 'var(--font-sans-sc)' },
    ],
    logo: '一株由信号弧构成的嫩芽：茎是天线，两片叶是向外扩散的电波，顶端的点是正在发出的信号。',
    motion: {
      principle: '信号节律：脉冲环、扫描线与指示灯呼吸；数据柱自底部生长。全部使用 transform 与 opacity。',
      tokens: [
        { label: '缓动', value: 'cubic-bezier(.16,1,.3,1)' },
        { label: '时长', value: '160 / 360 / 600ms' },
        { label: '脉冲', value: '1.6s 循环' },
        { label: '扫描', value: '2.4s 自上而下' },
      ],
    },
    keyframes: [
      { t: '0.0s', title: '待机', body: '控制台待命，状态灯以 2s 周期呼吸。' },
      { t: '0.3s', title: '发射', body: '点击生成，信号环从按钮向外扩散两圈。' },
      { t: '1.1s', title: '接收', body: '监视器扫描线自上而下，文字按行点亮。' },
      { t: '1.9s', title: '生长', body: '平台适配进度柱自底部生长，8 个版本依次就绪。' },
      { t: '2.6s', title: '绽放', body: '点阵读数跳到 92，嫩芽标志展开两片叶子。' },
    ],
    rationale: [
      {
        title: '一屏掌握生成与数据',
        body: '高密度模块网格适合多平台、多 SKU 的运营团队，减少页面跳转。',
      },
      {
        title: '信号拥有最高优先级',
        body: '黑曜石背景让荧光绿只代表「需要关注的变化」，状态一眼可辨。',
      },
      {
        title: '可信的数据气质',
        body: '点阵数字与等宽字体对齐精确，契合营销分析与批量生成场景。',
      },
      {
        title: '最「专业工具」的一套',
        body: '面向效率与数据驱动的用户，也为后续接入更多渠道数据预留了模块位。',
      },
    ],
    fit: '多渠道运营团队、代运营机构，以及以数据复盘驱动内容迭代的品牌。',
    tradeoff: '深色高密度界面对新手不够友好；品牌温度主要依赖配图与文案。',
    page: {
      bg: '#0C0F0D',
      panel: '#141815',
      ink: '#E7EFE4',
      sub: '#8C9A8E',
      line: '#262D28',
      accent: '#B8FF3C',
      dark: true,
      display: 'var(--font-sans-sc)',
    },
    frame: 'dark',
  },
  {
    id: '08',
    name: '月面邮局',
    en: 'Lunar Post',
    tagline: '每篇内容，都是寄往不同星球的一封信',
    concept:
      '每篇内容都是一封寄往不同平台的信。月亮是正在写的母稿，平台是绕月运行的卫星，金色邮戳确认每一次投递。',
    keywords: ['轨道卡片', '靛蓝夜空', '金箔细线', '邮戳与信封'],
    layout: '轨道卡片：母稿位于中心「月面」，四个平台版本沿椭圆轨道排布，左侧是寄件需求，右侧是邮票式配图。',
    palette: [
      { name: '夜靛', hex: '#12173A', role: '背景' },
      { name: '靛蓝', hex: '#222B6B', role: '面板 · 轨道' },
      { name: '星蓝', hex: '#4251B0', role: '次级数据' },
      { name: '月白', hex: '#F4EEE2', role: '信纸 · 文字' },
      { name: '金箔', hex: '#D6AB52', role: '主色 · 邮戳' },
      { name: '浅金', hex: '#EED9A6', role: '高亮 · 细线' },
    ],
    fonts: [
      { name: 'Unbounded', role: '数字 · 英文标识', css: 'var(--font-unbounded)' },
      { name: 'Manrope', role: '字距舒展的标签', css: 'var(--font-manrope)' },
      { name: '思源黑体 Light', role: '中文标题', css: 'var(--font-sans-sc)' },
    ],
    logo: '一枚圆形邮戳里嵌着月牙，月牙的缺口正好构成信封的封舌；外圈的金色细线是轨道。',
    motion: {
      principle: '轨道与邮戳：卫星卡片沿轨道极慢地漂移，生成完成时盖下金色邮戳，带 8° 旋转与轻微回弹。',
      tokens: [
        { label: '缓动', value: 'cubic-bezier(.65,0,.35,1)' },
        { label: '时长', value: '300 / 600 / 1000ms' },
        { label: '轨道', value: '60s 一周' },
        { label: '邮戳', value: '380ms 回弹' },
      ],
    },
    keyframes: [
      { t: '0.0s', title: '夜空', body: '母稿月面居中，平台卫星在轨道上缓慢漂移。' },
      { t: '0.4s', title: '封缄', body: '点击生成，信封封舌合上，轨道金线亮起。' },
      { t: '1.2s', title: '显影', body: '正文像月光显影一样，自上而下淡入。' },
      { t: '2.0s', title: '投递', body: '光点沿轨道依次抵达四个平台，卫星卡片点亮。' },
      { t: '2.7s', title: '邮戳', body: '金色邮戳盖下：已生成 8 篇，已存入草稿箱。' },
    ],
    rationale: [
      {
        title: '把「一稿多平台」画出来',
        body: '母稿居中、平台版本环绕，核心能力在第一眼就被理解。',
      },
      {
        title: '高客单价的品牌气质',
        body: '靛蓝与金箔营造静谧、精致的氛围，适合礼盒、节日营销等场景。',
      },
      {
        title: '状态更有仪式感',
        body: '封缄、投递、邮戳对应生成、适配、完成，让等待变成可感知的过程。',
      },
      {
        title: '最「品牌叙事」的一套',
        body: '强调情感记忆点，适合作为对外宣传与会员体系的视觉母题。',
      },
    ],
    fit: '礼盒、节令、高客单价品牌，以及重视品牌形象与会员体验的商家。',
    tradeoff: '轨道布局需要更大的画布，信息密度最低；小屏适配需另行设计。',
    page: {
      bg: '#10143A',
      panel: '#181E4C',
      ink: '#F4EEE2',
      sub: '#A9A9C9',
      line: '#2C3573',
      accent: '#D6AB52',
      dark: true,
      display: 'var(--font-sans-sc)',
    },
    frame: 'dark',
  },
]

export const candidateById = Object.fromEntries(candidates.map((c) => [c.id, c])) as Record<CandidateId, Candidate>

export const detailTabs = [
  { id: 'workbench', label: '创作工作台' },
  { id: 'analytics', label: '营销分析' },
  { id: 'motion', label: '动效预览' },
  { id: 'storyboard', label: '关键帧分镜' },
] as const

export type DetailTab = (typeof detailTabs)[number]['id']

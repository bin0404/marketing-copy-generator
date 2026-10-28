import { serviceMode05F, serverAccount05F } from '../../shared/service05f'
import type { Account05F } from './accountStore05f'
/**
 * P05 我的账户 — prototype metadata only. Every price, quota and benefit here is a 示例 value used to
 * demonstrate the flows: no real authentication, payment or model API stands behind any of it.
 */
export type Tier05F = 'guest' | 'free' | 'member'
export type Gate05F = 'copy' | 'image' | 'solution'

export const tiers05F: Tier05F[] = ['guest', 'free', 'member']

export const tierMeta05F: Record<Tier05F, { label: string; plan: string; note: string }> = {
  guest: { label: '访客', plan: '未登录', note: '未登录 · 可直接使用基础文案生成' },
  free: { label: '注册用户', plan: '免费版', get note() { return serviceMode05F ? '免费账户 · 每月 30 份文案，图片与营销方案未开放' : '免费账户 · 可使用 AI 图片生成（示例额度）' } },
  member: { label: '付费会员', get plan() { return serviceMode05F && serverAccount05F()?.user.tier==='merchant' ? '商家进阶' : '专业版' }, get note() { return serviceMode05F ? '按服务端档位提供文案、图片和营销方案额度' : '专业版 · 解锁营销解决方案与更高额度（示例）' } },
}

/** Sample membership expiry, matching the shared prototype user (content.ts). */
export const MEMBER_UNTIL = '2027.03.18'

export type Quota05F = { resetAt?: string; limit: number; unit: string; period: '今日' | '本月' }
export type GateMeta05F = { id: Gate05F; name: string; desc: string; icon: string; quota: Record<Tier05F, Quota05F | null> }

const day = (limit: number, unit: string): Quota05F => ({ limit, unit, period: '今日' })
const month = (limit: number, unit: string): Quota05F => ({ limit, unit, period: '本月' })

/** The three permission-checked features. `null` = not available for that identity. */
export const gates05F: GateMeta05F[] = [
  {
    id: 'copy',
    name: '基础文案生成',
    desc: '标题、正文与改写，访客可直接使用',
    icon: 'fileText',
    quota: { guest: day(5, '次'), free: day(30, '次'), member: month(3000, '次') },
  },
  {
    id: 'image',
    name: 'AI 图片生成',
    desc: '商品主图与平台配图，需要登录',
    icon: 'image',
    quota: { guest: null, free: day(3, '张'), member: month(300, '张') },
  },
  {
    id: 'solution',
    name: '营销解决方案',
    desc: '多平台投放方案与排期，会员专享',
    icon: 'target',
    quota: { guest: null, free: null, member: month(20, '份') },
  },
]
export const gateById05F = Object.fromEntries(gates05F.map((g) => [g.id, g])) as Record<Gate05F, GateMeta05F>

/** The lowest identity that may use a gated feature. */
export const minTier05F = (gate: Gate05F): Tier05F => tiers05F.find((t) => gateById05F[gate].quota[t]) ?? 'member'
export const fmtQuota05F = (q: Quota05F) => `${q.period} ${q.limit.toLocaleString('zh-CN')} ${q.unit}`
export const resetText05F = (q: Quota05F) => q.resetAt ? `北京时间 ${new Date(q.resetAt).toLocaleString('zh-CN', {timeZone:'Asia/Shanghai',hour12:false})} 重置` : (q.period === '今日' ? '次日 00:00 重置' : '下月 1 日重置')

export type Benefit05F = { name: string; gated?: boolean; values: Record<Tier05F, boolean | string> }

/** Comparison rows. Only `gated` rows are permission-checked in the prototype; the rest are display-only. */
export const benefits05F: Benefit05F[] = [
  { name: '基础文案生成', gated: true, values: { guest: '每日 5 次', free: '每日 30 次', member: '每月 3,000 次' } },
  { name: 'AI 图片生成', gated: true, values: { guest: false, free: '每日 3 张', member: '每月 300 张' } },
  { name: '营销解决方案', gated: true, values: { guest: false, free: false, member: '每月 20 份' } },
  { name: '品牌风格档案', values: { guest: false, free: '1 个', member: '5 个' } },
  { name: '生成历史保留', values: { guest: '当前标签页', free: '30 天', member: '1 年' } },
  { name: '优先生成队列', values: { guest: false, free: false, member: true } },
  { name: '人工客服', values: { guest: false, free: '工单', member: '工作日优先响应' } },
]

export const plans05F = [
  { id: 'year', name: '年度会员', get price() { return serviceMode05F ? `¥${serverAccount05F()?.user.tier === 'merchant' ? 899 : 329}` : '¥588' }, per: '/年', get note() { return serviceMode05F ? '按月发放权益 · 购买未开放' : '折合 ¥49/月 · 比按月开通省 ¥228' }, tag: '推荐' },
  { id: 'month', name: '月度会员', get price() { return serviceMode05F ? `¥${serverAccount05F()?.user.tier === 'merchant' ? 99 : 39}` : '¥68' }, per: '/月', note: '按月开通，可随时停止续费', tag: '' },
] as const
export type PlanId05F = (typeof plans05F)[number]['id']

export const roles05F = ['品牌主理人', '电商运营', '新媒体编辑', '市场营销', '设计师', '其他']

/* ---------------- help ---------------- */

export type HelpCat05F = 'create' | 'brand' | 'data' | 'account'
export const helpCats05F: { id: 'all' | HelpCat05F; label: string }[] = [
  { id: 'all', label: '全部' },
  { id: 'create', label: '内容创作' },
  { id: 'brand', label: '品牌与作品' },
  { id: 'data', label: '数据分析' },
  { id: 'account', label: '账户与系统' },
]

export type HelpModule05F = { code: string; name: string; cat: HelpCat05F; href?: string; page?: string; desc: string; tips: [string, string][] }

/**
 * M01–M10 is an inferred module map (C07 only labels some internal modules), pending product
 * confirmation. `href` is set only where a built page exists — there are no placeholder links.
 */
export const helpModules05F: HelpModule05F[] = [
  {
    code: 'M01',
    name: '账户与登录',
    cat: 'account',
    href: '#/fusion/account',
    page: 'P05',
    desc: '注册、登录、退出与个人资料。',
    tips: [
      ['如何注册？', '在「我的账户」点击注册，填写手机号或邮箱、昵称和密码即可（原型模拟）。'],
      ['退出后资料还在吗？', '退出只是切换为访客，本浏览器保存的资料在再次登录时恢复。'],
    ],
  },
  {
    code: 'M02',
    name: '文案生成',
    cat: 'create',
    href: '#/fusion',
    page: 'P01',
    desc: '输入商品信息，生成标题与正文，并调整语气。',
    tips: [
      ['访客可以使用吗？', '可以，访客每日有示例额度的基础文案生成，无需登录。'],
      ['如何调整语气或长度？', '在创作工作台的编辑区选择语气，或使用扩写、缩写。'],
    ],
  },
  {
    code: 'M03',
    name: 'AI 图片生成',
    cat: 'create',
    href: '#/fusion',
    page: 'P01',
    desc: '为商品生成主图与各平台配图。',
    tips: [
      ['谁可以使用？', '登录用户可用；访客试用时会收到登录提示。权限检查目前在「会员与权益」中演示。'],
      ['额度用完怎么办？', '注册用户的每日额度次日重置；升级会员可获得更高额度（示例）。'],
    ],
  },
  {
    code: 'M04',
    name: '营销解决方案',
    cat: 'create',
    href: '#/fusion',
    page: 'P01',
    desc: '一次生成多平台投放方案与发布排期。',
    tips: [
      ['谁可以使用？', '营销解决方案为付费会员功能，其他身份会收到升级提示。'],
      ['方案可以导出吗？', '可以在创作工作台复制内容或导出 TXT。'],
    ],
  },
  {
    code: 'M05',
    name: '品牌中心',
    cat: 'brand',
    href: '#/fusion/brand',
    page: 'P03',
    desc: '管理品牌风格、参考素材与品牌简报。',
    tips: [
      ['品牌风格有什么用？', '生成时会参考品牌语气与关键词，让不同平台的内容保持一致。'],
      ['可以添加参考素材吗？', '可以在品牌中心添加参考素材（原型模拟，不上传到服务器）。'],
    ],
  },
  {
    code: 'M06',
    name: '作品库',
    cat: 'brand',
    href: '#/fusion/library',
    page: 'P04',
    desc: '历史作品、版本、收藏与暂存内容。',
    tips: [
      ['如何恢复旧版本？', '在作品详情中打开版本记录，选择版本恢复到创作工作台继续编辑。'],
      ['暂存内容保留多久？', '原型中暂存只保存在当前标签页，关闭标签页即清除。'],
    ],
  },
  {
    code: 'M07',
    name: '营销分析',
    cat: 'data',
    href: '#/fusion/analytics',
    page: 'P02',
    desc: '销售数据录入、导入与图表分析。',
    tips: [
      ['可以导入表格吗？', '支持按示例格式导入 CSV，导入前会先预览并校验。'],
      ['分析数据是真实的吗？', '不是，营销分析使用模拟数据，仅供演示。'],
    ],
  },
  {
    code: 'M08',
    name: '会员与额度',
    cat: 'account',
    href: '#/fusion/account/plan',
    page: 'P05',
    desc: '会员身份、功能权限与额度说明。',
    tips: [
      ['额度如何计算？', '按身份分别计算，每日或每月重置；所有数值均为示例。'],
      ['开通会员会扣费吗？', '不会，本阶段只模拟开通流程，不接入真实支付。'],
    ],
  },
  {
    code: 'M09',
    name: '系统偏好',
    cat: 'account',
    href: '#/fusion/account/prefs',
    page: 'P05',
    desc: '提示音、页面动效、动态背景与动物 / 植物装饰。',
    tips: [
      ['为什么没有声音？', '请检查提示音总开关和对应类型是否开启；浏览器需要先有一次点击才能播放声音。'],
      ['如何减少动画？', '可以关闭页面动效，或跟随系统的「减少动态效果」设置。'],
    ],
  },
  {
    code: 'M10',
    name: '消息与反馈',
    cat: 'account',
    desc: '系统通知、意见反馈与人工客服。',
    tips: [
      ['在哪里查看通知？', '页头铃铛对应的通知中心尚未开放，待完善。'],
      ['如何联系客服？', '客服入口待完善，当前原型不提供真实联系方式。'],
    ],
  },
]

export const faqs05F: [string, string][] = [
  ['不登录可以使用吗？', '可以。访客可直接使用基础文案生成（示例额度：每日 5 次）；AI 图片生成需要登录，营销解决方案需要开通会员。'],
  ['页面上的价格和额度是真实的吗？', '不是。所有价格、额度与权益都标注为「示例」，仅用于原型演示，不代表正式定价。'],
  ['开通会员会产生扣费吗？', '不会。本阶段只模拟开通流程，不接入任何支付服务。'],
  ['我的资料保存在哪里？', '账户资料与偏好只保存在本浏览器（localStorage），不会上传到服务器；清除浏览器数据后恢复为示例账户。'],
  ['如何关闭提示音或动画？', '在「系统偏好」中可以分别关闭提示音、页面动效、动态背景、动物装饰与植物装饰，设置会同步到所有页面。'],
  ['「原型测试」区域是做什么的？', '用于在访客、注册用户与付费会员之间快速切换，或让下一次操作模拟失败。它只用于测试，不构成真实权限验证。'],
]

export const manualChapters05F = ['快速开始', '创作工作台', '品牌中心', '作品库', '营销分析', '账户与会员']
export const videos05F = [
  { title: '新手入门：五分钟完成第一篇种草文案', length: '约 5 分钟' },
  { title: '品牌中心与作品库', length: '约 8 分钟' },
  { title: '营销分析：导入销售数据', length: '约 6 分钟' },
]

export function quotaFor05F(acc: Account05F, gate: Gate05F): Quota05F | null {
  const q = acc.server?.gates[gate]
  return q ? q.limit ? {limit:q.limit,unit:gate==='image'?'张':gate==='solution'?'份':'份',period:q.daily?'今日':'本月',resetAt:q.resetAt}:null : gateById05F[gate].quota[acc.tier] ? { ...gateById05F[gate].quota[acc.tier]!, period: acc.tier === 'guest' ? '今日' : '本月' } : null
}

export function membershipUntil05F() {
  const expires=serverAccount05F()?.user.expiresAt
  return expires ? `有效期至 ${new Date(expires).toLocaleDateString('zh-CN',{timeZone:'Asia/Shanghai'})}` : '未设置到期时间（管理授予）'
}

import type { PageTheme } from '../../../app/theme'

/**
 * #/fusion/plans — data for the low-fidelity P05 membership wireframe. Prices and quotas are the
 * confirmed figures; anything not yet decided is marked 待定 rather than filled in. This is
 * independent of the production P05 account data in account05f.ts, which stays untouched.
 */

/** Pure grays only: the wireframe must read as uncoloured. */
export const wirePage05F: PageTheme = {
  bg: '#EDEDED',
  panel: '#F7F7F7',
  ink: '#1A1A1A',
  sub: '#666666',
  line: '#D2D2D2',
  accent: '#1A1A1A',
  dark: false,
  display: 'var(--font-sans-sc)',
}

export type Billing05W = 'month' | 'year'
export type TierId05W = 'guest' | 'free' | 'pro' | 'biz'

export type Tier05W = {
  id: TierId05W
  name: string
  who: string
  /** null = free tier. */
  price: { month: number; year: number } | null
  freeNote?: string
  cta: string
}

export const tiers05W: Tier05W[] = [
  { id: 'guest', name: '访客', who: '未登录 · 打开即用', price: null, freeNote: '免费 · 无需注册', cta: '直接试用' },
  { id: 'free', name: '注册免费', who: '注册账号后使用', price: null, freeNote: '免费 · 需注册登录', cta: '免费注册' },
  { id: 'pro', name: '个人专业版', who: '个人创作者', price: { month: 39, year: 329 }, cta: '开通个人专业版' },
  { id: 'biz', name: '商家进阶版', who: '店铺与品牌商家', price: { month: 99, year: 899 }, cta: '开通商家进阶版' },
]

/** `none` = not offered; `tbd` = quota not decided yet (shown as —（待定）, never as 0 or unlimited). */
export type Cell05W = { text: string; kind?: 'none' | 'tbd' }

const NONE: Cell05W = { text: '不提供', kind: 'none' }
const ZERO: Cell05W = { text: '0 份', kind: 'none' }

export type Row05W = { id: string; label: string; unit: string; note?: number; cells: Record<TierId05W, Cell05W> }

export const rows05W: Row05W[] = [
  {
    id: 'copy',
    label: '文案生成',
    unit: '篇',
    cells: { guest: { text: '2 篇 / 天' }, free: { text: '30 篇 / 月' }, pro: { text: '300 篇 / 月' }, biz: { text: '1,000 篇 / 月' } },
  },
  { id: 'image', label: 'AI 配图', unit: '张', note: 3, cells: { guest: NONE, free: NONE, pro: { text: '25 张 / 月' }, biz: { text: '60 张 / 月' } } },
  { id: 'plan', label: '营销方案', unit: '份', note: 4, cells: { guest: ZERO, free: ZERO, pro: { text: '12 份 / 月' }, biz: { text: '40 份 / 月' } } },
  { id:'brands',label:'品牌数量',unit:'个',cells:{guest:{text:'0 个'},free:{text:'1 个'},pro:{text:'3 个'},biz:{text:'10 个'}} },
  {
    id: 'reset',
    label: '额度周期',
    unit: '',
    cells: { guest: { text: '每日重置' }, free: { text: '每月重置' }, pro: { text: '每月重置' }, biz: { text: '每月重置' } },
  },
  {
    id: 'account',
    label: '账号要求',
    unit: '',
    cells: { guest: { text: '无需注册' }, free: { text: '需注册登录' }, pro: { text: '需注册登录' }, biz: { text: '需注册登录' } },
  },
]

/** Annotation callouts; numbers match the markers placed on the wireframe. */
export const notes05W = [
  { n: 1, title: '计费切换', text: '月付 / 年付切换后，两档付费方案的价格与折合月价同步更新；免费档不受影响。' },
  { n: 2, title: '年付折算', text: '年付显示折合月价与较 12 个月月付的差额，均由确认价格计算，不另设折扣。' },
  { n: 3, title: '免费档配图', text: '访客与注册免费不提供真实 AI 配图。' },
  { n: 4, title: '营销方案额度', text: '访客与注册免费营销方案均为 0；年付权益仍按北京时间自然月发放。' },
  { n: 5, title: '按钮去向', text: '购买/支付尚未开放；按钮不改变账户档位，不发起付款。' },
]

export const yearSaving05W = (p: { month: number; year: number }) => p.month * 12 - p.year
export const perMonth05W = (p: { year: number }) => (Math.round((p.year / 12) * 10) / 10).toFixed(1)

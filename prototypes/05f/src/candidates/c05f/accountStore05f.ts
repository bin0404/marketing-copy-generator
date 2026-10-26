import { auth05F, profile05F, onAccount05F, serviceMode05F, type Entitlement05F } from '../../shared/service05f'
import { storageNotice } from '../../shared/storage'
import { saveStorage } from '../../shared/storage'
import { useSyncExternalStore } from 'react'
import { demoPeriod05F } from '../../shared/demoExecution05f'
import { user } from '../../shared/content'
import type { Gate05F, Tier05F } from './account05f'

/**
 * P05 simulated account and system preferences (prototype only: no real auth, payment or backend).
 * Both live in localStorage, so they survive navigation between P01–P05, refreshes and other tabs.
 * Page motion itself stays in shared/motion.tsx (MotionProvider); this store adds the 05F-only
 * 动态背景 / 动物装饰 / 植物装饰 switches and the sound switches.
 */
export type Profile05F = { nickname: string; contact: string; role: string; brand: string; bio: string }
export type Usage05F = Record<Tier05F, Record<Gate05F, number>>
export type Account05F = {
  server?: Entitlement05F
  tier: Tier05F
  /** Identity restored by 登录: the level of the account saved in this browser. */
  savedTier: Exclude<Tier05F, 'guest'>
  profile: Profile05F
  since: string
  /** Simulated usage in the current period, kept per identity so switching shows each one's counters. */
  usage: Usage05F
  periods?: Record<Tier05F, string>
  /** Test switch: the next simulated request fails once. Not persisted. */
  failNext: boolean
}
/** bg = 动态背景 (waves, stars, moon, logo light); fauna = 动物装饰; flora = 植物装饰. */
export type Prefs05F = { sound: boolean; success: boolean; info: boolean; error: boolean; bg: boolean; fauna: boolean; flora: boolean }

const ACCOUNT_KEY = 'yunbi-v2-account'
const PREFS_KEY = 'yunbi-v2-prefs'
const SCHEMA = 1

const zero = (): Record<Gate05F, number> => ({ copy: 0, image: 0, solution: 0 })
// The default reproduces the shell's earlier fixed user (付费会员 林知夏, 1714 / 3000 left).
const seedAccount = (): Account05F => ({
  tier: 'member',
  savedTier: 'member',
  profile: {
    nickname: user.name,
    contact: 'linzhixia@example.com',
    role: user.role,
    brand: '山野茶事',
    bio: '做原叶茶与茶器的小品牌，关注内容种草与私域复购。',
  },
  since: '2024.09.02',
  usage: {
    guest: { copy: 2, image: 0, solution: 0 },
    free: { copy: 8, image: 1, solution: 0 },
    member: { copy: user.credits.total - user.credits.left, image: 42, solution: 18 },
  },
  failNext: false,
})
export const defaultPrefs05F: Prefs05F = { sound: true, success: true, info: true, error: true, bg: true, fauna: true, flora: true }

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object'
const isTier = (v: unknown): v is Tier05F => v === 'guest' || v === 'free' || v === 'member'
const str = (v: unknown, d: string) => (typeof v === 'string' ? v : d)

function readJson(key: string): unknown {
  try {
    const raw = window.localStorage.getItem(key)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}
function writeJson(key: string, value: unknown) {
  return saveStorage('localStorage', key, JSON.stringify(value))
}

function readUsage(v: unknown, d: Record<Gate05F, number>) {
  const o = isObj(v) ? v : {}
  const n = (k: Gate05F) => {
    const x = o[k]
    return typeof x === 'number' && x >= 0 ? x : d[k]
  }
  return { copy: n('copy'), image: n('image'), solution: n('solution') }
}
const periodsNow = (): Record<Tier05F, string> => ({ guest: demoPeriod05F('guest',Date.now()), free: demoPeriod05F('free',Date.now()), member: demoPeriod05F('professional',Date.now()) })
function withPeriods(value: Account05F): Account05F {
  const current = periodsNow(), usage = { ...value.usage }, periods = { ...current }
  for (const tier of ['guest','free','member'] as const) {
    const old = value.periods?.[tier]
    // Unknown legacy epoch is anchored now WITHOUT clearing any historical usage.
    if (old && old < current[tier]) usage[tier] = zero()
    if (old && old > current[tier]) periods[tier] = old // Clock rollback never grants another quota.
  }
  return { ...value, usage, periods }
}
function readAccount(): Account05F {
  const seed = seedAccount()
  const d = readJson(ACCOUNT_KEY)
  if (!isObj(d) || d.schema !== SCHEMA || !isObj(d.profile) || !isObj(d.usage)) return withPeriods(seed)
  const p = d.profile
  const u = d.usage
  const original: Account05F = {
    tier: isTier(d.tier) ? d.tier : seed.tier,
    savedTier: d.savedTier === 'free' || d.savedTier === 'member' ? d.savedTier : seed.savedTier,
    profile: {
      nickname: str(p.nickname, seed.profile.nickname),
      contact: str(p.contact, seed.profile.contact),
      role: str(p.role, ''),
      brand: str(p.brand, ''),
      bio: str(p.bio, ''),
    },
    since: str(d.since, seed.since),
    usage: { guest: readUsage(u.guest, seed.usage.guest), free: readUsage(u.free, seed.usage.free), member: readUsage(u.member, seed.usage.member) },
    periods: isObj(d.periods) && /^\d{4}-\d{2}-\d{2}$/.test(String(d.periods.guest)) && /^\d{4}-\d{2}$/.test(String(d.periods.free)) && /^\d{4}-\d{2}$/.test(String(d.periods.member)) ? d.periods as Record<Tier05F,string> : undefined,
    failNext: false,
  }
  const next = withPeriods(original)
  // Persist both migration anchor and boundary reset; refusal retains all previous counters.
  if (JSON.stringify([next.usage,next.periods]) !== JSON.stringify([original.usage,original.periods]) && !writeJson(ACCOUNT_KEY,{schema:SCHEMA,...next,failNext:undefined})) return original
  return next
}
function readPrefs(): Prefs05F {
  const d = readJson(PREFS_KEY)
  if (!isObj(d) || d.schema !== SCHEMA) return { ...defaultPrefs05F }
  const b = (k: keyof Prefs05F) => (typeof d[k] === 'boolean' ? (d[k] as boolean) : defaultPrefs05F[k])
  // Earlier drafts stored one combined `deco` switch; carry it over to both decoration switches.
  const legacy = typeof d.deco === 'boolean' ? d.deco : undefined
  const deco = (k: 'fauna' | 'flora') => (typeof d[k] === 'boolean' ? (d[k] as boolean) : (legacy ?? defaultPrefs05F[k]))
  return { sound: b('sound'), success: b('success'), info: b('info'), error: b('error'), bg: b('bg'), fauna: deco('fauna'), flora: deco('flora') }
}

const browser = typeof window !== 'undefined'
let account: Account05F = serviceMode05F ? { ...seedAccount(), tier:'guest', savedTier:'free', profile:{nickname:'访客',contact:'',role:'',brand:'',bio:''},usage:{guest:zero(),free:zero(),member:zero()} } : browser ? readAccount() : seedAccount()
let prefs: Prefs05F = browser ? readPrefs() : { ...defaultPrefs05F }
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())
const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => {
    listeners.delete(l)
  }
}

function setAccount(next: Partial<Account05F>) {
  const candidate = withPeriods({ ...account, ...next })
  const { tier, savedTier, profile, since, usage, periods } = candidate
  if (!writeJson(ACCOUNT_KEY, { schema: SCHEMA, tier, savedTier, profile, since, usage, periods })) return false
  account = candidate
  emit()
  return true
}
/** Reflect 动态背景 / 动物装饰 / 植物装饰 on <html>; account05f.css pauses the matching 05F animations. */
function applyPrefs() {
  const el = document.documentElement
  el.dataset.ybBg = prefs.bg ? 'on' : 'off'
  el.dataset.ybFauna = prefs.fauna ? 'on' : 'off'
  el.dataset.ybFlora = prefs.flora ? 'on' : 'off'
}
function setPrefs(next: Prefs05F) {
  if (!writeJson(PREFS_KEY, { schema: SCHEMA, ...next })) return false
  prefs = next
  applyPrefs()
  emit()
  return true
}

if (browser) {
  applyPrefs()
  // Keep other open tabs in step.
  window.addEventListener('storage', (e) => {
    if (e.storageArea && e.storageArea !== window.localStorage) return
    if (e.key !== null && e.key !== ACCOUNT_KEY && e.key !== PREFS_KEY) return
    if (!serviceMode05F && e.key !== PREFS_KEY) account = { ...readAccount(), failNext: account.failNext }
    if (e.key !== ACCOUNT_KEY) {
      prefs = readPrefs()
      applyPrefs()
    }
    emit()
  })
}

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`
}

export const accountActions05F = {
  /** 原型测试 identity switch; a signed-in identity also becomes the saved one. */
  simulate(tier: Tier05F) {
    if (serviceMode05F) { storageNotice('服务模式禁止模拟身份'); return false }
    return setAccount(tier === 'guest' ? { tier } : { tier, savedTier: tier })
  },
  login(contact = '', password = '') {
    if (serviceMode05F) return serviceAuth(() => auth05F('login', {contact,password}))
    return setAccount({ tier: account.savedTier })
  },
  register(p: { nickname: string; contact: string; password?: string }) {
    if (serviceMode05F) return serviceAuth(() => auth05F('register', p))
    return setAccount({
      tier: 'free',
      savedTier: 'free',
      since: today(),
      profile: { nickname: p.nickname, contact: p.contact, role: '', brand: '', bio: '' },
      usage: { ...account.usage, free: zero(), member: zero() },
    })
  },
  logout() {
    if (serviceMode05F) return serviceAuth(() => auth05F('logout'))
    return setAccount({ tier: 'guest' })
  },
  saveProfile(profile: Profile05F) {
    if (serviceMode05F) return serviceAuth(() => profile05F(profile))
    return setAccount({ profile })
  },
  upgrade() {
    if (serviceMode05F) { storageNotice('服务模式仅接受服务端权益，支付未启用'); return false }
    return setAccount({ tier: 'member', savedTier: 'member' })
  },
  use(gate: Gate05F) {
    if (serviceMode05F) { storageNotice('服务模式仅接受服务端权益，支付未启用'); return false }
    const current = withPeriods(account), t = current.tier
    const cur = current.usage[t]
    return setAccount({ periods: current.periods, usage: { ...current.usage, [t]: { ...cur, [gate]: cur[gate] + 1 } } })
  },
  resetUsage() {
    if (serviceMode05F) { storageNotice('服务模式仅接受服务端权益，支付未启用'); return false }
    return setAccount({ usage: { ...account.usage, [account.tier]: zero() } })
  },
  setFailNext(on: boolean) {
    account = { ...account, failNext: on }
    emit()
  },
  /** Consumes the one-shot failure switch; true = this request should fail. */
  takeFailure() {
    if (!account.failNext) return false
    account = { ...account, failNext: false }
    emit()
    return true
  },
  reset() {
    if (serviceMode05F) { storageNotice('服务模式仅接受服务端权益，支付未启用'); return false }
    return setAccount(seedAccount())
  },
}

export const prefsActions05F = {
  set(key: keyof Prefs05F, value: boolean) {
    return setPrefs({ ...prefs, [key]: value })
  },
  reset() {
    return setPrefs({ ...defaultPrefs05F })
  },
}

export const useAccount05F = () => useSyncExternalStore(subscribe, () => account, () => account)
export const usePrefs05F = () => useSyncExternalStore(subscribe, () => prefs, () => prefs)
export const getAccount05F = () => account
export const getPrefs05F = () => prefs

/** New operations use the active identity; historical records are never rewritten. */
export const currentAuthor05F = () => account.tier === 'guest' ? '访客' : account.profile.nickname

async function serviceAuth(action:()=>Promise<void>) { try { await action(); return true } catch(e) { storageNotice(e instanceof Error ? e.message : '服务操作失败'); return false } }
onAccount05F(server => {
  const t = server.user.tier === 'professional' || server.user.tier === 'merchant' ? 'member' : server.user.tier
  account = { ...account, server, tier: t, savedTier: t === 'guest' ? 'free' : t,
    profile: { nickname: server.user.nickname, contact: server.user.contact ?? '', role:'', brand:'',bio:'',...server.user.profile },
    since: new Date(server.user.since).toLocaleDateString('zh-CN'), usage: {guest:zero(),free:zero(),member:zero(),[t]:Object.fromEntries(Object.entries(server.gates).map(([k,v])=>[k,v.used+v.reserved]))}, failNext:false }
  emit()
})

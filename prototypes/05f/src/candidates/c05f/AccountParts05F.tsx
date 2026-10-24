import { serviceMode05F } from '../../shared/service05f'
import { STORAGE_FAILURE } from '../../shared/storage'
import { useCallback, useEffect, useId, useRef, useState, type ReactNode } from 'react'
import Icon from '../../shared/Icon'
import { useSvgId } from '../../shared/motion'
import { STAR06 } from '../c06/theme06'
import { Field05F, Modal05F } from './Dialogs05F'
import {
  benefits05F,
  gateById05F,
  minTier05F,
  plans05F,
  resetText05F,
  roles05F,
  tierMeta05F,
  tiers05F,
  type Gate05F,
  type PlanId05F,
  type Tier05F,
} from './account05f'
import { accountActions05F, type Profile05F } from './accountStore05f'
import type { Cue05F } from './sound05f'

/** Page-level feedback: plays the cue (if its switch is on) and shows a toast, or the error banner for 'error'. */
export type Feedback05F = (text: string, cue: Cue05F) => void

/* ---------------- small parts ---------------- */

const glyphs = {
  sound: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" />
    </>
  ),
  mute: (
    <>
      <path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" />
      <path d="M16 9.5l5 5M21 9.5l-5 5" />
    </>
  ),
  logout: (
    <>
      <path d="M13.5 4.5h-7a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h7" />
      <path d="M10 12h10M16.5 8.5 20 12l-3.5 3.5" />
    </>
  ),
  video: (
    <>
      <rect x="3.5" y="5.5" width="13" height="13" rx="2" />
      <path d="M16.5 10l4-2.5v9l-4-2.5" />
    </>
  ),
  book: (
    <>
      <path d="M4.5 18.5v-13a2 2 0 0 1 2-2h13v15h-13a2 2 0 0 0-2 2 2 2 0 0 0 2 2h13" />
      <path d="M8.5 7.5h7" />
    </>
  ),
  wave: <path d="M3 9q2.25-2.5 4.5 0t4.5 0 4.5 0 4.5 0M3 15q2.25-2.5 4.5 0t4.5 0 4.5 0 4.5 0" />,
  leaf: (
    <>
      <path d="M5 19C5 10 10 5 19 5c0 9-5 14-14 14z" />
      <path d="M5 19l8-8" />
    </>
  ),
  motion: <path d="M3.5 12h3l2.5-6 4.5 12 2.5-6h4.5" />,
  fish: (
    <>
      <path d="M2.5 12c2.6-4.2 8.2-5.6 12.6-2.6L20 6.5v11l-4.9-2.9C10.7 17.6 5.1 16.2 2.5 12z" />
      <path d="M7.6 11.2v.1" />
    </>
  ),
  system: (
    <>
      <rect x="3.5" y="4.5" width="17" height="12" rx="2" />
      <path d="M8.5 20h7M12 16.5V20" />
    </>
  ),
}
export type GlyphName05F = keyof typeof glyphs

/** P05-only outline glyphs drawn in the shared Icon style (24×24, round caps). */
export function Glyph05F({ name, size = 16 }: { name: GlyphName05F; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {glyphs[name]}
    </svg>
  )
}

export function Switch05F({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} className="p05-switch" data-on={on} onClick={() => onChange(!on)}>
      <span className="p05-switch-knob" />
    </button>
  )
}

export function TierBadge05F({ tier }: { tier: Tier05F }) {
  return (
    <span className="p05-tier" data-tier={tier}>
      <Icon name={tier === 'member' ? 'crown' : tier === 'free' ? 'check' : 'user'} size={11} stroke={tier === 'guest' ? 1.9 : 2.4} />
      {tierMeta05F[tier].label}
    </span>
  )
}

export const Sample05F = ({server = false}:{server?:boolean}) => (
  <span className="p05-sample" title={server ? "额度由服务端计算" : "示例数值，仅用于原型演示，不代表正式定价"}>
    {server ? "服务端" : "示例"}
  </span>
)

export function Todo05F({ children = '待完善' }: { children?: ReactNode }) {
  return (
    <span className="p05-todo">
      <Icon name="clock" size={11} />
      {children}
    </span>
  )
}

export const Spinner05F = () => <span className="p05-spin" aria-hidden="true" />

/* ---------------- 海面 scene ---------------- */

const W = 328
const H = 104
/** A periodic wave band (period `len`) wide enough to slide by one period without a seam. */
function wavePath(y: number, amp: number, len: number) {
  let d = `M0 ${y}`
  for (let x = 0; x < W + 2 * len; x += len) d += ` q${len / 4} ${-amp} ${len / 2} 0 t${len / 2} 0`
  return `${d} V${H} H0 Z`
}
const stars: [number, number, number, number][] = [
  [22, 12, 0.34, 0],
  [64, 26, 0.22, 0.8],
  [118, 9, 0.28, 1.6],
  [176, 22, 0.2, 0.4],
  [226, 11, 0.3, 1.2],
  [306, 34, 0.22, 2],
]
const weeds: [number, number, number][] = [
  [26, 26, 0],
  [36, 18, -1.2],
  [252, 22, -0.6],
  [264, 30, -1.8],
  [296, 16, -0.3],
]
const bubbles: [number, number, number][] = [
  [40, 92, 0],
  [258, 88, -1.4],
  [268, 96, -2.4],
]

/** Account-card sea: waves, stars and moon are 动态背景 (.p05-bg); gulls, fish and bubbles are 动物装饰 (.p05-fauna); weed is 植物装饰 (.p05-flora). */
export function Scene05F({ className = '' }: { className?: string }) {
  const sky = useSvgId('p05sky')
  return (
    <svg className={`p05-scene ${className}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id={sky} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#062b2f" />
          <stop offset="1" stopColor="#13756f" />
        </linearGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${sky})`} />
      {stars.map(([x, y, s, d]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path className="p05-bg p05-twinkle" d={STAR06} fill="#f2c46d" style={{ animationDelay: `${d}s` }} />
        </g>
      ))}
      <g transform="translate(272 24)">
        <g className="p05-bg p05-bob">
          <circle r="10" fill="#f7e2ad" />
          <circle cx="4.5" cy="-3" r="8.6" fill="#08353a" />
        </g>
      </g>
      {[
        [58, 40, 1, 0],
        [80, 33, 0.7, -2.4],
      ].map(([x, y, s, d]) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
          <path className="p05-fauna p05-glide" d="M0 0q3-3.4 6 0q3-3.4 6 0" fill="none" stroke="#e6f2ef" strokeWidth="1.4" strokeLinecap="round" style={{ animationDelay: `${d}s` }} />
        </g>
      ))}
      <path className="p05-bg p05-wave-slow" d={wavePath(64, 4, 80)} fill="#2fb3a3" opacity=".42" />
      {weeds.map(([x, h, d]) => (
        <path
          key={x}
          className="p05-flora p05-sway"
          d={`M${x} ${H} q-4 ${-h / 3} 0 ${-h / 1.6} t0 ${-h / 2.6}`}
          fill="none"
          stroke="#2fb3a3"
          strokeWidth="2.2"
          strokeLinecap="round"
          style={{ animationDelay: `${d}s` }}
        />
      ))}
      <path className="p05-bg p05-wave" d={wavePath(73, 3.4, 80)} fill="#0b3a3e" opacity=".92" />
      <g className="p05-fauna p05-swim">
        <g transform="translate(150 89)">
          <path d="M0 0q5-4.2 11 0q-6 4.2-11 0zM0 0l-4.5-3.2v6.4z" fill="#e6f2ef" opacity=".9" />
          <circle cx="8" cy="-.6" r=".9" fill="#0b3a3e" />
        </g>
      </g>
      {bubbles.map(([x, y, d]) => (
        <circle key={x} className="p05-fauna p05-bubble" cx={x} cy={y} r="1.7" fill="none" stroke="#e6f2ef" strokeWidth=".9" style={{ animationDelay: `${d}s` }} />
      ))}
    </svg>
  )
}

/* ---------------- simulated request ---------------- */

/**
 * Runs a fake request: `ok` after `delay`, or `fail` when the 原型测试 「下次操作模拟失败」 switch is set.
 * `cancel` aborts it (returns whether something was pending).
 */
export function useRun05F(delay = 900) {
  const [busy, setBusy] = useState(false)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const run = useCallback(
    (ok: () => void, fail: () => void) => {
      window.clearTimeout(timer.current)
      setBusy(true)
      timer.current = window.setTimeout(async () => {
        setBusy(false)
        if (accountActions05F.takeFailure()) fail()
        else { setBusy(true); try { await ok() } catch { fail() } finally { setBusy(false) } }
      }, delay)
    },
    [delay],
  )
  const cancel = useCallback(() => {
    window.clearTimeout(timer.current)
    setBusy(false)
  }, [])
  return { busy, run, cancel }
}

const contactOk = (s: string) => /^1\d{10}$/.test(s.trim()) || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s.trim())

function InlineError({ text }: { text: string }) {
  if (!text) return null
  return (
    <p className="p05-inline-err" role="alert">
      <Icon name="info" size={14} className="mt-[1px] shrink-0" />
      {text}
    </p>
  )
}

/* ---------------- 登录 / 注册 ---------------- */

type AuthForm = { contact: string; password: string; nickname: string; confirm: string; agree: boolean }

export function AuthDialog05F({
  initial,
  savedName,
  savedTier,
  onClose,
  feedback,
}: {
  initial: 'login' | 'register'
  savedName: string
  savedTier: Exclude<Tier05F, 'guest'>
  onClose: () => void
  feedback: Feedback05F
}) {
  const uid = useId()
  const [mode, setMode] = useState(initial)
  const [v, setV] = useState<AuthForm>({ contact: '', password: '', nickname: '', confirm: '', agree: false })
  const [tried, setTried] = useState(false)
  const [failed, setFailed] = useState('')
  const { busy, run, cancel } = useRun05F()
  const reg = mode === 'register'
  const verb = reg ? '注册' : '登录'

  const err: Partial<Record<keyof AuthForm, string>> = {}
  if (!v.contact.trim()) err.contact = '请输入手机号或邮箱'
  else if (!contactOk(v.contact)) err.contact = '请输入 11 位手机号或有效的邮箱地址'
  if (!v.password) err.password = '请输入密码'
  else if (reg && !/^(?=.*[A-Za-z])(?=.*\d).{8,20}$/.test(v.password)) err.password = '密码需 8–20 位，并同时包含字母和数字'
  else if (!reg && v.password.length < 6) err.password = '密码至少 6 位'
  if (reg) {
    const n = v.nickname.trim()
    if (!n) err.nickname = '请输入昵称'
    else if (n.length < 2 || n.length > 16) err.nickname = '昵称需 2–16 个字符'
    if (!err.password && v.confirm !== v.password) err.confirm = '两次输入的密码不一致'
    if (!v.agree) err.agree = '请先勾选同意用户协议与隐私政策'
  }
  const show = (k: keyof AuthForm) => (tried ? err[k] : undefined)
  const set = (k: 'contact' | 'password' | 'nickname' | 'confirm') => (e: { target: { value: string } }) => {
    setV((s) => ({ ...s, [k]: e.target.value }))
    setFailed('')
  }

  const submit = () => {
    setTried(true)
    if (busy || Object.keys(err).length) return
    setFailed('')
    run(
      async () => {
        if (reg) {
          const name = v.nickname.trim()
          if (!(await accountActions05F.register({ nickname: name, contact: v.contact.trim(), password: v.password }))) { setFailed(STORAGE_FAILURE); return }
          feedback(serviceMode05F ? `注册成功 · 欢迎你，${name}！` : `注册成功（模拟）· 欢迎你，${name}！当前为注册用户，已可使用 AI 图片生成`, 'success')
        } else {
          if (!(await accountActions05F.login(v.contact.trim(), v.password))) { setFailed(STORAGE_FAILURE); return }
          feedback(serviceMode05F ? '登录成功' : `登录成功（模拟）· 欢迎回来，${savedName}`, 'success')
        }
        onClose()
      },
      () => {
        const msg = `${verb}失败（模拟）：认证服务暂时无响应，账户状态未改变，请稍后重试。`
        setFailed(msg)
        feedback(msg, 'error')
      },
    )
  }
  const close = () => {
    if (busy) cancel()
    feedback(busy ? `已取消${verb}请求，账户状态未改变` : `已取消${verb}`, 'info')
    onClose()
  }

  return (
    <Modal05F
      title={reg ? '注册云笔工坊账户' : '登录云笔工坊'}
      meta={<span className="p02-mock">{serviceMode05F ? '服务端账户' : '模拟认证'}</span>}
      width={440}
      onClose={close}
      footer={
        <>
          <span className="text-[11.5px] text-[var(--faint)]">{serviceMode05F ? '密码由服务端校验' : '不连接真实认证服务'}</span>
          <span className="ml-auto" />
          <button type="button" className="c05-outline" onClick={close}>
            {busy ? `取消${verb}` : '取消'}
          </button>
          <button type="submit" form={`${uid}f`} className="p02-btn min-w-[88px]" disabled={busy}>
            {busy && <Spinner05F />}
            {busy ? `${verb}中…` : verb}
          </button>
        </>
      }
    >
      <div className="p02-seg mb-4 flex w-full" role="tablist" aria-label="登录或注册">
        {(['login', 'register'] as const).map((m) => (
          <button
            key={m}
            type="button"
            role="tab"
            aria-selected={mode === m}
            className="p02-seg-btn flex-1 justify-center"
            data-on={mode === m}
            disabled={busy}
            onClick={() => {
              setMode(m)
              setTried(false)
              setFailed('')
            }}
          >
            {m === 'login' ? '登录' : '注册新账户'}
          </button>
        ))}
      </div>
      <form
        id={`${uid}f`}
        className="flex flex-col gap-3.5"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <InlineError text={failed} />
        <Field05F label="手机号或邮箱" htmlFor={`${uid}c`} error={show('contact')}>
          <input
            id={`${uid}c`}
            className="p02-input"
            autoComplete="username"
            placeholder="11 位手机号或邮箱"
            value={v.contact}
            onChange={set('contact')}
            aria-invalid={!!show('contact')}
            disabled={busy}
            autoFocus
          />
        </Field05F>
        {reg && (
          <Field05F label="昵称" htmlFor={`${uid}n`} error={show('nickname')} hint="2–16 个字符，显示在页头与作品署名">
            <input id={`${uid}n`} className="p02-input" autoComplete="nickname" value={v.nickname} onChange={set('nickname')} aria-invalid={!!show('nickname')} disabled={busy} />
          </Field05F>
        )}
        <Field05F label="密码" htmlFor={`${uid}p`} error={show('password')} hint={reg ? '8–20 位，同时包含字母和数字' : undefined}>
          <input
            id={`${uid}p`}
            type="password"
            className="p02-input"
            autoComplete={reg ? 'new-password' : 'current-password'}
            value={v.password}
            onChange={set('password')}
            aria-invalid={!!show('password')}
            disabled={busy}
          />
        </Field05F>
        {reg && (
          <Field05F label="确认密码" htmlFor={`${uid}k`} error={show('confirm')}>
            <input id={`${uid}k`} type="password" className="p02-input" autoComplete="new-password" value={v.confirm} onChange={set('confirm')} aria-invalid={!!show('confirm')} disabled={busy} />
          </Field05F>
        )}
        {reg ? (
          <div>
            <label className="flex items-start gap-2 text-[12px] leading-relaxed text-[var(--mute)]">
              <input type="checkbox" className="mt-[3px]" checked={v.agree} disabled={busy} onChange={(e) => setV((s) => ({ ...s, agree: e.target.checked }))} />
              <span>我已阅读并同意《用户协议》与《隐私政策》（原型示意，协议正文待完善）</span>
            </label>
            {show('agree') && <p className="p02-err">{err.agree}</p>}
          </div>
        ) : (
          <p className="rounded-[8px] bg-[var(--paper)] px-3 py-2 text-[11.5px] leading-relaxed text-[var(--mute)]">
            {serviceMode05F ? '请输入已注册的账号和密码；登录后读取该账户的服务端资料。' : <>原型说明：任意符合格式的账号与密码，都会登录本浏览器保存的账户「{savedName}」（{tierMeta05F[savedTier].label}）。
          </>}</p>
        )}
      </form>
    </Modal05F>
  )
}

/* ---------------- 编辑资料 ---------------- */

const profileKeys: (keyof Profile05F)[] = ['nickname', 'contact', 'role', 'brand', 'bio']
const BIO_MAX = 120

export function ProfileDialog05F({ profile, onClose, feedback }: { profile: Profile05F; onClose: () => void; feedback: Feedback05F }) {
  const uid = useId()
  const [v, setV] = useState<Profile05F>(profile)
  const [tried, setTried] = useState(false)
  const [discard, setDiscard] = useState(false)
  const [failed, setFailed] = useState('')
  const { busy, run, cancel } = useRun05F()
  const dirty = profileKeys.some((k) => v[k].trim() !== profile[k].trim())

  const err: Partial<Record<keyof Profile05F, string>> = {}
  const n = v.nickname.trim()
  if (!n) err.nickname = '昵称不能为空'
  else if (n.length < 2 || n.length > 16) err.nickname = '昵称需 2–16 个字符'
  if (!contactOk(v.contact)) err.contact = '请输入 11 位手机号或有效的邮箱地址'
  if (v.brand.trim().length > 20) err.brand = '品牌名称最多 20 个字符'
  if (v.bio.length > BIO_MAX) err.bio = `简介最多 ${BIO_MAX} 个字符`
  const show = (k: keyof Profile05F) => (tried ? err[k] : undefined)
  const set = (k: keyof Profile05F) => (e: { target: { value: string } }) => {
    setV((s) => ({ ...s, [k]: e.target.value }))
    setDiscard(false)
    setFailed('')
  }

  const save = () => {
    setTried(true)
    if (busy || Object.keys(err).length) return
    if (!dirty) {
      feedback('资料没有变化，无需保存', 'info')
      onClose()
      return
    }
    const next = { nickname: n, contact: v.contact.trim(), role: v.role, brand: v.brand.trim(), bio: v.bio.trim() }
    setFailed('')
    run(
      async () => {
        if (!(await accountActions05F.saveProfile(next))) { setFailed(STORAGE_FAILURE); return }
        feedback('资料已保存 · 页头头像与昵称已同步更新', 'success')
        onClose()
      },
      () => {
        const msg = '保存失败（模拟）：网络异常，修改尚未保存，请重试。'
        setFailed(msg)
        feedback(msg, 'error')
      },
    )
  }
  // Cancel while saving aborts the request and keeps the edits; unsaved edits need a second click.
  const close = () => {
    if (busy) {
      cancel()
      feedback('已取消保存，修改仍保留在编辑框中', 'info')
      return
    }
    if (dirty && !discard) {
      setDiscard(true)
      return
    }
    if (dirty) feedback('已放弃修改，资料保持原样', 'info')
    onClose()
  }

  return (
    <Modal05F
      title="编辑资料"
      meta={<span className="c05-meta">保存在本浏览器</span>}
      width={560}
      onClose={close}
      footer={
        <>
          {discard ? (
            <span className="flex items-center gap-1.5 text-[12px] text-[#9a6b2a]" role="alert">
              <Icon name="info" size={13} />
              有未保存的修改，再次点击「放弃修改」关闭
            </span>
          ) : (
            <span className="text-[11.5px] text-[var(--faint)]">{dirty ? '有未保存的修改' : '尚未修改'}</span>
          )}
          <span className="ml-auto" />
          <button type="button" className={`c05-outline ${discard ? 'text-[#b5573a]' : ''}`} onClick={close}>
            {busy ? '取消保存' : discard ? '放弃修改' : '取消'}
          </button>
          <button type="submit" form={`${uid}f`} className="p02-btn min-w-[96px]" disabled={busy}>
            {busy ? <Spinner05F /> : <Icon name="check" size={15} />}
            {busy ? '保存中…' : '保存资料'}
          </button>
        </>
      }
    >
      <form
        id={`${uid}f`}
        className="grid grid-cols-2 gap-x-4 gap-y-3.5"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        {failed && (
          <div className="col-span-2">
            <InlineError text={failed} />
          </div>
        )}
        <div className="col-span-2 flex items-center gap-3 rounded-[10px] bg-[var(--paper)] p-3">
          <span className="p05-avatar" data-size="sm" aria-hidden="true">
            {(n || '？').slice(0, 1)}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[12.5px] font-medium">头像</p>
            <p className="mt-0.5 text-[11.5px] text-[var(--mute)]">暂由昵称首字生成，随昵称实时更新</p>
          </div>
          <Todo05F>上传头像待完善</Todo05F>
        </div>
        <Field05F label="昵称" htmlFor={`${uid}n`} error={show('nickname')} hint="2–16 个字符">
          <input id={`${uid}n`} className="p02-input" value={v.nickname} onChange={set('nickname')} aria-invalid={!!show('nickname')} disabled={busy} autoFocus />
        </Field05F>
        <Field05F label="手机号或邮箱" htmlFor={`${uid}c`} error={show('contact')}>
          <input id={`${uid}c`} className="p02-input" value={v.contact} onChange={set('contact')} aria-invalid={!!show('contact')} disabled={busy} />
        </Field05F>
        <Field05F label="身份 / 职位" htmlFor={`${uid}r`}>
          <select id={`${uid}r`} className="p02-input" value={v.role} onChange={set('role')} disabled={busy}>
            <option value="">未填写</option>
            {roles05F.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </Field05F>
        <Field05F label="所属品牌" htmlFor={`${uid}b`} error={show('brand')} hint="选填，最多 20 个字符">
          <input id={`${uid}b`} className="p02-input" value={v.brand} onChange={set('brand')} aria-invalid={!!show('brand')} disabled={busy} />
        </Field05F>
        <div className="col-span-2">
          <Field05F label="个人简介" htmlFor={`${uid}i`} error={show('bio')} hint={`${v.bio.length} / ${BIO_MAX}`}>
            <textarea id={`${uid}i`} className="p05-textarea" value={v.bio} onChange={set('bio')} aria-invalid={!!show('bio')} disabled={busy} placeholder="介绍你的品牌或擅长的内容方向" />
          </Field05F>
        </div>
      </form>
    </Modal05F>
  )
}

/* ---------------- 退出登录 ---------------- */

export function LogoutDialog05F({ name, onClose, feedback }: { name: string; onClose: () => void; feedback: Feedback05F }) {
  const [failed, setFailed] = useState('')
  const { busy, run, cancel } = useRun05F(700)
  const close = () => {
    if (busy) cancel()
    feedback(busy ? '已取消退出请求，仍保持登录' : '已取消退出登录', 'info')
    onClose()
  }
  const go = () => {
    setFailed('')
    run(
      async () => {
        if (!(await accountActions05F.logout())) { setFailed(STORAGE_FAILURE); return }
        feedback('已退出登录 · 当前为访客，仍可使用基础文案生成', 'success')
        onClose()
      },
      () => {
        const msg = '退出失败（模拟）：请求超时，当前仍保持登录，请重试。'
        setFailed(msg)
        feedback(msg, 'error')
      },
    )
  }
  return (
    <Modal05F
      title="退出登录"
      width={420}
      onClose={close}
      footer={
        <>
          <span className="ml-auto" />
          <button type="button" className="c05-outline" onClick={close}>
            取消
          </button>
          <button type="button" className="p02-btn p05-btn-danger min-w-[96px]" disabled={busy} onClick={go}>
            {busy && <Spinner05F />}
            {busy ? '退出中…' : '确认退出'}
          </button>
        </>
      }
    >
      <InlineError text={failed} />
      <p className={`text-[14px] font-medium ${failed ? 'mt-3' : ''}`}>确定退出「{name}」吗？</p>
      <ul className="mt-3 flex flex-col gap-2 text-[12.5px] leading-relaxed text-[var(--mute)]">
        <li className="flex gap-2">
          <Icon name="check" size={14} stroke={2.2} className="mt-[3px] shrink-0 text-[var(--tide)]" />
          退出后为访客，仍可使用基础文案生成
        </li>
        <li className="flex gap-2">
          <Icon name="lock" size={14} className="mt-[3px] shrink-0 text-[#9a6b2a]" />
          AI 图片生成与营销解决方案需要重新登录
        </li>
        <li className="flex gap-2">
          <Icon name="database" size={14} className="mt-[3px] shrink-0 text-[var(--tide)]" />
          资料与偏好仍保存在本浏览器，再次登录即可恢复
        </li>
      </ul>
    </Modal05F>
  )
}

/* ---------------- 升级会员 ---------------- */

export function UpgradeDialog05F({ tier, onClose, feedback }: { tier: Tier05F; onClose: () => void; feedback: Feedback05F }) {
  const uid = useId()
  const [plan, setPlan] = useState<PlanId05F>('year')
  const [failed, setFailed] = useState('')
  const { busy, run, cancel } = useRun05F(1200)
  const p = plans05F.find((x) => x.id === plan) ?? plans05F[0]
  const close = () => {
    if (busy) cancel()
    feedback(busy ? '已取消开通请求，未产生任何扣费，会员身份未变化' : '已取消开通，会员身份未变化', 'info')
    onClose()
  }
  const go = () => {
    setFailed('')
    run(
      () => {
        if (!accountActions05F.upgrade()) { setFailed(STORAGE_FAILURE); return }
        feedback(`已开通专业版会员（模拟，${p.name}，未产生任何扣费）· 营销解决方案已解锁`, 'success')
        onClose()
      },
      () => {
        const msg = '开通失败（模拟）：支付通道无响应，未产生任何扣费，请重试。'
        setFailed(msg)
        feedback(msg, 'error')
      },
    )
  }
  return (
    <Modal05F
      title="升级专业版会员"
      meta={<span className="p02-mock">模拟开通</span>}
      width={580}
      onClose={close}
      footer={
        <>
          <span className="flex items-center gap-1.5 text-[11.5px] text-[#7a5410]">
            <Icon name="lock" size={12} />
            不接入真实支付，不会产生任何扣费
          </span>
          <span className="ml-auto" />
          <button type="button" className="c05-outline" onClick={close}>
            {busy ? '取消开通' : '取消'}
          </button>
          <button type="button" className="p02-btn p02-btn-sand min-w-[150px]" disabled={busy} onClick={go}>
            {busy ? <Spinner05F /> : <Icon name="crown" size={14} stroke={2} />}
            {busy ? '开通中…' : `模拟开通 · ${p.price}${p.per}（示例）`}
          </button>
        </>
      }
    >
      <InlineError text={failed} />
      <p className={`text-[12.5px] leading-relaxed text-[var(--mute)] ${failed ? 'mt-3' : ''}`}>
        当前身份：{tierMeta05F[tier].label}。以下价格与权益均为<b className="font-semibold text-[#7a5410]">示例</b>，仅用于原型演示，不代表正式定价。
      </p>
      <div role="radiogroup" aria-label="选择会员套餐（示例）" className="mt-3 grid grid-cols-2 gap-3">
        {plans05F.map((o) => (
          <label key={o.id} className="p05-plan-opt" data-on={plan === o.id}>
            <input type="radio" name={`${uid}plan`} className="sr-only" checked={plan === o.id} disabled={busy} onChange={() => setPlan(o.id)} />
            <span className="flex items-center gap-1.5">
              <b className="text-[13.5px] font-semibold">{o.name}</b>
              {o.tag && <span className="p05-pill">{o.tag}</span>}
              <span className="ml-auto">
                <Sample05F />
              </span>
            </span>
            <span className="mt-2 flex items-baseline gap-0.5">
              <span className="serif text-[26px] font-bold leading-none">{o.price}</span>
              <span className="text-[12px] text-[var(--mute)]">{o.per}</span>
            </span>
            <span className="mt-1.5 text-[11.5px] text-[var(--mute)]">{o.note}（示例）</span>
          </label>
        ))}
      </div>
      <h3 className="mt-4 flex items-center gap-2 text-[12.5px] font-medium">
        专业版包含
        <Sample05F />
      </h3>
      <ul className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12.5px]">
        {benefits05F
          .filter((b) => b.values.member !== false)
          .map((b) => (
            <li key={b.name} className="flex items-center gap-1.5">
              <Icon name="check" size={13} stroke={2.4} className="shrink-0 text-[var(--tide)]" />
              {b.name}
              {typeof b.values.member === 'string' && <span className="truncate text-[var(--mute)]">· {b.values.member}</span>}
            </li>
          ))}
      </ul>
    </Modal05F>
  )
}

/* ---------------- 权限不足 / 额度用完 ---------------- */

export function DeniedDialog05F({
  gate,
  reason,
  tier,
  onClose,
  onAuth,
  onUpgrade,
}: {
  gate: Gate05F
  reason: 'tier' | 'quota'
  tier: Tier05F
  onClose: () => void
  onAuth: (mode: 'login' | 'register') => void
  onUpgrade: () => void
}) {
  const g = gateById05F[gate]
  const need = minTier05F(gate)
  const q = g.quota[tier]
  const quota = reason === 'quota' && !!q
  const text = quota
    ? tier === 'guest'
      ? `访客${q.period}可用 ${q.limit} ${q.unit}（示例），已全部用完，${resetText05F(q)}。注册免费账户可获得更多额度。`
      : tier === 'free'
        ? `注册用户${q.period}可用 ${q.limit} ${q.unit}（示例），已全部用完，${resetText05F(q)}。升级会员可获得更高额度。`
        : `本月 ${q.limit.toLocaleString('zh-CN')} ${q.unit}（示例）已全部用完，${resetText05F(q)}。`
    : tier === 'guest' && need === 'free'
      ? `当前为访客。登录或免费注册后即可使用「${g.name}」；基础文案生成无需登录。`
      : tier === 'guest'
        ? `「${g.name}」为付费会员功能。请先登录，再升级专业版会员。`
        : `「${g.name}」为付费会员功能，升级专业版会员后即可使用。`
  return (
    <Modal05F
      title={quota ? '额度已用完' : '权限不足'}
      meta={<span className="c05-meta">模拟权限检查</span>}
      width={480}
      onClose={onClose}
      footer={
        <>
          <span className="text-[11.5px] text-[var(--faint)]">不构成真实权限验证</span>
          <span className="ml-auto" />
          <button type="button" className="c05-outline" onClick={onClose}>
            {quota && tier === 'member' ? '知道了' : '暂不'}
          </button>
          {tier === 'guest' && (need === 'free' || quota) && (
            <button type="button" className="p04-act h-[32px]" onClick={() => onAuth('register')}>
              免费注册
            </button>
          )}
          {tier === 'guest' && (
            <button type="button" className="p02-btn" onClick={() => onAuth('login')}>
              登录
            </button>
          )}
          {tier === 'free' && (
            <button type="button" className="p02-btn p02-btn-sand" onClick={onUpgrade}>
              <Icon name="crown" size={14} stroke={2} />
              升级会员
            </button>
          )}
        </>
      }
    >
      <div className="flex gap-3">
        <span className="p05-ic size-[40px] rounded-full" data-tone="sand">
          <Icon name={quota ? 'clock' : 'lock'} size={19} />
        </span>
        <div className="min-w-0">
          <p className="text-[14px] font-medium">{quota ? `「${g.name}」${q.period}额度已用完` : `「${g.name}」需要${tierMeta05F[need].label}及以上身份`}</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-[var(--mute)]">{text}</p>
        </div>
      </div>
      <table className="p05-table mt-4 rounded-[10px] bg-[var(--paper)]">
        <caption className="sr-only">「{g.name}」各身份额度（示例）</caption>
        <tbody>
          {tiers05F.map((t) => {
            const tq = g.quota[t]
            return (
              <tr key={t}>
                <th scope="row" className="w-[42%] font-normal" data-cur={t === tier}>
                  <span className="flex items-center gap-2">
                    <span className="p05-tier" data-tier={t}>
                      {tierMeta05F[t].label}
                    </span>
                    {t === tier && <span className="text-[11px] text-[var(--tide)]">当前</span>}
                  </span>
                </th>
                <td data-cur={t === tier}>
                  {tq ? (
                    <span className="flex items-center gap-1.5">
                      {tq.period} {tq.limit.toLocaleString('zh-CN')} {tq.unit}
                      <Sample05F />
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-[var(--faint)]">
                      <Icon name="lock" size={12} />
                      不可用
                    </span>
                  )}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </Modal05F>
  )
}

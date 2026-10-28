import { serviceMode05F } from '../../shared/service05f'
import { quotaFor05F as legacyQuota05F } from './account05f'
import DemoLogin05F from './DemoLogin05F'
import {Modal05F} from './Dialogs05F'
import {runDemo05F,useDemoRevision05F,useDemoUsage05F} from './demoExecutionUI05f'
import {StudioResults05F} from './studio/StudioServicePanels05F'
import type {Job05F} from './generationService05f'
import DemoControls05F from './DemoControls05F'
import {demoPresentation05F,useDemoAccount05F,demoName05F,demoQuota05F,type DemoAccount05F} from './demoAccount05f'
const quotaFor05F=(acc:AccountState,gate:Gate05F)=>'demoTier' in acc?demoQuota05F(acc as DemoAccount05F,gate):legacyQuota05F(acc,gate)
const identityName=(acc:AccountState)=>'demoTier' in acc?demoName05F((acc as DemoAccount05F).demoTier):tierMeta05F[acc.tier].plan
import { useStorageNotices } from '../../shared/useStorageNotices'
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import Icon from '../../shared/Icon'
import { useMotion } from '../../shared/motion'
import type { AccountSection } from '../../app/router'
import { Mock05F } from './Dialogs05F'
import { LibToast05F, useToast05F } from './LibraryParts05F'
import Shell05F from './Shell05F'
import {
  MEMBER_UNTIL,
  membershipUntil05F,
  benefits05F,
  fmtQuota05F,
  gateById05F,
  gates05F,
  minTier05F,
  resetText05F,
  tierMeta05F,
  tiers05F,
  type Gate05F,
  type Tier05F,
} from './account05f'
import { accountActions05F, getAccount05F, useAccount05F, usePrefs05F, type Account05F as AccountState } from './accountStore05f'
import {
  AuthDialog05F,
  DeniedDialog05F,
  Glyph05F,
  LogoutDialog05F,
  ProfileDialog05F,
  Sample05F,
  Scene05F,
  Spinner05F,
  TierBadge05F,
  Todo05F,
  UpgradeDialog05F,
  type Feedback05F,
} from './AccountParts05F'
import { HelpSection05F, PrefsSection05F } from './AccountPanels05F'
import { playCue05F } from './sound05f'
import './analytics05f.css'
import './library05f.css'

const sections: { id: AccountSection; label: string; icon: string }[] = [
  { id: 'profile', label: '账户信息', icon: 'user' },
  { id: 'plan', label: '会员与权益', icon: 'crown' },
  { id: 'prefs', label: '系统偏好', icon: 'settings' },
  { id: 'help', label: '使用帮助', icon: 'help' },
]
const sectionHref = (s: AccountSection) => (s === 'profile' ? '#/fusion/account' : `#/fusion/account/${s}`)

type Dialog05 =
  | { kind: 'auth'; mode: 'login' | 'register' }
  | { kind: 'profile' }
  | { kind: 'logout' }
  | { kind: 'upgrade' }
  | { kind: 'denied'; gate: Gate05F; reason: 'tier' | 'quota' }
  | null
type Alert05 = { id: number; text: string; retry?: () => void }

let alertSeq = 0

/** P05 我的账户 — simulated account, membership, system preferences and help (local prototype only). */
export default function Account05F({ section,login=false }: { section: AccountSection;login?:boolean }) {
  const original=useDemoAccount05F(),usage=useDemoUsage05F()
  const acc={...original,usage:{...original.usage,[original.tier]:usage}}
  const demoRevision=useDemoRevision05F()
  const [mockResult,setMockResult]=useState<{gate:Gate05F;job:Job05F}|null>(null)
  const mockBusy=useRef(false)
  useEffect(()=>{setMockResult(null)},[demoRevision])
  const { toast, notify, clear } = useToast05F()
  const [dialog, setDialog] = useState<Dialog05>(null)
  const [alert, setAlert] = useState<Alert05 | null>(null)
  const [checking, setChecking] = useState<Gate05F | null>(null)
  const timer = useRef(0)
  useEffect(() => () => window.clearTimeout(timer.current), [])

  /** One place for feedback: the cue (if its switch is on) plus a toast, or the 严重错误 banner. */
  const feedback: Feedback05F = useCallback(
    (text, cue) => {
      playCue05F(cue)
      if (cue === 'error') setAlert({ id: ++alertSeq, text })
      else notify(text, cue === 'success' ? 'ok' : 'warn')
    },
    [notify],
  )
  useStorageNotices((message) => setAlert({ id: ++alertSeq, text: message }))
  const fail = (text: string, retry?: () => void) => {
    playCue05F('error')
    setAlert({ id: ++alertSeq, text, retry })
  }

  const simulate = (t: Tier05F) => {
    if (t === acc.tier) return
    if (!accountActions05F.simulate(t)) return
    feedback(`已切换为模拟身份「${tierMeta05F[t].label}」· 仅用于原型测试，不构成真实权限验证`, 'info')
  }
  const openUpgrade = () => {
    if(serviceMode05F) { feedback('会员购买尚未开放；四档展示待确认，当前权益以服务端为准', 'info'); return }
    if (acc.tier === 'guest') {
      feedback('升级会员需要先登录，请登录或注册', 'info')
      setDialog({ kind: 'auth', mode: 'login' })
    } else setDialog({ kind: 'upgrade' })
  }

  /** Simulated permission + quota check for one gated feature. */
  const tryGate = (gate: Gate05F) => {
    const g = gateById05F[gate]
    if(demoPresentation05F){
      if(mockBusy.current)return;mockBusy.current=true;setChecking(gate);setAlert(null)
      void runDemo05F(gate).then(job=>setMockResult({gate,job})).catch(e=>fail((e as Error).message)).finally(()=>{mockBusy.current=false;setChecking(null)})
      return
    }
    if (serviceMode05F) { feedback('服务端权益已显示；请在工作台发起生成，权限检查不扣额度', 'info'); return }
    setChecking(gate)
    setAlert(null)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setChecking(null)
      if (accountActions05F.takeFailure()) {
        fail(`权限检查失败（模拟）：网络异常，暂时无法使用「${g.name}」，额度未扣除。`, () => tryGate(gate))
        return
      }
      const a = getAccount05F()
      const q = quotaFor05F(a, g.id)
      if (!q) {
        playCue05F('info')
        setDialog({ kind: 'denied', gate, reason: 'tier' })
        return
      }
      const used = a.usage[a.tier][gate]
      if (used >= q.limit) {
        playCue05F('info')
        setDialog({ kind: 'denied', gate, reason: 'quota' })
        return
      }
      if (!accountActions05F.use(gate)) return
      const left = q.limit - used - 1
      const low = left / q.limit <= 0.2
      feedback(
        `权限检查通过 · 「${g.name}」已模拟使用 1 ${q.unit}，${q.period}剩余 ${left.toLocaleString('zh-CN')} ${q.unit}（示例）${low ? ' · 额度即将用完' : ''}`,
        low ? 'info' : 'success',
      )
    }, 650)
  }

  const cur = sections.find((s) => s.id === section) ?? sections[0]
  return (
    <Shell05F
      active="account"
      crumbs={['我的账户', cur.label]}
      status={
        <span className="c05-status">
          <span className="c05-dot" />
          {demoPresentation05F ? '本浏览器 · 演示身份' : serviceMode05F ? '服务端会话 · 账户资料' : '本浏览器保存 · 模拟账户'}
        </span>
      }
      actions={
        <a href="#/fusion" className="c05-outline">
          <Icon name="pen" size={14} />
          返回创作
        </a>
      }
    >
      <div className="p02-root p05-root relative flex h-full flex-col">
        <div className="flex items-end gap-4 px-6 pb-3 pt-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h1 className="serif text-[22px] font-bold leading-tight">我的账户</h1>
              <span className="c05-meta">P05 / ACCOUNT</span>
              <Mock05F />
            </div>
            <p className="mt-1 text-[12.5px] text-[var(--mute)]">{demoPresentation05F ? '登录、登出与付费仅切换本地演示；未实际付款，不改变真实服务账户。' : serviceMode05F ? '账户资料与权益来自服务端；提示音和动效偏好保留在浏览器。支付未开放。' : '账户资料、会员权益、提示音与动效偏好、使用帮助。不连接真实认证与支付服务。'}</p>
          </div>
          {demoPresentation05F ? (<DemoControls05F feedback={feedback} />) : (<div className="p05-sim ml-auto shrink-0">
            <span className="flex items-center gap-1 text-[11.5px] font-medium text-[var(--tide)]">
              <Icon name="sliders" size={13} />
              原型测试
            </span>
            <div className="p02-seg" role="radiogroup" aria-label="模拟身份（仅用于原型测试）">
              {tiers05F.map((t) => (
                <button key={t} type="button" role="radio" aria-checked={acc.tier === t} className="p02-seg-btn" data-on={acc.tier === t} onClick={() => simulate(t)}>
                  {tierMeta05F[t].label}
                </button>
              ))}
            </div>
            <label className="flex items-center gap-1.5 text-[12px] text-[var(--mute)]" title="下一次登录、注册、保存、开通、退出或权限检查会失败一次">
              <input
                type="checkbox"
                checked={acc.failNext}
                onChange={(e) => {
                  accountActions05F.setFailNext(e.target.checked)
                  if (e.target.checked) notify('已开启：下一次请求将模拟失败（只生效一次）', 'warn')
                }}
              />
              下次请求模拟失败
            </label>
            <button
              type="button"
              className="c05-ghost p04-hbtn h-[28px] px-2 text-[12px]"
              onClick={() => {
                if (!accountActions05F.reset()) return
                setAlert(null)
                notify('已恢复示例账户：林知夏 · 付费会员（偏好设置不变）')
              }}
            >
              <Icon name="refresh" size={13} />
              重置账户
            </button>
          </div>)}
        </div>

        <div className="flex items-center gap-6 border-b border-[var(--line)] px-6">
          <nav aria-label="账户分区" className="flex gap-6">
            {sections.map((s) => (
              <a key={s.id} href={sectionHref(s.id)} aria-current={section === s.id ? 'page' : undefined} className="p04-tab" data-on={section === s.id}>
                <Icon name={s.icon} size={14} />
                {s.label}
              </a>
            ))}
          </nav>
          <span className="ml-auto flex items-center gap-1.5 text-[11.5px] text-[var(--faint)]">
            <Icon name="database" size={13} />
            {demoPresentation05F ? '演示身份仅在本浏览器保存 · 不跨设备同步' : serviceMode05F ? '登录账户资料保存于服务端；浏览器偏好在本机保留' : '账户与偏好保存在本浏览器（localStorage），切换页面与刷新后保留'}
          </span>
        </div>

        <div className="flex min-h-0 flex-1">
          <IdentityColumn acc={acc} onDialog={setDialog} onUpgrade={openUpgrade} />
          <div className="p02-scroll min-w-0 flex-1 overflow-y-auto px-6 py-5">
            {alert && (
              <div key={alert.id} className="p05-alert p02-in mb-4" role="alert">
                <span className="p05-alert-ic">
                  <Icon name="x" size={13} stroke={2.6} />
                </span>
                <span className="flex-1">
                  <b className="font-semibold">严重错误</b> · {alert.text}
                </span>
                {alert.retry && (
                  <button
                    type="button"
                    className="p04-act"
                    onClick={() => {
                      const r = alert.retry
                      setAlert(null)
                      r?.()
                    }}
                  >
                    <Icon name="refresh" size={13} />
                    重试
                  </button>
                )}
                <button type="button" className="c05-icon-btn hover:bg-[#f8e2d8]" aria-label="关闭错误提示" onClick={() => setAlert(null)}>
                  <Icon name="x" size={15} />
                </button>
              </div>
            )}
            {login && <DemoLogin05F />}
            {!login && section === 'profile' && <ProfileSection acc={acc} onDialog={setDialog} onUpgrade={openUpgrade} />}
            {section === 'plan' && <PlanSection acc={acc} checking={checking} onTry={tryGate} onUpgrade={openUpgrade} onDialog={setDialog} />}
            {section === 'prefs' && <PrefsSection05F feedback={feedback} notify={notify} />}
            {section === 'help' && <HelpSection05F />}
          </div>
        </div>

        <LibToast05F toast={toast} onClose={clear} className="bottom-6 left-1/2 w-[560px] -translate-x-1/2" />

        {mockResult&&<Modal05F title="免费 Mock 交付 · 未调用真实模型" width={680} onClose={()=>setMockResult(null)} footer={<button className="p04-act" onClick={()=>setMockResult(null)}>关闭结果</button>}>
          {mockResult.gate==='solution'?<div><h3>Mock 营销方案</h3>{mockResult.job.outputs.map((x,i)=><p key={i}>{x.strategies?.map((v:any)=>v.title+'：'+v.actions.join('；')).join('；')}</p>)}<p>固定假结果，仅验证会员演示操作；非真实 AI 建议。</p></div>:<StudioResults05F mock copy={mockResult.gate==='copy'?mockResult.job:undefined} image={mockResult.gate==='image'?mockResult.job:undefined}/>}
        </Modal05F>}
        {!demoPresentation05F && dialog?.kind === 'auth'  && (
          <AuthDialog05F initial={dialog.mode} savedName={acc.profile.nickname} savedTier={acc.savedTier} onClose={() => setDialog(null)} feedback={feedback} />
        )}
        {!demoPresentation05F && dialog?.kind === 'profile' && <ProfileDialog05F profile={acc.profile} onClose={() => setDialog(null)} feedback={feedback} />}
        {!demoPresentation05F && dialog?.kind === 'logout' && <LogoutDialog05F name={acc.profile.nickname} onClose={() => setDialog(null)} feedback={feedback} />}
        {!demoPresentation05F && dialog?.kind === 'upgrade' && <UpgradeDialog05F tier={acc.tier} onClose={() => setDialog(null)} feedback={feedback} />}
        {!demoPresentation05F && dialog?.kind === 'denied' && (
          <DeniedDialog05F
            gate={dialog.gate}
            reason={dialog.reason}
            tier={acc.tier}
            onClose={() => setDialog(null)}
            onAuth={(mode) => setDialog({ kind: 'auth', mode })}
            onUpgrade={() => setDialog({ kind: 'upgrade' })}
          />
        )}
      </div>
    </Shell05F>
  )
}

type Common = { acc: AccountState; onDialog: (d: Dialog05) => void; onUpgrade: () => void }

/* ---------------- left column ---------------- */

function IdentityColumn({ acc, onDialog, onUpgrade }: Common) {
  const { tier, profile } = acc
  const guest = tier === 'guest'
  const prefs = usePrefs05F()
  const motion = useMotion()
  return (
    <aside aria-label="账户概览" className="p02-scroll flex w-[328px] shrink-0 flex-col gap-3 overflow-y-auto border-r border-[var(--line)] bg-[var(--paper)] p-4">
      <section className="p05-card overflow-hidden" aria-label="账户身份">
        <div className="relative h-[104px]">
          <Scene05F className="absolute inset-0 h-full w-full" />
        </div>
        <div className="px-4 pb-4">
          <div className="-mt-8 flex items-end gap-2">
            <span className="p05-avatar relative" data-tier={tier} aria-hidden="true">
              {guest ? <Icon name="user" size={26} /> : profile.nickname.slice(0, 1)}
            </span>
            <span className="mb-1 ml-auto">
              <TierBadge05F tier={tier} />
            </span>
          </div>
          <h2 className="serif mt-2 truncate text-[18px] font-semibold leading-snug">{guest ? '访客' : profile.nickname}</h2>
          <p className="mt-0.5 truncate text-[12px] text-[var(--mute)]">
            {guest ? tierMeta05F.guest.note : [profile.role, profile.brand].filter(Boolean).join(' · ') || '尚未填写身份与品牌'}
          </p>
          {!demoPresentation05F && !guest && (
            <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-[var(--faint)]">
              <Icon name="mail" size={12} className="shrink-0" />
              <span className="truncate">{profile.contact}</span>
              <span className="ml-auto shrink-0 font-mono">自 {acc.since}</span>
            </p>
          )}
          {demoPresentation05F ? (<p className="mt-3 text-[12px] text-[var(--mute)]">请使用右上方三个演示按钮；真实认证延期。</p>) : (<div className="mt-3 flex gap-2">
            {guest ? (
              <>
                <button type="button" className="p02-btn flex-1" onClick={() => onDialog({ kind: 'auth', mode: 'login' })}>
                  登录
                </button>
                <button type="button" className="p04-act h-[32px] flex-1" onClick={() => onDialog({ kind: 'auth', mode: 'register' })}>
                  注册
                </button>
              </>
            ) : (
              <>
                <button type="button" className="p04-act flex-1" onClick={() => onDialog({ kind: 'profile' })}>
                  <Icon name="pen" size={13} />
                  编辑资料
                </button>
                <button type="button" className="p04-act flex-1" data-danger="true" onClick={() => onDialog({ kind: 'logout' })}>
                  <Glyph05F name="logout" size={14} />
                  退出登录
                </button>
              </>
            )}
          </div>)}
        </div>
      </section>

      <section className="p05-card p-4" aria-labelledby="p05-quota">
        <div className="p05-card-h">
          <h2 id="p05-quota" className="p05-card-t">
            本期额度
          </h2>
          <Sample05F server={!demoPresentation05F && serviceMode05F} />
          <a href={sectionHref('plan')} className="ml-auto text-[12px] text-[var(--tide)] hover:underline">
            查看权益
          </a>
        </div>
        <div className="mt-3 flex flex-col gap-3">
          {gates05F.map((g) => (
            <QuotaLine key={g.id} gate={g.id} acc={acc} />
          ))}
        </div>
        {demoPresentation05F ? <p className="mt-3 text-[11.5px] text-[var(--mute)]">{identityName(acc)} · 演示额度，未实际付款</p> : (tier === 'member' ? (
          <p className="mt-3 flex items-center gap-1.5 rounded-[8px] bg-[#fbf1d8] px-2.5 py-2 text-[11.5px] text-[#7a5410]">
            <Icon name="crown" size={13} stroke={2} />
            {serviceMode05F ? `${tierMeta05F.member.plan} · ${membershipUntil05F()}` : <>专业版 · 有效期至 {MEMBER_UNTIL}（示例）</>}
          </p>
        ) : (
          <button type="button" className="p02-btn p02-btn-sand mt-3 w-full" onClick={onUpgrade}>
            <Icon name="crown" size={14} stroke={2} />
            升级会员，解锁营销解决方案
          </button>
        ))}
      </section>

      <section className="p05-card p-4" aria-labelledby="p05-glance">
        <div className="p05-card-h">
          <h2 id="p05-glance" className="p05-card-t">
            偏好速览
          </h2>
          <a href={sectionHref('prefs')} className="ml-auto text-[12px] text-[var(--tide)] hover:underline">
            去设置
          </a>
        </div>
        <ul className="mt-2 grid grid-cols-2 gap-2 text-[12px]">
          <Glance icon={<Glyph05F name={prefs.sound ? 'sound' : 'mute'} size={14} />} label="提示音" on={prefs.sound} />
          <Glance icon={<Glyph05F name="motion" size={14} />} label="页面动效" on={motion.enabled} />
          <Glance icon={<Glyph05F name="wave" size={14} />} label="动态背景" on={motion.enabled && prefs.bg} />
          <Glance icon={<Glyph05F name="system" size={14} />} label="跟随系统" on={motion.userChoice === null} />
          <Glance icon={<Glyph05F name="fish" size={14} />} label="动物装饰" on={motion.enabled && prefs.fauna} />
          <Glance icon={<Glyph05F name="leaf" size={14} />} label="植物装饰" on={motion.enabled && prefs.flora} />
        </ul>
      </section>
    </aside>
  )
}

function Glance({ icon, label, on }: { icon: ReactNode; label: string; on: boolean }) {
  return (
    <li className="flex items-center gap-1.5 rounded-[8px] bg-[var(--paper)] px-2.5 py-2 ring-1 ring-[var(--line-2)]">
      <span className={on ? 'text-[var(--tide)]' : 'text-[var(--faint)]'}>{icon}</span>
      <span className="text-[var(--mute)]">{label}</span>
      <span className={`ml-auto text-[11.5px] font-medium ${on ? 'text-[var(--tide)]' : 'text-[var(--faint)]'}`}>{on ? '开' : '关'}</span>
    </li>
  )
}

function QuotaLine({ gate, acc }: { gate: Gate05F; acc: AccountState }) {
  const g = gateById05F[gate]
  const q = quotaFor05F(acc, g.id)
  const used = acc.usage[acc.tier][gate]
  const pct = q ? Math.min(100, (used / q.limit) * 100) : 0
  return (
    <div>
      <div className="flex items-center gap-1.5 text-[12.5px]">
        <Icon name={g.icon} size={13} className={q ? 'text-[var(--tide)]' : 'text-[var(--faint)]'} />
        <span className={q ? '' : 'text-[var(--mute)]'}>{g.name}</span>
        {q ? (
          <span className="ml-auto font-mono text-[11.5px] text-[var(--mute)]">
            {acc.server ? `剩余 ${acc.server.gates[gate].remaining.toLocaleString('zh-CN')}` : used.toLocaleString('zh-CN')} / {q.limit.toLocaleString('zh-CN')}
            <span className="ml-1 font-sans text-[var(--faint)]">{q.period}</span>
          </span>
        ) : (
          <span className="ml-auto flex items-center gap-1 text-[11.5px] text-[var(--faint)]">
            <Icon name="lock" size={11} />
            {demoPresentation05F ? '付费档位演示' : minTier05F(gate) === 'free' ? '登录后可用' : '会员可用'}
          </span>
        )}
      </div>
      {q && (
        <div
          title={q.resetAt ? resetText05F(q) : undefined}
          className="p05-bar mt-1.5"
          data-level={pct >= 100 ? 'full' : pct >= 80 ? 'high' : 'ok'}
          role="progressbar"
          aria-label={`${g.name}已用`}
          aria-valuenow={used}
          aria-valuemin={0}
          aria-valuemax={q.limit}
        >
          <span style={{ width: `${pct}%` }} />
        </div>
      )}
    </div>
  )
}

/* ---------------- 账户信息 ---------------- */

function ProfileSection({ acc, onDialog, onUpgrade }: Common) {
  const { tier, profile } = acc
  const guest = tier === 'guest'
  const rows: [string, string][] = [
    ['昵称', profile.nickname],
    ['手机号或邮箱', profile.contact],
    ['身份 / 职位', profile.role || '未填写'],
    ['所属品牌', profile.brand || '未填写'],
    ['注册时间', acc.since],
    ['当前身份', tierMeta05F[tier].label],
  ]
  return (
    <div className="grid grid-cols-[1fr_340px] items-start gap-4">
      <section className="p05-card p-5" aria-labelledby="p05-basic">
        <div className="p05-card-h">
          <h2 id="p05-basic" className="p05-card-t">
            基本资料
          </h2>
          {!demoPresentation05F && !guest && (
            <button type="button" className="p04-act ml-auto" onClick={() => onDialog({ kind: 'profile' })}>
              <Icon name="pen" size={13} />
              编辑资料
            </button>
          )}
        </div>
        {guest ? (
          <div className="p04-empty">
            <span className="p04-empty-ic">
              <Icon name="user" size={20} />
            </span>
            <p className="text-[14px] font-medium">演示身份与历史资料</p>
            <p className="max-w-[380px] text-[12.5px] leading-relaxed text-[var(--mute)]">历史资料保留，正式注册、认证和资料编辑在当前展示流程中延期。</p>
            {demoPresentation05F ? (<p className="mt-2 text-[12px] text-[var(--mute)]">右上方「登录」仅演示免费身份；无需邮箱或密码。</p>) : (<div className="mt-2 flex gap-2">
              <button type="button" className="p02-btn" onClick={() => onDialog({ kind: 'auth', mode: 'login' })}>
                登录
              </button>
              <button type="button" className="p04-act h-[32px]" onClick={() => onDialog({ kind: 'auth', mode: 'register' })}>
                注册新账户
              </button>
            </div>)}
          </div>
        ) : (
          <>
            <dl className="mt-4 grid grid-cols-2 gap-x-8 gap-y-4">
              {rows.map(([k, val]) => (
                <div key={k} className="min-w-0">
                  <dt className="text-[11.5px] text-[var(--faint)]">{k}</dt>
                  <dd className={`mt-1 truncate text-[13.5px] ${val === '未填写' ? 'text-[var(--faint)]' : ''}`}>{val}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-4 border-t border-[var(--line-2)] pt-3">
              <p className="text-[11.5px] text-[var(--faint)]">个人简介</p>
              <p className={`mt-1 text-[13px] leading-relaxed ${profile.bio ? '' : 'text-[var(--faint)]'}`}>{profile.bio || '还没有填写简介'}</p>
            </div>
          </>
        )}
      </section>

      <section className="p05-card p-5" aria-labelledby="p05-status">
        <h2 id="p05-status" className="p05-card-t">
          账户状态
        </h2>
        <ol className="mt-3 flex flex-col">
          {tiers05F.map((t, i) => {
            const on = t === tier
            const passed = tiers05F.indexOf(tier) > i
            return (
              <li key={t} className="relative flex gap-3 pb-4 last:pb-0">
                {i < tiers05F.length - 1 && <span className="absolute left-[11px] top-6 h-[calc(100%-20px)] w-px bg-[var(--line)]" aria-hidden="true" />}
                <span
                  className={`flex size-[23px] shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold ${
                    on
                      ? 'border-[var(--tide)] bg-[var(--tide)] text-white'
                      : passed
                        ? 'border-[var(--crest)] bg-[rgba(47,179,163,.14)] text-[var(--tide)]'
                        : 'border-[var(--line)] bg-white text-[var(--faint)]'
                  }`}
                >
                  {passed ? <Icon name="check" size={12} stroke={2.6} /> : i + 1}
                </span>
                <div className="min-w-0">
                  <p className={`flex items-center gap-2 text-[13px] ${on ? 'font-semibold' : ''}`}>
                    {demoPresentation05F ? (t==='guest'?'访客演示':t==='free'?'注册免费演示':tier==='member'?identityName(acc)+'演示':'付费档位演示') : tierMeta05F[t].label}
                    {on && <span className="text-[11px] font-normal text-[var(--tide)]">当前</span>}
                  </p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-[var(--mute)]">{demoPresentation05F ? (t==='guest'?'文案 2 篇/天；不代表实际服务权益':t==='free'?'文案 30 篇/月；不创建真实注册账户':'需在会员方案页明确选档，再点击付费；未实际付款') : tierMeta05F[t].note}</p>
                </div>
              </li>
            )
          })}
        </ol>
        {demoPresentation05F ? (<p className="mt-4 text-[12px] text-[var(--mute)]">演示身份不构成真实账户认证或付费权益。</p>) : (<div className="mt-4 flex gap-2">
          {tier === 'guest' && (
            <button type="button" className="p02-btn flex-1" onClick={() => onDialog({ kind: 'auth', mode: 'register' })}>
              免费注册
            </button>
          )}
          {tier === 'free' && (
            <button type="button" className="p02-btn p02-btn-sand flex-1" onClick={onUpgrade}>
              <Icon name="crown" size={14} stroke={2} />
              升级会员
            </button>
          )}
          {tier === 'member' && (
            <a href={sectionHref('plan')} className="p04-act flex-1">
              查看会员权益
            </a>
          )}
        </div>)}
      </section>

      <section className="p05-card col-span-2 p-5" aria-labelledby="p05-security">
        <div className="p05-card-h">
          <h2 id="p05-security" className="p05-card-t">
            登录与安全
          </h2>
          <span className="p02-mock">模拟</span>
        </div>
        <div className="mt-3 grid grid-cols-4 gap-3">
          <SecurityItem icon="lock" title="登录方式" value={demoPresentation05F ? '仅本地演示 · 未认证' : guest ? '未登录' : '手机号 / 邮箱 + 密码'} />
          <SecurityItem icon="globe" title="当前设备" value={guest ? '—' : '本浏览器 · 当前在线'} />
          <SecurityItem icon="share2" title="第三方登录" value={<Todo05F>微信 / Apple 待完善</Todo05F>} />
          <SecurityItem icon="keyboard" title="修改密码 · 注销账户" value={<Todo05F />} />
        </div>
        <p className="mt-3 text-[11.5px] text-[var(--faint)]">{demoPresentation05F ? '三个按钮不连接认证或支付接口，不改变服务端身份、额度和数据。' : serviceMode05F ? '登录由服务端验证；身份模拟与重置不会改变服务端权益。邮箱验证、找回密码和注销尚未实现。' : '账户数据仅用于原型演示，不连接真实认证系统；「原型测试」中的身份切换只用于测试，不构成真实权限验证。'}</p>
      </section>
    </div>
  )
}

function SecurityItem({ icon, title, value }: { icon: string; title: string; value: ReactNode }) {
  return (
    <div className="flex items-start gap-2.5 rounded-[10px] bg-[var(--paper)] p-3 ring-1 ring-[var(--line-2)]">
      <span className="p05-ic">
        <Icon name={icon} size={15} />
      </span>
      <div className="min-w-0">
        <p className="text-[11.5px] text-[var(--faint)]">{title}</p>
        <div className="mt-1 text-[12.5px]">{value}</div>
      </div>
    </div>
  )
}

/* ---------------- 会员与权益 ---------------- */

type Reminder = { key: string; text: string; tone: 'warn' | 'info'; action?: 'upgrade' | 'auth' }

/** 会员提醒: low / used-up quota, expiry, and the next step for the current identity. */
function remindersOf(acc: AccountState): Reminder[] {
  const out: Reminder[] = []
  const next = acc.tier === 'guest' ? 'auth' : acc.tier === 'free' ? 'upgrade' : undefined
  for (const g of gates05F) {
    const q = quotaFor05F(acc, g.id)
    if (!q) continue
    const left = q.limit - acc.usage[acc.tier][g.id]
    if (left <= 0) out.push({ key: `${g.id}-0`, tone: 'warn', text: `「${g.name}」${q.period}额度已用完，${resetText05F(q)}（示例）`, action: next })
    else if (left / q.limit <= 0.2) out.push({ key: `${g.id}-${left}`, tone: 'warn', text: `「${g.name}」${q.period}仅剩 ${left.toLocaleString('zh-CN')} ${q.unit}（示例额度）`, action: next })
  }
  if (acc.tier === 'member' && !demoPresentation05F && !serviceMode05F) out.push({ key: 'expiry', tone: 'info', text: `专业版有效期至 ${MEMBER_UNTIL}（示例），到期前 7 天会再次提醒` })
  if (acc.tier === 'free' && !demoPresentation05F) out.push({ key: 'free', tone: 'info', text: '升级专业版可解锁营销解决方案，并提升图片生成额度（示例权益）', action: 'upgrade' })
  if (acc.tier === 'guest' && !demoPresentation05F) out.push({ key: 'guest', tone: 'info', text: serviceMode05F ? '免费注册后每月 30 份文案，图片与营销方案需要专业或商家档位' : '登录后可使用 AI 图片生成，并获得更多文案额度（示例）', action: 'auth' })
  return out
}

function PlanSection({ acc, checking, onTry, onUpgrade, onDialog }: Common & { checking: Gate05F | null; onTry: (g: Gate05F) => void }) {
  const { tier } = acc
  const [hidden, setHidden] = useState<string[]>([])
  const reminders = remindersOf(acc).filter((r) => !hidden.includes(`${tier}:${r.key}`))
  return (
    <div className="flex flex-col gap-4">
      <section
        className="p05-card flex items-center gap-5 overflow-hidden p-5"
        style={tier === 'member' ? { background: 'linear-gradient(100deg, #fff 55%, #fbf1d8)' } : undefined}
        aria-labelledby="p05-cur"
      >
        <span
          className={`flex size-12 shrink-0 items-center justify-center rounded-[12px] ${tier === 'member' ? 'bg-[var(--sand)] text-[#5a3d06]' : 'bg-[var(--foam)] text-[var(--tide)]'}`}
        >
          <Icon name={tier === 'member' ? 'crown' : 'user'} size={22} stroke={2} />
        </span>
        <div className="min-w-0">
          <p className="text-[12px] text-[var(--mute)]">当前会员身份</p>
          <h2 id="p05-cur" className="serif mt-0.5 flex items-center gap-2 text-[20px] font-bold">
            {tierMeta05F[tier].label}
            <span className="font-sans text-[12.5px] font-normal text-[var(--mute)]">· {identityName(acc)}</span>
          </h2>
          <p className="mt-0.5 text-[12.5px] text-[var(--mute)]">{demoPresentation05F ? '仅本浏览器演示，未实际付款；真实服务权限不变' : tierMeta05F[tier].note}</p>
        </div>
        {demoPresentation05F ? (<a href="#/fusion/plans" className="ml-auto text-[12px] text-[var(--tide)] hover:underline">选择演示会员方案</a>) : (<div className="ml-auto flex shrink-0 items-center gap-2">
          {tier === 'member' ? (
            <span className="text-[12px] text-[#7a5410]">{serviceMode05F ? membershipUntil05F() : <>有效期至 {MEMBER_UNTIL}（示例）</>}</span>
          ) : (
            <>
              {tier === 'guest' && (
                <button type="button" className="p04-act h-[32px]" onClick={() => onDialog({ kind: 'auth', mode: 'login' })}>
                  登录
                </button>
              )}
              <button type="button" className="p02-btn p02-btn-sand" onClick={onUpgrade}>
                <Icon name="crown" size={14} stroke={2} />
                升级会员
              </button>
            </>
          )}
        </div>)}
      </section>

      {reminders.length > 0 && (
        <section className="p05-card p-4" aria-labelledby="p05-remind">
          <div className="p05-card-h">
            <h2 id="p05-remind" className="p05-card-t">
              会员提醒
            </h2>
            <span className="c05-meta">{reminders.length}</span>
          </div>
          <ul className="mt-3 flex flex-col gap-2">
            {reminders.map((r) => (
              <li key={r.key} className="p05-remind" data-tone={r.tone}>
                <Icon name={r.tone === 'warn' ? 'clock' : 'bell'} size={14} className="shrink-0" />
                <span className="flex-1">{r.text}</span>
                {!demoPresentation05F && r.action === 'upgrade' && (
                  <button type="button" className="p04-act h-[26px] px-2 text-[12px]" onClick={onUpgrade}>
                    升级会员
                  </button>
                )}
                {!demoPresentation05F && r.action === 'auth' && (
                  <button type="button" className="p04-act h-[26px] px-2 text-[12px]" onClick={() => onDialog({ kind: 'auth', mode: 'login' })}>
                    登录
                  </button>
                )}
                <button
                  type="button"
                  className="c05-icon-btn size-[26px] hover:bg-[var(--line-2)]"
                  aria-label="不再提醒此条"
                  onClick={() => setHidden((h) => [...h, `${tier}:${r.key}`])}
                >
                  <Icon name="x" size={13} />
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="p05-card p-5" aria-labelledby="p05-try">
        <div className="p05-card-h">
          <h2 id="p05-try" className="p05-card-t">
            功能权限
          </h2>
          <span className="p02-mock">模拟权限检查</span>
          <span className="ml-auto text-[11.5px] text-[var(--faint)]">{demoPresentation05F ? '本地免费 Mock；不调用真实模型' : '点「试用」按当前身份检查权限与额度'}</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-3">
          {gates05F.map((g) => {
            const q = quotaFor05F(acc,g.id)
            const used = acc.usage[tier][g.id]
            const busy = checking === g.id
            return (
              <div key={g.id} className="p05-gate" data-state={q ? 'open' : 'locked'}>
                <div className="flex items-center gap-2">
                  <span className="p05-ic" data-tone={q ? undefined : 'mute'}>
                    <Icon name={g.icon} size={15} />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-medium">{g.name}</p>
                    <p className="truncate text-[11.5px] text-[var(--mute)]">{g.desc}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 text-[12px]">
                  {q ? (
                    <>
                      <Icon name="check" size={13} stroke={2.4} className="text-[var(--tide)]" />
                      <span>{fmtQuota05F(q)}</span>
                      <Sample05F />
                      <span className="ml-auto font-mono text-[11.5px] text-[var(--mute)]">已用 {used.toLocaleString('zh-CN')}</span>
                    </>
                  ) : (
                    <>
                      <Icon name="lock" size={13} className="text-[#9a6b2a]" />
                      <span className="text-[#9a6b2a]">需{demoPresentation05F ? '个人专业版或商家进阶版' : tierMeta05F[minTier05F(g.id)].label}</span>
                    </>
                  )}
                </div>
                {<button type="button" className="p04-act w-full" disabled={!!checking} onClick={() => onTry(g.id)}>
                  {busy ? <Spinner05F /> : <Icon name={q ? 'play' : 'lock'} size={13} />}
                  {busy ? '正在检查权限…' : demoPresentation05F?'试用（免费 Mock）':'试用'}
                </button>}
              </div>
            )
          })}
        </div>
        {demoPresentation05F ? (<p className="mt-3 text-[11.5px] text-[var(--faint)]">点击试用交付固定 Mock 结果，仅计本地演示用量；不扣真实权益。</p>) : (<div className="mt-3 flex items-center gap-2 text-[11.5px] text-[var(--faint)]">
          <span>试用会扣减当前身份的示例额度，用完后会出现额度提示。</span>
          <button type="button" className="c05-ghost p04-hbtn ml-auto h-[26px] px-2 text-[12px]" onClick={() => accountActions05F.resetUsage()}>
            <Icon name="refresh" size={12} />
            重置本身份额度
          </button>
        </div>)}
      </section>

      <section className="p05-card p-5" aria-labelledby="p05-compare">
        <div className="p05-card-h">
          <h2 id="p05-compare" className="p05-card-t">
            免费与付费会员对比
          </h2>
          <span className="ml-auto flex items-center gap-1.5 text-[11.5px] text-[#7a5410]">
            <Icon name="info" size={13} />
            {demoPresentation05F ? '四档价格与权益以既有会员方案页为准' : serviceMode05F ? '下表为旧版展示，四档结构待确认；实际额度见本期额度' : '权益、额度与价格均为示例，不代表正式定价'}
          </span>
        </div>
        {!demoPresentation05F && <table className="p05-table mt-2">
          <thead>
            <tr>
              <th scope="col" className="w-[26%]">
                功能
              </th>
              {tiers05F.map((t) => (
                <th key={t} scope="col" data-cur={t === tier}>
                  <span className="flex items-center gap-2">
                    <TierBadge05F tier={t} />
                    {t === tier && <span className="text-[11px] font-normal">当前</span>}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {benefits05F.map((b) => (
              <tr key={b.name}>
                <th scope="row" className="font-normal">
                  <span className="flex items-center gap-1.5">
                    {b.name}
                    {b.gated ? <span className="c05-meta">权限检查</span> : <span className="c05-meta">仅展示</span>}
                  </span>
                </th>
                {tiers05F.map((t) => {
                  const val = b.values[t]
                  return (
                    <td key={t} data-cur={t === tier}>
                      {val === true ? (
                        <span className="flex items-center gap-1 text-[var(--tide)]">
                          <Icon name="check" size={15} stroke={2.4} />
                          <span className="sr-only">可用</span>
                        </span>
                      ) : val === false ? (
                        <span className="flex items-center gap-1 text-[var(--faint)]">
                          <Icon name="x" size={14} />
                          <span className="sr-only">不可用</span>
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5">
                          {val}
                          <Sample05F />
                        </span>
                      )}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>}
        <p className="mt-3 text-[11.5px] leading-relaxed text-[var(--faint)]">
          {demoPresentation05F ? <a href="#/fusion/plans" className="text-[var(--tide)] hover:underline">查看四档会员方案 · 只选择演示档位，未实际付款</a> : '访客可直接使用基础文案生成；AI 图片生成、营销解决方案会先做模拟权限检查。标注「仅展示」的权益本原型未实际限制。会员价格见「升级会员」（示例），本阶段不接入真实支付。'}
        </p>
      </section>
    </div>
  )
}

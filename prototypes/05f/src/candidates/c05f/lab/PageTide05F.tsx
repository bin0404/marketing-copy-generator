import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import Artboard from '../../../shared/Artboard'
import Icon from '../../../shared/Icon'
import { useSvgId } from '../../../shared/motion'
import { brand, navItems, project, type NavId } from '../../../shared/content'
import { STAR06 } from '../../c06/theme06'
import Logo05F from '../Logo05F'
import { useLabMotion } from './labMotion05F'

/** Tide covers 0–334ms, holds to 426ms (page swaps at 380ms), recedes by 760ms. */
const SWAP_MS = 380
const TIDE_MS = 760
const RAIL_STEP = 60

const PAGES: Record<NavId, { code: string; url: string; title: string; crumbs: string[] }> = {
  create: { code: 'P01', url: 'yunbi.studio/create', title: '创作工作台', crumbs: [project.campaign, project.piece] },
  analytics: { code: 'P02', url: 'yunbi.studio/analytics', title: '营销分析', crumbs: ['营销分析', '全部平台'] },
  brand: { code: 'P03', url: 'yunbi.studio/brand', title: '品牌中心', crumbs: ['品牌中心', brand.name] },
  library: { code: 'P04', url: 'yunbi.studio/library', title: '作品库', crumbs: ['作品库', '全部作品'] },
  account: { code: 'P05', url: 'yunbi.studio/account', title: '我的账户', crumbs: ['我的账户', '个人资料'] },
}
const ORDER = navItems.map((n) => n.id) as NavId[]

/**
 * D2 · 潮汐换页. A lab-only shell (header + rail) around five static page sketches. Nothing here
 * links to, mounts or writes to the production pages: navigation is local state only.
 */
export default function PageTide05F() {
  const { level } = useLabMotion()
  const [page, setPage] = useState<NavId>('create')
  const [target, setTarget] = useState<NavId>('create')
  const [wave, setWave] = useState(0)
  const [fx, setFx] = useState<'none' | 'tide' | 'lite'>('none')
  const [tour, setTour] = useState(false)
  const timers = useRef<number[]>([])

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }
  useEffect(() => clear, [])
  // A tier change mid-tide lands on the target page at once.
  useEffect(() => {
    clear()
    setFx('none')
  }, [level])
  useEffect(() => {
    if (fx === 'none') setPage(target)
  }, [fx, target])

  // The rail and crumbs answer at once (state first); the page swaps while the tide covers it.
  const go = useCallback(
    (to: NavId) => {
      if (to === target) return
      setTarget(to)
      clear()
      if (level === 'full') {
        setWave((w) => w + 1)
        setFx('tide')
        timers.current.push(window.setTimeout(() => setPage(to), SWAP_MS))
        timers.current.push(window.setTimeout(() => setFx('none'), TIDE_MS))
      } else {
        setPage(to)
        setFx(level === 'lite' ? 'lite' : 'none')
      }
    },
    [level, target],
  )

  // Autoplay tour for reviewers: one page every 2.2s.
  useEffect(() => {
    if (!tour) return
    const t = window.setTimeout(() => go(ORDER[(ORDER.indexOf(target) + 1) % ORDER.length]), 2200)
    return () => window.clearTimeout(t)
  }, [tour, target, go])

  const idx = ORDER.indexOf(target)
  const busy = fx === 'tide'
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        {ORDER.map((id) => (
          <button key={id} type="button" onClick={() => go(id)} aria-pressed={target === id} className="mlab-pill">
            <span className="font-mono text-[11px] opacity-70">{PAGES[id].code}</span>
            {PAGES[id].title}
          </button>
        ))}
        <span aria-hidden="true" className="mx-1 h-5 w-px bg-[var(--pg-line)]" />
        <button type="button" className="mlab-pill" aria-pressed={tour} onClick={() => setTour((t) => !t)}>
          <Icon name={tour ? 'pause' : 'play'} size={13} />
          {tour ? '停止巡游' : '自动巡游 5 页'}
        </button>
        <span className="ml-auto text-[12.5px] text-[var(--pg-sub)]">画面内为示意页面，仅演示转场，不读写任何正式数据</span>
      </div>
      <Artboard
        tone="light"
        url={PAGES[target].url}
        title={`云笔工坊AI · ${PAGES[target].title}`}
        favicon={<Logo05F variant="mark" size={16} motion="none" />}
      >
        <div className="c05 c05f mlab-nav relative flex h-[900px] w-[1440px] flex-col overflow-hidden bg-[var(--foam)]" data-fx={fx}>
          <header className="flex h-[56px] shrink-0 items-center gap-4 border-b border-[var(--line)] bg-[var(--paper)] pl-[19px] pr-5">
            <Logo05F size={30} motion="hover" />
            <span aria-hidden="true" className="ml-1 h-6 w-px bg-[var(--line)]" />
            <div className="flex items-center gap-2 text-[13px]" aria-live="polite">
              {PAGES[target].crumbs.map((c, i) => (
                <span key={c} className="flex items-center gap-2">
                  {i > 0 && <Icon name="chevronRight" size={13} className="text-[var(--faint)]" />}
                  <span key={`${c}${wave}`} className={i === PAGES[target].crumbs.length - 1 ? 'mlab-crumb font-medium text-[var(--ink)]' : 'text-[var(--mute)]'}>
                    {c}
                  </span>
                </span>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-1.5">
              <span className="c05-icon-btn" aria-hidden="true">
                <Icon name="search" size={17} />
              </span>
              <span className="c05-icon-btn" aria-hidden="true">
                <Icon name="bell" size={17} />
              </span>
              <span className="c05-plan ml-1">
                <Icon name="crown" size={12} stroke={2} />
                会员
              </span>
              <button type="button" aria-label="我的账户" className="c05-avatar ml-2" onClick={() => go('account')}>
                林
              </button>
            </div>
          </header>
          <div className="flex min-h-0 flex-1">
            <nav aria-label="示意导航" className="relative flex w-[68px] shrink-0 flex-col items-center bg-[var(--abyss)] pb-5 pt-3">
              {/* M19 rail marker: one gliding tile replaces the per-item highlight, painted under the buttons. */}
              <span className="mlab-glide" style={{ transform: `translateY(${idx * RAIL_STEP}px)` }} aria-hidden="true">
                <i key={`${target}${wave}`} className="mlab-glide-tile" />
              </span>
              <div className="relative flex w-full flex-col items-center gap-1.5">
                {navItems.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    aria-label={n.label}
                    aria-current={n.id === target ? 'page' : undefined}
                    onClick={() => go(n.id)}
                    className="mlab-rail-btn"
                  >
                    <Icon name={n.icon} size={19} />
                    <span className="text-[10.5px] leading-none">{n.short}</span>
                  </button>
                ))}
              </div>
              <div className="mt-auto flex flex-col items-center gap-5 text-[#86a9a5]" aria-hidden="true">
                <Icon name="help" size={19} />
                <Icon name="settings" size={19} />
              </div>
            </nav>
            <div className="relative min-w-0 flex-1 overflow-hidden" inert={busy}>
              <div key={page} className="mlab-page h-full">
                <Sketch id={page} />
              </div>
            </div>
          </div>
          {busy && <TideBand05F key={wave} />}
        </div>
      </Artboard>
    </div>
  )
}

/* ---- Static page sketches: the confirmed layouts reduced to their blocks, so the tide has something to cover. ---- */
function Sketch({ id }: { id: NavId }) {
  if (id === 'analytics') return <AnalyticsSketch />
  if (id === 'brand') return <BrandSketch />
  if (id === 'library') return <LibrarySketch />
  if (id === 'account') return <AccountSketch />
  return <CreateSketch />
}

function Lines({ n, w = [100, 92, 96, 70] }: { n: number; w?: number[] }) {
  return (
    <div className="space-y-2.5">
      {Array.from({ length: n }, (_, i) => (
        <span key={i} className="block h-[7px] rounded-full bg-[var(--line-2)]" style={{ width: `${w[i % w.length]}%` }} />
      ))}
    </div>
  )
}

function PageHead({ title, sub, right }: { title: string; sub: string; right?: ReactNode }) {
  return (
    <div className="flex items-end justify-between">
      <div>
        <p className="c05-meta">{sub}</p>
        <h3 className="serif mt-1 text-[24px] font-bold">{title}</h3>
      </div>
      {right}
    </div>
  )
}

function CreateSketch() {
  const sats = [
    { name: '小红书', x: 150, y: 150 },
    { name: '抖音', x: 1010, y: 150 },
    { name: '朋友圈', x: 150, y: 520 },
    { name: '公众号', x: 1010, y: 520 },
  ]
  return (
    <div className="flex h-full">
      <div className="c05f-sea relative flex-1">
        <svg className="absolute inset-0" width="100%" height="100%" aria-hidden="true">
          <ellipse cx="50%" cy="50%" rx="40%" ry="34%" fill="none" stroke="#0E6E6A" strokeOpacity=".35" strokeDasharray="2 7" strokeLinecap="round" />
          <ellipse cx="50%" cy="50%" rx="45%" ry="39%" fill="none" stroke="#0E6E6A" strokeOpacity=".16" />
        </svg>
        <div className="c05-card absolute left-1/2 top-1/2 w-[420px] -translate-x-1/2 -translate-y-1/2 px-8 py-7 shadow-[0_24px_60px_-30px_rgba(6,43,47,.4)]">
          <p className="c05-meta">
            {project.campaign} · 母稿 · {project.version}
          </p>
          <h4 className="serif mt-2 text-[20px] font-bold leading-snug">秋天的第一口山野茶，是落叶的味道</h4>
          <div className="mt-5">
            <Lines n={7} />
          </div>
          <div className="mt-5 flex gap-1.5">
            <span className="c05-tag">#秋日茶事</span>
            <span className="c05-tag">#双11</span>
          </div>
        </div>
        {sats.map((s) => (
          <div key={s.name} className="c05-card absolute w-[180px] px-4 py-3.5" style={{ left: s.x, top: s.y }}>
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium">{s.name}</span>
              <Icon name="check" size={14} className="text-[var(--tide)]" />
            </div>
            <div className="mt-3">
              <Lines n={3} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function AnalyticsSketch() {
  const kpis = [
    ['曝光', '128.4 万', '+12.6%'],
    ['互动', '6.82 万', '+8.1%'],
    ['点击率', '4.73%', '+0.4pt'],
    ['成交', '¥ 31.2 万', '+18.9%'],
  ]
  return (
    <div className="h-full space-y-5 px-9 py-8">
      <PageHead title="营销分析" sub="近 7 天 · 全部平台" right={<span className="c05-tag">双11 预售期</span>} />
      <div className="grid grid-cols-4 gap-4">
        {kpis.map(([k, v, d]) => (
          <div key={k} className="c05-card px-5 py-4">
            <p className="text-[12.5px] text-[var(--mute)]">{k}</p>
            <p className="serif mt-2 text-[28px] font-bold leading-none">{v}</p>
            <p className="mono mt-2 text-[11.5px] text-[var(--tide)]">{d}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-[1.6fr_1fr] gap-4">
        <div className="c05-card px-6 py-5">
          <p className="text-[13px] font-medium">互动趋势</p>
          <svg className="mt-4" width="100%" height="300" viewBox="0 0 760 300" preserveAspectRatio="none" aria-hidden="true">
            {[60, 130, 200, 270].map((y) => (
              <path key={y} d={`M0 ${y}H760`} stroke="#E2EEEB" />
            ))}
            <path d="M0 230C80 210 120 240 190 190S320 120 380 150 520 90 600 70 700 60 760 40V300H0Z" fill="#2FB3A3" fillOpacity=".12" />
            <path d="M0 230C80 210 120 240 190 190S320 120 380 150 520 90 600 70 700 60 760 40" fill="none" stroke="#0E6E6A" strokeWidth="2.5" />
          </svg>
        </div>
        <div className="c05-card px-6 py-5">
          <p className="text-[13px] font-medium">发布日历</p>
          <div className="mt-4 grid grid-cols-7 gap-1.5">
            {Array.from({ length: 35 }, (_, i) => (
              <span key={i} className="aspect-square rounded-[5px]" style={{ background: ['#E6F2EF', '#BFE3DC', '#7CCBBE', '#2FB3A3', '#0E6E6A'][(i * 7 + 3) % 5] }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function BrandSketch() {
  return (
    <div className="flex h-full">
      <aside className="w-[280px] shrink-0 space-y-2 border-r border-[var(--line)] bg-[var(--paper)] px-5 py-7">
        <p className="c05-meta">品牌 · 3</p>
        {[brand.name, '山野茶事 · 礼盒线', '溪畔联名'].map((b, i) => (
          <div key={b} className={`rounded-[10px] px-4 py-3 ${i === 0 ? 'bg-[rgba(47,179,163,.12)]' : ''}`}>
            <p className="text-[13.5px] font-medium">{b}</p>
            <p className="c05-meta mt-1">{i === 0 ? '主品牌 · v3' : '子品牌 · v1'}</p>
          </div>
        ))}
      </aside>
      <div className="flex-1 space-y-5 px-9 py-8">
        <PageHead title={brand.name} sub="品牌中心 · 当前版本 v3" />
        <div className="grid grid-cols-[1fr_1.2fr] gap-4">
          <div className="c05-card grid place-items-center py-6">
            <svg width="300" height="280" viewBox="-150 -140 300 280" aria-hidden="true">
              {[1, 0.66, 0.33].map((k) => (
                <polygon key={k} points={[0, 1, 2, 3, 4].map((i) => `${Math.sin((i * 2 * Math.PI) / 5) * 110 * k},${-Math.cos((i * 2 * Math.PI) / 5) * 110 * k}`).join(' ')} fill="none" stroke="#CFE0DC" />
              ))}
              <polygon points="0,-88 82,-26 58,72 -64,80 -90,-30" fill="#2FB3A3" fillOpacity=".22" stroke="#0E6E6A" strokeWidth="2" />
            </svg>
          </div>
          <div className="c05-card space-y-4 px-6 py-5">
            <p className="text-[13px] font-medium">语气规则</p>
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="size-4 rounded-[4px] bg-[var(--crest)] opacity-70" />
                <span className="h-[7px] flex-1 rounded-full bg-[var(--line-2)]" style={{ maxWidth: `${88 - i * 9}%` }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function LibrarySketch() {
  return (
    <div className="h-full space-y-5 px-9 py-8">
      <PageHead
        title="作品库"
        sub={`全部作品 · ${project.drafts} 份草稿 · ${project.favorites} 收藏`}
        right={
          <div className="flex gap-1.5">
            {['全部', '小红书', '抖音', '公众号'].map((t, i) => (
              <span key={t} className={i === 0 ? 'c05-tag' : 'c05-tag-ghost'}>
                {t}
              </span>
            ))}
          </div>
        }
      />
      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="c05-card px-5 py-4">
            <div className="flex items-center justify-between">
              <span className="c05-meta">{['小红书', '抖音', '公众号', '朋友圈'][i % 4]}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
                <path d={STAR06} fill={i % 3 === 0 ? '#F2C46D' : 'none'} stroke={i % 3 === 0 ? '#062B2F' : '#8AA3A0'} strokeWidth="1.6" />
              </svg>
            </div>
            <p className="serif mt-2.5 text-[15px] font-bold leading-snug">{['秋天的第一口山野茶', '一盏茶的十一月', '双11 预售攻略', '山野礼盒开箱'][i % 4]}</p>
            <div className="mt-3">
              <Lines n={4} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function AccountSketch() {
  return (
    <div className="h-full space-y-5 px-9 py-8">
      <div className="c05-card overflow-hidden">
        <div className="relative h-[150px] bg-[linear-gradient(180deg,#BFE3DC,#E6F2EF)]">
          <svg className="absolute inset-x-0 bottom-0" width="100%" height="60" viewBox="0 0 1300 60" preserveAspectRatio="none" aria-hidden="true">
            <path d="M0 30q65-18 130 0t130 0 130 0 130 0 130 0 130 0 130 0 130 0 130 0 130 0V60H0Z" fill="#2FB3A3" fillOpacity=".45" />
            <path d="M0 42q65-14 130 0t130 0 130 0 130 0 130 0 130 0 130 0 130 0 130 0 130 0V60H0Z" fill="#0E6E6A" />
          </svg>
        </div>
        <div className="flex items-end gap-5 px-7 pb-6">
          <span className="-mt-9 grid size-[76px] place-items-center rounded-full border-4 border-white bg-[var(--tide)] text-[28px] font-bold text-white">林</span>
          <div className="pb-1">
            <p className="serif text-[22px] font-bold">林知夏</p>
            <p className="c05-meta mt-1">付费会员 · {brand.shop}</p>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-4">
        {['本月生成', '累计作品', '会员到期'].map((k, i) => (
          <div key={k} className="c05-card px-6 py-5">
            <p className="text-[12.5px] text-[var(--mute)]">{k}</p>
            <p className="serif mt-2 text-[26px] font-bold leading-none">{['412 篇', '1,286 篇', '2027/03/18'][i]}</p>
          </div>
        ))}
      </div>
      <div className="c05-card px-6 py-5">
        <p className="text-[13px] font-medium">个人资料</p>
        <div className="mt-4 grid grid-cols-2 gap-x-10 gap-y-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i}>
              <span className="block h-[7px] w-[30%] rounded-full bg-[var(--line)]" />
              <span className="mt-2 block h-9 rounded-[8px] border border-[var(--line)] bg-[var(--paper)]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ---- M18 tide band: 1812 × 844, swept across the 1372 × 844 content area ---- */
const BAND_W = 1812
const BAND_H = 844
const LEAD = 1690
const TRAIL = 122

/** A scalloped vertical shoreline at x, top → bottom (down) or bottom → top. */
function edge(x: number, amp: number, n: number, down: boolean) {
  const seg = BAND_H / n
  let d = ''
  for (let k = 0; k < n; k++) {
    const y0 = down ? k * seg : BAND_H - k * seg
    const y1 = down ? y0 + seg : y0 - seg
    d += `Q${x + (k % 2 ? -amp : amp)} ${(y0 + y1) / 2} ${x} ${y1}`
  }
  return d
}
const BODY = `M${TRAIL} 0H${LEAD}${edge(LEAD, 34, 7, true)}H${TRAIL}${edge(TRAIL, 30, 6, false)}Z`
const FORE = `M${TRAIL + 80} 0H${LEAD + 46}${edge(LEAD + 46, 24, 9, true)}H${TRAIL + 80}Z`
const WAKE = `M${TRAIL + 80} 0H${TRAIL - 38}${edge(TRAIL - 38, 22, 8, true)}H${TRAIL + 80}Z`
const BUBBLES: [number, number, number][] = [
  [LEAD - 64, 118, 5],
  [LEAD - 104, 286, 3],
  [LEAD - 42, 452, 6],
  [LEAD - 132, 610, 3.5],
  [LEAD - 70, 760, 4],
  [TRAIL + 40, 210, 3],
  [TRAIL + 64, 560, 4],
]

function TideBand05F() {
  const body = useSvgId('tideBody')
  const tex = useSvgId('tideTex')
  return (
    <div className="mlab-tide" aria-hidden="true">
      <svg className="mlab-tide-band" width={BAND_W} height={BAND_H} viewBox={`0 0 ${BAND_W} ${BAND_H}`}>
        <defs>
          <linearGradient id={body} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0" stopColor="#0E6E6A" />
            <stop offset=".22" stopColor="#0B3A3E" />
            <stop offset=".78" stopColor="#0B3A3E" />
            <stop offset="1" stopColor="#12807A" />
          </linearGradient>
          <pattern id={tex} width="56" height="22" patternUnits="userSpaceOnUse">
            <path d="M0 11q14-5 28 0t28 0" fill="none" stroke="#E6F2EF" strokeOpacity=".08" />
          </pattern>
        </defs>
        <path d={WAKE} fill="#2FB3A3" fillOpacity=".32" />
        <path d={FORE} fill="#2FB3A3" fillOpacity=".45" />
        <path d={BODY} fill={`url(#${body})`} />
        <path d={BODY} fill={`url(#${tex})`} />
        <path d={`M${LEAD} 0${edge(LEAD, 34, 7, true)}`} fill="none" stroke="#E6F2EF" strokeOpacity=".8" strokeWidth="2.5" />
        <path
          d={`M${LEAD - 16} 0${edge(LEAD - 16, 30, 7, true)}`}
          fill="none"
          stroke="#E6F2EF"
          strokeOpacity=".5"
          strokeWidth="4"
          strokeLinecap="round"
          strokeDasharray="0.5 12"
        />
        {BUBBLES.map(([x, y, r]) => (
          <circle key={`${x}${y}`} cx={x} cy={y} r={r} fill="none" stroke="#E6F2EF" strokeOpacity=".55" strokeWidth="1.2" />
        ))}
        {/* The brand star rides the centre of the tide, visible during the hold. */}
        <circle cx={BAND_W / 2} cy={BAND_H / 2} r="34" fill="none" stroke="#F2C46D" strokeOpacity=".35" strokeDasharray="2 6" strokeLinecap="round" />
        <path transform={`translate(${BAND_W / 2 - 19} ${BAND_H / 2 - 19}) scale(1.6)`} d={STAR06} fill="#F2C46D" />
      </svg>
    </div>
  )
}

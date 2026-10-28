import { useEffect, useState, type ReactNode } from 'react'
import TopBar from '../../../app/TopBar'
import { themeVars } from '../../../app/theme'
import Artboard from '../../../shared/Artboard'
import Icon from '../../../shared/Icon'
import { useMotion } from '../../../shared/motion'
import { STAR06 } from '../../c06/theme06'
import { candidateById } from '../../registry'
import Feedback05F from './Feedback05F'
import GenStage05F from './GenStage05F'
import PageTide05F from './PageTide05F'
import TideClock05F from './TideClock05F'
import { LabTierContext, lowPowerHint, useFrameProbe, useInView, type LabTier } from './labMotion05F'
import { DEMOS05F, MOTIFS05F, POINTS05F, RHYTHM05F, type Layer05F } from './motionPlan05F'
import '../../c05/c05.css'
import '../c05f.css'
import '../account05f.css'
import './motionLab05F.css'

const TIERS: { id: LabTier; label: string; note: string }[] = [
  { id: 'full', label: '完整', note: '全部动效' },
  { id: 'lite', label: '精简', note: '环境静止 · 反馈保留' },
  { id: 'off', label: '关闭', note: '只显示终帧' },
]

/** #/fusion/motion — round-one motion concept for 05F. An isolated prototype: no production page loads it. */
export default function MotionLab05F() {
  const base = candidateById['05']
  const motion = useMotion()
  const [tier, setTier] = useState<LabTier>('full')
  const [note, setNote] = useState<string | null>(null)
  const level: LabTier = motion.enabled ? tier : 'off'

  useEffect(() => {
    const hint = lowPowerHint()
    if (hint) setNote(`${hint}，建议切换为「精简」`)
  }, [])
  // Real jank (not a guess from hardware) drops the lab to 精简 once; the reviewer can switch back.
  useFrameProbe(level === 'full', (fps) => {
    if (fps >= 30) return
    setTier((t) => (t === 'full' ? 'lite' : t))
    setNote(`检测到帧率约 ${Math.round(fps)} fps，已自动切换为「精简」`)
  })

  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: motion.enabled ? 'smooth' : 'auto', block: 'start' })

  return (
    <div className="min-h-screen" style={themeVars(base.page)}>
      <TopBar route={{ name: 'motion' }} />
      <LabTierContext.Provider value={tier}>
        <main className="c05f-motion-lab mx-auto max-w-[1600px] px-8 pb-28" data-tier={level}>
          <header className="flex flex-wrap items-end justify-between gap-6 pt-10">
            <div>
              <p className="font-mono text-[11.5px] tracking-[0.14em] text-[var(--pg-sub)]">FUSION · 05F · MOTION LAB · ROUND 1</p>
              <h1 className="mt-2 text-[32px] font-bold leading-tight" style={{ fontFamily: 'var(--pg-display)' }}>
                {base.name} · 动效实验室
              </h1>
              <p className="mt-2 max-w-[760px] text-[14px] leading-relaxed text-[var(--pg-sub)]">
                第一轮创意预览：为 05F 建立「潮 · 笔 · 星」动效语言。字体、配色、标志、结构与功能保持不变，动效只作为一层叠加；本页为独立原型，P01–P05 正式页面尚未接入任何新动效。
              </p>
            </div>
            <nav aria-label="融合版页面" className="flex flex-wrap gap-2">
              {[
                { href: '#/fusion', id: 'P01', label: '创作工作台' },
                { href: '#/fusion/analytics', id: 'P02', label: '营销分析' },
                { href: '#/fusion/brand', id: 'P03', label: '品牌中心' },
                { href: '#/fusion/library', id: 'P04', label: '作品库' },
                { href: '#/fusion/account', id: 'P05', label: '我的账户' },
              ].map((l) => (
                <a key={l.id} href={l.href} className="mlab-pill">
                  <span className="font-mono text-[11px] opacity-70">{l.id}</span>
                  {l.label}
                </a>
              ))}
              <span className="mlab-pill" aria-current="page">
                <span className="font-mono text-[11px] opacity-70">LAB</span>
                动效实验室
              </span>
            </nav>
          </header>

          {/* Sticky tier switch + demo jumps (buttons, not #anchors — the hash is the router). */}
          <div className="pg-glass sticky top-14 z-30 -mx-8 mt-8 border-y border-[var(--pg-line)] px-8">
            <div className="flex h-[52px] items-center gap-3">
              <span className="shrink-0 text-[12.5px] font-medium">动效档位</span>
              <div className="mlab-tiers shrink-0" role="group" aria-label="动效档位">
                {TIERS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={tier === t.id}
                    disabled={!motion.enabled}
                    onClick={() => {
                      setTier(t.id)
                      setNote(null)
                    }}
                    title={t.note}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <span className="min-w-0 truncate text-[12px] text-[var(--pg-sub)]">
                {!motion.enabled
                  ? motion.systemReduced && !motion.userChoice
                    ? '系统开启了「减弱动态效果」，全部动效显示终帧'
                    : '顶栏动效开关已关闭，全部动效显示终帧'
                  : (note ?? TIERS.find((t) => t.id === tier)!.note)}
              </span>
              <div className="no-scrollbar ml-auto flex min-w-0 shrink items-center gap-1.5 overflow-x-auto">
                <button type="button" className="mlab-jump" onClick={() => jump('lab-map')}>
                  动效地图
                </button>
                {DEMOS05F.map((d) => (
                  <button key={d.id} type="button" className="mlab-jump" onClick={() => jump(`lab-${d.id}`)}>
                    <span className="font-mono text-[11px] opacity-60">{d.id}</span>
                    {d.title}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <Concept />
          <MotionMap onJump={(id) => jump(`lab-${id}`)} />

          <Demo
            id="D1"
            lead="生成是 P01 唯一的主叙事。四个节拍对应正式版已有的「生成中 → 揭示 → 完成」三态，只把等待换成可看的书写与投递；2.4s 时内容即可阅读，后续投递不阻塞任何操作。"
            how="点击左侧「起笔·生成」。切换顶部档位可对比精简 / 关闭时的同一流程。"
          >
            <Artboard width={1120} height={754} frame={false}>
              <GenStage05F />
            </Artboard>
          </Demo>

          <Demo
            id="D2"
            lead="切页时，一道潮水从侧栏边缘涌过内容区：334ms 覆盖、在水下换页、760ms 退尽，页头与侧栏始终可用。侧栏选中块在点击瞬间就滑到新位置。画面内是按 P01–P05 版式简化的示意页面，与正式页面和数据完全隔离。"
            how="点击画面左侧深色导航、页头头像，或上方页签；「自动巡游」会依次切换 5 页。"
          >
            <PageTide05F />
          </Demo>

          <Demo
            id="D3"
            lead="六个高频反馈，统一遵循「先变状态，再演回声」：按钮文案、数值与选中态立即更新，动效在 0.4–1.1s 内收尾，从不拦住下一次操作。"
            how="每个小样都可以直接操作，可反复点击。"
          >
            <Feedback05F />
          </Demo>

          <Demo
            id="D4"
            lead="环境层的样板：随本地时间换景的潮汐时钟。它是 P05 身份卡页眉、P02 / P04 空状态的背景候选；生灵只在这类留白处出现。"
            how="切换「晨 · 昼 · 暮 · 夜」观察 1.6s 换景；点击海面让鱼跃出。"
          >
            <TideClock05F />
          </Demo>

          <Rules />
          <NextSteps />
        </main>
      </LabTierContext.Provider>
    </div>
  )
}

/* ---------- 01 构思 ---------- */
function Concept() {
  const ref = useInView<HTMLElement>()
  return (
    <section ref={ref} aria-labelledby="lab-concept" className="mt-14">
      <SectionHead no="01" id="lab-concept" title="构思 · 潮汐字场的一天" sub="三个母题对应品牌标志里的三样东西：海（05 的潮汐）、笔（起笔·生成）、星（06 的四角星）。" />
      <div className="c05 c05f mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {MOTIFS05F.map((m) => (
          <article key={m.id} className="c05-card flex flex-col p-5">
            <div className="flex items-center gap-3">
              <Emblem id={m.id} />
              <div>
                <div className="serif text-[18px] font-bold">{m.name}</div>
                <div className="mono text-[10.5px] text-[var(--tide)]">{m.used}</div>
              </div>
            </div>
            <p className="mt-3 text-[13px] leading-[1.75] text-[var(--mute)]">{m.line}</p>
          </article>
        ))}
      </div>
      <div className="c05 c05f c05-card mt-4 px-5 py-4">
        <div className="flex items-baseline gap-3">
          <h3 className="text-[14px] font-semibold">节奏 · 五拍</h3>
          <span className="text-[12px] text-[var(--mute)]">时长按「涟 → 息」逐级放慢，每一拍只用一条缓动曲线；圆点按该曲线往返。</span>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {RHYTHM05F.map((r) => (
            <div key={r.id} className="rounded-[10px] border border-[var(--line-2)] bg-[var(--paper)] px-3.5 py-3">
              <div className="flex items-baseline gap-2">
                <span className="serif text-[20px] font-bold leading-none">{r.name}</span>
                <span className="mono text-[11px] text-[var(--ink)]">{r.ms}</span>
              </div>
              <div className="mt-1 text-[11.5px] text-[var(--mute)]">{r.use}</div>
              <div className="mlab-rhythm mt-2.5" aria-hidden="true">
                <i className="mlab-amb" style={{ animationTimingFunction: r.ease, animationDuration: `${r.demoMs}ms` }} />
              </div>
              <div className="mono mt-1.5 truncate text-[10px] text-[var(--faint)]" title={r.ease}>
                {r.ease}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function Emblem({ id }: { id: string }) {
  return (
    <span className="mlab-emblem" aria-hidden="true">
      <svg width="44" height="44" viewBox="0 0 44 44">
        {id === 'tide' && (
          <g className="mlab-emb-tide mlab-amb">
            <path d="M-4 24q5.5-5 11 0t11 0t11 0t11 0t11 0t11 0V44H-4Z" fill="#2FB3A3" fillOpacity=".35" />
            <path d="M-4 29q5.5-4 11 0t11 0t11 0t11 0t11 0t11 0V44H-4Z" fill="#0E6E6A" />
          </g>
        )}
        {id === 'ink' && (
          <>
            <path className="mlab-emb-ink mlab-amb" d="M9 30c5-9 9-14 12-13s-3 10 0 11 7-8 9-8-1 6 5 6" fill="none" stroke="#0E6E6A" strokeWidth="2.2" strokeLinecap="round" pathLength={1} />
            <path d="M30 9l5 5-14 14-6 1 1-6Z" fill="#F8FBFA" stroke="#062B2F" strokeWidth="1.3" strokeLinejoin="round" />
          </>
        )}
        {id === 'star' && (
          <>
            <circle cx="22" cy="22" r="14" fill="none" stroke="#0E6E6A" strokeOpacity=".35" strokeDasharray="1.5 3" />
            <g className="mlab-emb-orbit mlab-amb">
              <circle cx="22" cy="8" r="2.4" fill="#2FB3A3" />
            </g>
            <g className="c05f-twinkle mlab-amb">
              <path transform="translate(13 13) scale(.75)" d={STAR06} fill="#F2C46D" stroke="#062B2F" strokeWidth="1.6" strokeLinejoin="round" />
            </g>
          </>
        )}
        {id === 'life' && (
          <>
            <path d="M2 34q5-3 10 0t10 0t10 0t10 0V44H2Z" fill="#0E6E6A" fillOpacity=".25" />
            <g transform="translate(22 20)">
              <path className="mlab-gull-wing mlab-amb" d="M-13 0Q-6.5-8 0 0Q6.5-8 13 0" fill="none" stroke="#0B3A3E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            </g>
          </>
        )}
      </svg>
    </span>
  )
}

/* ---------- 02 动效地图 ---------- */
const LAYER_TONE: Record<Layer05F, string> = {
  环境: 'env',
  生灵: 'life',
  交互: 'act',
  生成: 'gen',
  数据: 'data',
  转场: 'nav',
}

function MotionMap({ onJump }: { onJump: (id: string) => void }) {
  const shown = POINTS05F.filter((p) => p.demo).length
  return (
    <section aria-labelledby="lab-map" className="mt-14 scroll-mt-[130px]" id="lab-map">
      <SectionHead
        no="02"
        id="lab-map-title"
        title={`动效地图 · ${POINTS05F.length} 个体验点`}
        sub={`覆盖 P01–P05。本轮可预览 ${shown} 个（D1–D4），其余在设计确认后进入第二轮；每一行即交付给开发的规格。`}
      />
      <div className="c05 c05f c05-card mt-6 overflow-x-auto">
        <table className="mlab-table w-full min-w-[1080px]">
          <thead>
            <tr>
              <th className="w-[64px]">编号</th>
              <th className="w-[112px]">体验点</th>
              <th className="w-[64px]">层</th>
              <th>位置</th>
              <th>触发</th>
              <th>时长</th>
              <th>缓动</th>
              <th className="w-[84px]">偏好开关</th>
              <th className="w-[92px]">本轮</th>
            </tr>
          </thead>
          <tbody>
            {POINTS05F.map((p) => (
              <tr key={p.code}>
                <td className="mono text-[11.5px] text-[var(--tide)]">{p.code}</td>
                <td className="font-medium">{p.name}</td>
                <td>
                  <span className="mlab-layer" data-tone={LAYER_TONE[p.layer]}>
                    {p.layer}
                  </span>
                </td>
                <td>{p.where}</td>
                <td>{p.trigger}</td>
                <td className="mono text-[11.5px]">{p.timing}</td>
                <td className="mono text-[10.5px] text-[var(--mute)]">{p.ease}</td>
                <td className="text-[var(--mute)]">{p.pref ?? '—'}</td>
                <td>
                  {p.demo ? (
                    <button type="button" className="mlab-demo-link" onClick={() => onJump(p.demo!)}>
                      {p.demo}
                      <Icon name="arrowRight" size={11} />
                    </button>
                  ) : (
                    <span className="text-[12px] text-[var(--faint)]">第二轮</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/* ---------- 03 演示 ---------- */
function Demo({ id, lead, how, children }: { id: (typeof DEMOS05F)[number]['id']; lead: string; how: string; children: ReactNode }) {
  const d = DEMOS05F.find((x) => x.id === id)!
  const ref = useInView<HTMLElement>()
  return (
    <section ref={ref} id={`lab-${id}`} aria-labelledby={`lab-${id}-title`} className="mt-16 scroll-mt-[130px]">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
        <div className="max-w-[820px]">
          <p className="font-mono text-[11.5px] tracking-[0.14em] text-[var(--pg-sub)]">
            {id} · {d.sub}
          </p>
          <h2 id={`lab-${id}-title`} className="mt-1.5 text-[24px] font-bold" style={{ fontFamily: 'var(--pg-display)' }}>
            {d.title}
          </h2>
          <p className="mt-2 text-[14px] leading-relaxed text-[var(--pg-sub)]">{lead}</p>
        </div>
        <div className="ml-auto flex flex-col items-end gap-2">
          <div className="flex flex-wrap justify-end gap-1.5">
            {d.codes.map((c) => (
              <span key={c} className="mlab-code">
                {c} {POINTS05F.find((p) => p.code === c)?.name}
              </span>
            ))}
          </div>
          <p className="flex items-center gap-1.5 text-[12.5px] text-[var(--pg-ink)]">
            <Icon name="info" size={13} />
            {how}
          </p>
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </section>
  )
}

/* ---------- 04 原则与降级 ---------- */
function Rules() {
  const rules = [
    ['先变状态，再演回声', '数据、按钮文案和选中态立即更新；动效只是回声，任何流程都不等动画结束。'],
    ['只在留白处发生', '装饰层的层级低于信纸、卡片、图表与输入框；飞行物从内容背后经过，不遮挡正文和按钮。'],
    ['静止即完成', '每个动效的终帧就是已确认的静态设计稿；关闭动效时直接显示终帧，不出现半成品状态。'],
    ['同屏一个主角', '同一时刻只有一段叙事动效（生成或转场），其余保持呼吸级别的环境动效。'],
  ]
  const tiers = [
    ['完整', '默认', '全部动效'],
    ['精简', '本页切换 / 帧率 < 30fps 自动', '环境与生灵静止在终帧；生成跳过投递星；转场改为 200ms 淡入；星屑减半'],
    ['关闭', '顶栏开关 · 系统「减弱动态效果」', '所有动画与过渡停止，状态即时切换；生成 0.7s 加载提示后直接完成'],
    ['分项', 'P05 系统偏好', '动态背景 / 动物装饰 / 植物装饰分别停止对应图层（复用现有 data-yb-* 开关）'],
  ]
  return (
    <section aria-labelledby="lab-rules" className="mt-16">
      <SectionHead no="04" id="lab-rules" title="原则与降级" sub="每个体验点都必须同时满足这四条，并在三档之间平滑退化。" />
      <div className="c05 c05f mt-6 grid grid-cols-1 gap-4 xl:grid-cols-[1.1fr_1fr]">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {rules.map(([t, d], i) => (
            <div key={t} className="c05-card p-5">
              <span className="mono text-[11px] text-[var(--tide)]">0{i + 1}</span>
              <div className="serif mt-1 text-[16px] font-bold">{t}</div>
              <p className="mt-1.5 text-[12.5px] leading-[1.75] text-[var(--mute)]">{d}</p>
            </div>
          ))}
        </div>
        <div className="c05-card overflow-hidden">
          <table className="mlab-table w-full">
            <thead>
              <tr>
                <th className="w-[64px]">档位</th>
                <th className="w-[150px]">触发</th>
                <th>表现</th>
              </tr>
            </thead>
            <tbody>
              {tiers.map(([a, b, c]) => (
                <tr key={a}>
                  <td className="font-medium">{a}</td>
                  <td className="text-[var(--mute)]">{b}</td>
                  <td>{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="border-t border-[var(--line-2)] px-4 py-3 text-[12px] leading-[1.7] text-[var(--mute)]">
            性能约定：只动 transform / opacity / offset-distance，少量小尺寸 SVG 描边动画；滚出视口的区块自动暂停；粒子与生灵数量有上限。
          </p>
        </div>
      </div>
    </section>
  )
}

function NextSteps() {
  const asks = [
    ['生成叙事的长度', '完整流程 7.6s（内容 2.4s 可读）。是否接受投递星 2.4s 一周，或希望缩短到 1.8s？'],
    ['潮汐转场的强度', '当前为整屏潮水 760ms。可选：保持整屏 / 改为只漫过内容区上半部的浅浪 / 仅保留导航潮标。'],
    ['生灵的出现范围', '建议只在 P05 页眉与空状态出现；是否也允许在 P01 轨道画布上偶尔出现海鸥？'],
    ['第二轮范围', '确认后将补齐：P04 作品落潮入场、P02 图表画线与日历光束、P05 会员日出、错误与空状态，并输出关键帧与参数文档交 Codex 实现。'],
  ]
  return (
    <section aria-labelledby="lab-next" className="mt-16">
      <SectionHead no="05" id="lab-next" title="请确认方向" sub="第一轮到此为止。确认以下几点后再扩展到全部页面与交付文档。" />
      <ol className="c05 c05f mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {asks.map(([t, d], i) => (
          <li key={t} className="c05-card p-5">
            <span className="serif text-[22px] font-bold text-[var(--tide)]">{i + 1}</span>
            <div className="mt-1 text-[14px] font-semibold">{t}</div>
            <p className="mt-1.5 text-[12.5px] leading-[1.75] text-[var(--mute)]">{d}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

function SectionHead({ no, id, title, sub }: { no: string; id: string; title: string; sub: string }) {
  return (
    <div className="flex flex-wrap items-end gap-x-4 gap-y-1.5 border-b border-[var(--pg-line)] pb-3">
      <span className="font-mono text-[12px] text-[var(--pg-sub)]">{no}</span>
      <h2 id={id} className="text-[22px] font-bold leading-none" style={{ fontFamily: 'var(--pg-display)' }}>
        {title}
      </h2>
      <p className="ml-auto max-w-[640px] text-right text-[13px] text-[var(--pg-sub)]">{sub}</p>
    </div>
  )
}

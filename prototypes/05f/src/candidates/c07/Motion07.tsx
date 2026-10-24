import type { ReactNode } from 'react'
import Icon from '../../shared/Icon'
import { useMotion, usePhaseLoop, useSvgId, useTicker, type GenDemo, type GenPhase } from '../../shared/motion'
import { batch, brandScore } from '../../shared/content'
import { candidateById } from '../registry'
import { Sprout07 } from './Logo07'
import { Scope07 } from './Analytics07'
import { Gauge07, Generate07, Meter07, Mod07, Monitor07, VersionBars07 } from './Workbench07'
import { C07, SPROUT07 } from './theme07'
import './c07.css'

/** One loop follows the registry keyframes: 0.3s emit, 1.1s receive, 1.9s grow, 2.6s bloom. */
const steps = [
  { id: 'standby', ms: 1800 },
  { id: 'emit', ms: 1100 },
  { id: 'receive', ms: 800 },
  { id: 'grow', ms: 700 },
  { id: 'bloom', ms: 3000 },
] as const

type Step07 = (typeof steps)[number]['id']

const genOf: Record<Step07, GenPhase> = {
  standby: 'idle',
  emit: 'generating',
  receive: 'reveal',
  grow: 'reveal',
  bloom: 'done',
}

const loopSeconds = (steps.reduce((s, x) => s + x.ms, 0) / 1000).toFixed(1)

export function MotionChip07() {
  const { enabled, systemReduced, userChoice } = useMotion()
  const text = enabled ? '动效播放中' : systemReduced && !userChoice ? '已跟随系统减少动态效果 · 静态终态' : '动效已关闭 · 静态终态'
  return (
    <span className="c07-chip" data-on={enabled}>
      <span className={`c07-led ${enabled ? 'c07-breathe' : ''}`} data-tone={enabled ? undefined : 'off'} />
      {text}
    </span>
  )
}

/* Mini monitor: the real Monitor07 at 62.5%, so the loop shows the exact workbench states. */
const MON_W = 692
const MON_H = 348
const MON_S = 0.625

function FlowStage07() {
  const { phase, cycle } = usePhaseLoop(steps, 'bloom')
  const idx = steps.findIndex((s) => s.id === phase)
  const frames = candidateById['07'].keyframes
  const run = cycle + 1
  const gen: GenDemo = { phase: genOf[phase], runId: run, run: () => {}, busy: true }
  const grown = phase === 'grow' || phase === 'bloom'
  const bloom = phase === 'bloom'
  return (
    <Mod07 code="F01" title="生成流程" meta={`AUTO LOOP · ${loopSeconds}s`} bodyClassName="flex flex-col">
      <div className="flex h-[44px] shrink-0 items-center gap-1.5 border-b border-[var(--line)] px-[14px]">
        {frames.map((k, i) => (
          <span key={k.t} className="c07-chip" data-on={i === idx} style={i < idx ? { color: C07.ink } : undefined}>
            <span className="mono text-[10.5px]" style={{ color: i <= idx ? C07.signal : C07.faint }}>
              {k.t}
            </span>
            {k.title}
          </span>
        ))}
        <span className="mono ml-auto text-[11px] text-[var(--faint)]">
          F0{idx + 1} / 0{frames.length}
        </span>
      </div>
      <div className="flex min-h-0 flex-1 gap-5 p-[14px]">
        <div className="relative shrink-0 overflow-hidden rounded-[4px] border border-[var(--line-2)]" style={{ width: MON_W * MON_S, height: MON_H }}>
          <div className="absolute left-0 top-0 flex origin-top-left" style={{ width: MON_W, height: MON_H / MON_S, transform: `scale(${MON_S})` }}>
            <Monitor07 gen={gen} standby={phase === 'standby'} className="flex-1" />
          </div>
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <Generate07 gen={gen} live={false} />
          <div className="c07-well flex items-center gap-4 py-2.5 pl-2 pr-4">
            <Gauge07 value={brandScore.total} pending={!bloom} replay={bloom ? run : 0} />
            <div className="flex min-w-0 flex-1 flex-col gap-4">
              <div>
                <div className="mono mb-2 flex justify-between text-[10.5px] tracking-[0.06em] text-[var(--faint)]">
                  <span>VERSIONS</span>
                  <span style={{ color: grown ? C07.signal : undefined }}>
                    {grown ? batch.total : 0} / {batch.total}
                  </span>
                </div>
                <VersionBars07 key={grown ? `g${cycle}` : 'off'} grow={phase === 'grow'} off={!grown} h={30} bw={9} />
              </div>
              <div>
                <div className="mono mb-2 text-[10.5px] tracking-[0.06em] text-[var(--faint)]">STAGES</div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  {frames.map((k, i) => (
                    <span key={k.t} className="flex items-center gap-1.5 text-[11.5px]" style={{ color: i <= idx ? C07.ink : C07.faint }}>
                      <span className="c07-led" data-tone={i <= idx ? undefined : 'off'} />
                      {k.title}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Sprout07 key={bloom ? `b${cycle}` : 'rest'} size={44} tile bloom={bloom} />
            <div className="min-w-0">
              <div className="text-[13px] font-medium" style={{ color: bloom ? C07.signal : C07.ink }}>
                {bloom ? `已生成 ${batch.total} 篇，已存入草稿箱` : `F0${idx + 1} · ${frames[idx].title}`}
              </div>
              <p className="mt-0.5 text-[12px] leading-[18px] text-[var(--sub)]">{frames[idx].body}</p>
            </div>
          </div>
        </div>
      </div>
    </Mod07>
  )
}

/* Hero: the sprout transmitting. Rings are centred on the signal dot at the top of the stem. */
const HERO = { w: 456, h: 236, s: 132 }
const heroSpecs = [
  ['脉冲环', 'scale .5 → 1.9 · 1.6s 循环'],
  ['叶片展开', 'rotate ±40° → 0 · 600ms'],
  ['状态灯', 'opacity 1 → .3 · 2s 呼吸'],
]

function Hero07() {
  const tick = useTicker(3200)
  const left = (HERO.w - HERO.s) / 2
  const top = (HERO.h - HERO.s) / 2 + 6
  const k = HERO.s / 48
  const cx = left + SPROUT07.dot.cx * k
  const cy = top + SPROUT07.dot.cy * k
  return (
    <Mod07 code="H01" title="标志 · 嫩芽脉冲" meta="PULSE · 1.6s" bodyClassName="flex flex-col">
      <div className="c07-grid relative shrink-0 overflow-hidden" style={{ height: HERO.h }}>
        <svg className="absolute inset-0" width={HERO.w} height={HERO.h} aria-hidden="true">
          <line x1="0" x2={HERO.w} y1={cy} y2={cy} stroke={C07.line2} strokeDasharray="2 5" />
          <line x1={cx} x2={cx} y1="0" y2={HERO.h} stroke={C07.line2} strokeDasharray="2 5" />
          {[64, 112, 160].map((r) => (
            <circle key={r} cx={cx} cy={cy} r={r} fill="none" stroke={C07.line2} strokeDasharray="2 5" />
          ))}
          {Array.from({ length: 36 }, (_, i) => {
            const a = (i * 10 * Math.PI) / 180
            const r1 = i % 3 ? 108 : 102
            return (
              <line
                key={i}
                x1={(cx + r1 * Math.cos(a)).toFixed(1)}
                y1={(cy + r1 * Math.sin(a)).toFixed(1)}
                x2={(cx + 112 * Math.cos(a)).toFixed(1)}
                y2={(cy + 112 * Math.sin(a)).toFixed(1)}
                stroke={i % 3 ? C07.line2 : C07.moss}
              />
            )
          })}
          {[0, 0.53, 1.06].map((d) => (
            <circle key={d} cx={cx} cy={cy} r="42" fill="none" stroke={C07.signal} strokeWidth="1.4" className="c07-pulse" style={{ animationDelay: `${d}s` }} />
          ))}
        </svg>
        <div className="absolute" style={{ left, top }}>
          <Sprout07 key={tick} size={HERO.s} tile={false} onDark bloom pulse />
        </div>
        <span className="mono absolute left-[14px] top-[12px] text-[10.5px] tracking-[0.06em] text-[var(--faint)]">TX · 信号源</span>
        <span className="mono absolute bottom-[12px] right-[14px] text-[10.5px] tracking-[0.06em] text-[var(--moss)]">3 RINGS · Δ 0.53s</span>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-3 border-t border-[var(--line)]">
        {heroSpecs.map(([label, value], i) => (
          <div key={label} className={`flex flex-col justify-center px-[14px] ${i ? 'border-l border-[var(--line)]' : ''}`}>
            <div className="text-[12px] text-[var(--sub)]">{label}</div>
            <div className="mono mt-1 text-[10.5px] leading-[15px] text-[var(--signal)]">{value}</div>
          </div>
        ))}
      </div>
    </Mod07>
  )
}

function Demo07({ code, title, spec, children }: { code: string; title: string; spec: string; children: ReactNode }) {
  return (
    <Mod07 code={code} title={title} bodyClassName="flex flex-col">
      <div className="c07-dots flex min-h-0 flex-1 items-center justify-center px-[14px]">{children}</div>
      <div className="mono flex h-[30px] shrink-0 items-center gap-2 border-t border-[var(--line)] px-[14px] text-[10.5px] text-[var(--faint)]">
        <Icon name="zap" size={12} className="shrink-0 text-[var(--signal)]" />
        <span className="truncate">{spec}</span>
      </div>
    </Mod07>
  )
}

/** Emission: the generate button re-fires its two rings; the lanes below time them. */
function Emit07() {
  const tick = useTicker(2400)
  const id = useSvgId('em07')
  const waiting: GenDemo = { phase: 'generating', runId: 0, run: () => {}, busy: true }
  const x = (ms: number) => 64 + ms * 0.29
  return (
    <div className="flex w-full flex-col items-center gap-6">
      <Generate07 key={tick} gen={waiting} live={false} className="w-[340px]" />
      <svg width="340" height="62" viewBox="0 0 340 62" className="block" aria-hidden="true">
        <defs>
          <linearGradient id={id} x1="0" x2="1">
            <stop offset="0" stopColor={C07.signal} stopOpacity=".9" />
            <stop offset="1" stopColor={C07.signal} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0, 1].map((r) => (
          <g key={r}>
            <text x="0" y={15 + r * 18} className="c07-svg" fill={C07.faint}>
              RING {r + 1}
            </text>
            <rect x={x(r * 300)} y={6 + r * 18} width={x(600) - x(0)} height="11" rx="2" fill={`url(#${id})`} />
          </g>
        ))}
        <line x1={x(0)} x2={x(900)} y1="45" y2="45" stroke={C07.line2} />
        {[0, 300, 600, 900].map((ms, i) => (
          <g key={ms}>
            <line x1={x(ms)} x2={x(ms)} y1="42" y2="48" stroke={C07.line2} />
            <text x={x(ms)} y="60" textAnchor={i === 0 ? 'start' : i === 3 ? 'end' : 'middle'} className="c07-svg" fill={C07.faint}>
              {ms}ms
            </text>
          </g>
        ))}
      </svg>
    </div>
  )
}

function ScopeDemo07() {
  const tick = useTicker(5200)
  return <Scope07 key={tick} w={463} h={196} compact />
}

function Grow07() {
  const tick = useTicker(3000)
  return (
    <div className="flex w-full items-end justify-center gap-9">
      <VersionBars07 key={tick} grow h={72} bw={16} />
      <div className="pb-0.5">
        <div className="doto text-[44px] text-[var(--signal)]">{batch.total}</div>
        <div className="mt-2 text-[12px] text-[var(--sub)]">
          {batch.platforms} 平台 × {batch.versions} 版本
        </div>
      </div>
    </div>
  )
}

function Readout07() {
  const tick = useTicker(3600)
  return (
    <div className="flex w-full items-center gap-5">
      <Gauge07 value={brandScore.total} replay={tick + 1} size={120} />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        {brandScore.items.map((it) => (
          <div key={it.label} className="flex items-center gap-2">
            <span className="w-[52px] shrink-0 text-[11.5px] text-[var(--sub)]">{it.label}</span>
            <Meter07 value={it.value} segs={12} className="min-w-0 flex-1" />
            <span className="mono w-[26px] shrink-0 text-right text-[11.5px]">{it.display}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function Motion07() {
  const c = candidateById['07']
  return (
    <div className="c07 flex h-[900px] w-[1440px] flex-col overflow-hidden">
      <header className="c07-bar flex h-[84px] shrink-0 items-center gap-5 px-8">
        <Sprout07 size={44} tile pulse />
        <div className="shrink-0">
          <div className="mono text-[11px] tracking-[0.08em] text-[var(--faint)]">07 · SIGNAL GARDEN · MOTION</div>
          <h2 className="mt-1.5 text-[24px] font-bold leading-none">动效预览 · 信号节律</h2>
        </div>
        <p className="ml-4 max-w-[540px] text-[12.5px] leading-[1.7] text-[var(--sub)]">{c.motion.principle}</p>
        <div className="ml-auto">
          <MotionChip07 />
        </div>
      </header>

      <div className="c07-rack grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_456px]">
        <div className="c07-rack grid min-h-0 grid-rows-[456px_minmax(0,1fr)]">
          <FlowStage07 />
          <div className="c07-rack grid min-h-0 grid-cols-2">
            <Demo07 code="D01" title="发射 · 信号环" spec="scale 1 → 1.06×1.7 · opacity .9 → 0 · 600ms · 两圈间隔 300ms">
              <Emit07 />
            </Demo07>
            <Demo07 code="D02" title="示波器 · 描线" spec="stroke-dashoffset 1 → 0 · 1.2s · 预测线淡入 360ms">
              <ScopeDemo07 />
            </Demo07>
          </div>
        </div>
        <div className="c07-rack grid min-h-0 grid-rows-[340px_minmax(0,1fr)_minmax(0,1fr)]">
          <Hero07 />
          <Demo07 code="D03" title="生长 · 版本柱" spec="scaleY 0 → 1 · 600ms · 依次间隔 90ms">
            <Grow07 />
          </Demo07>
          <Demo07 code="D04" title="绽放 · 点阵读数" spec="刻度依次亮起 14ms · 读数闪烁锁定 600ms">
            <Readout07 />
          </Demo07>
        </div>
      </div>

      <footer className="flex h-[72px] shrink-0 items-center gap-7 border-t border-[var(--line)] bg-[var(--bg)] px-8">
        {c.motion.tokens.map((t) => (
          <div key={t.label} className="shrink-0">
            <div className="text-[11px] text-[var(--faint)]">{t.label}</div>
            <div className="mono mt-1 text-[12.5px] text-[var(--signal)]">{t.value}</div>
          </div>
        ))}
        <span className="h-9 w-px shrink-0 bg-[var(--line-2)]" />
        <p className="flex-1 text-[12px] leading-[1.65] text-[var(--sub)]">
          <Icon name="eye" size={13} className="mr-1 inline-block align-[-2px] text-[var(--signal)]" />
          全部动效只用 transform 与 opacity。关闭顶部开关或开启系统「减少动态效果」后循环停止，流程停在「绽放」终态：监视器文字完整、{batch.total}{' '}
          条版本柱就绪、点阵读数 {brandScore.total}、嫩芽两片叶子展开。
        </p>
      </footer>
    </div>
  )
}

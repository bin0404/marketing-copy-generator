import Icon from '../../shared/Icon'
import { waveLine } from '../../shared/chart'
import { useMotion, usePhaseLoop, useTicker, type GenDemo, type GenPhase } from '../../shared/motion'
import { brandScore, calendarWeeks, copy, request } from '../../shared/content'
import { candidateById } from '../registry'
import Logo05 from './Logo05'
import { CalendarCell05, TrendChart05 } from './Analytics05'
import { Document05, Generate05, Skeleton05, TideGauge05, Toast05, WaveLoader05 } from './Workbench05'
import './c05.css'

const steps = [
  { id: 'still', ms: 1600 },
  { id: 'rise', ms: 1500 },
  { id: 'float', ms: 1700 },
  { id: 'mark', ms: 1600 },
  { id: 'level', ms: 2600 },
] as const

export function MotionChip05() {
  const { enabled, systemReduced, userChoice } = useMotion()
  const text = enabled ? '动效播放中' : systemReduced && !userChoice ? '已跟随系统减少动态效果 · 静态终态' : '动效已关闭 · 静态终态'
  return (
    <span className="c05-status !h-7 !bg-white !px-3 shadow-[0_0_0_1px_var(--line)]">
      <span className={`c05-dot ${enabled ? '' : '!bg-[var(--faint)]'}`} />
      {text}
    </span>
  )
}

function Empty05() {
  return (
    <div>
      <div className="c05-meta !text-[var(--tide)]">{copy.platform} · 种草笔记</div>
      <div className="serif mt-3 text-[29px] font-bold text-[#b9ccc8]">
        标题将在这里浮现
        <span className="c05-caret" />
      </div>
      <p className="serif mt-5 text-[16.5px] leading-[2.05] text-[#9fb6b2]">需求：{request.text}</p>
    </div>
  )
}

function FlowStage05() {
  const { phase, cycle } = usePhaseLoop(steps, 'level')
  const idx = steps.findIndex((s) => s.id === phase)
  const genPhase: GenPhase = phase === 'still' ? 'idle' : phase === 'rise' ? 'generating' : phase === 'level' ? 'done' : 'reveal'
  const fake: GenDemo = { phase: genPhase, runId: cycle + 1, run: () => {}, busy: true }
  const frames = candidateById['05'].keyframes
  const showNotes = phase === 'mark' || phase === 'level'
  return (
    <section className="c05-card flex h-[400px] flex-col overflow-hidden">
      <div className="flex items-center gap-3 border-b border-[var(--line)] px-5 py-3">
        <span className="serif text-[15px] font-semibold">生成流程</span>
        <span className="c05-meta">AUTO LOOP · 9.0s</span>
        <div className="ml-auto flex items-center gap-1">
          {frames.map((k, i) => (
            <span
              key={k.t}
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] ${
                i === idx ? 'bg-[var(--abyss)] text-white' : i < idx ? 'text-[var(--tide)]' : 'text-[var(--faint)]'
              }`}
            >
              <span className="mono text-[10px] opacity-70">{k.t}</span>
              {k.title}
            </span>
          ))}
        </div>
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="relative w-[520px] shrink-0 overflow-hidden border-r border-[var(--line)] bg-[var(--paper)]">
          <div className="absolute left-[52px] top-7 w-[584px] origin-top-left scale-[0.74]">
            {phase === 'still' ? (
              <Empty05 />
            ) : phase === 'rise' ? (
              <Skeleton05 />
            ) : (
              <Document05 key={cycle} reveal={phase === 'float'} toolbar={false} notes={showNotes} marks={showNotes} />
            )}
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[var(--paper)] to-transparent" />
          {phase === 'level' && (
            <div className="absolute left-1/2 top-3 -translate-x-1/2">
              <Toast05 />
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-4 p-5">
          <Generate05 gen={fake} />
          <div className="flex items-center gap-4">
            <TideGauge05 key={phase === 'level' ? `l${cycle}` : 'low'} value={phase === 'level' ? brandScore.total : 6} runId={phase === 'level' ? cycle + 1 : 0} size={92} />
            <div>
              <div className="text-[12px] text-[var(--mute)]">品牌一致性</div>
              <div className="serif text-[34px] font-bold leading-none text-[var(--tide)]">{phase === 'level' ? brandScore.total : '—'}</div>
              <div className="mt-1 text-[11px] text-[var(--faint)]">潮位在最后一帧升起</div>
            </div>
          </div>
          <div className="space-y-2">
            {showNotes &&
              copy.notes.map((n, i) => (
                <div key={`${cycle}-${n.title}`} className="c05-card c05-slide flex gap-2 p-2.5" style={{ animationDelay: `${i * 140}ms` }}>
                  <span className="c05-badge">{i + 1}</span>
                  <span className="text-[12px] font-medium">{n.title}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function DemoCard({ title, spec, children, className = '' }: { title: string; spec: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`c05-card flex flex-col p-4 ${className}`}>
      <div className="flex items-baseline justify-between">
        <span className="serif text-[15px] font-semibold">{title}</span>
      </div>
      <div className="flex flex-1 items-center justify-center">{children}</div>
      <div className="mono rounded-[6px] bg-[var(--foam)] px-2.5 py-1.5 text-[10.5px] leading-[1.5] text-[var(--mute)]">{spec}</div>
    </section>
  )
}

export default function Motion05() {
  const c = candidateById['05']
  const gaugeTick = useTicker(4200)
  const chartTick = useTicker(5200)
  const week = calendarWeeks()[3]
  const genFake: GenDemo = { phase: 'generating', runId: 0, run: () => {}, busy: true }
  return (
    <div className="c05 relative h-[900px] w-[1440px] overflow-hidden bg-[var(--foam)] px-10 pt-8">
      <header className="flex items-center gap-4">
        <Logo05 variant="mark" size={40} />
        <div>
          <div className="c05-meta">05 · TIDAL TYPE · MOTION</div>
          <h2 className="serif text-[24px] font-bold leading-tight">动效预览 · 潮汐节奏</h2>
        </div>
        <p className="ml-6 max-w-[560px] text-[13px] leading-[1.7] text-[var(--mute)]">{c.motion.principle}</p>
        <div className="ml-auto">
          <MotionChip05 />
        </div>
      </header>

      <div className="mt-6 flex gap-6">
        <div className="flex w-[820px] shrink-0 flex-col gap-6">
          <section className="relative flex h-[220px] items-center overflow-hidden rounded-[14px] bg-[var(--abyss)] px-12">
            <svg className="absolute inset-0" width="820" height="220" aria-hidden="true">
              {[150, 172, 194].map((y, i) => (
                <g key={y} transform={`translate(0 ${y})`} opacity={0.12 + i * 0.05}>
                  <path
                    className={i % 2 ? 'c05-wave-84r' : 'c05-wave-84'}
                    d={waveLine(1008, 84, 6 - i)}
                    fill="none"
                    stroke="#2FB3A3"
                    strokeWidth="1.5"
                  />
                </g>
              ))}
            </svg>
            <div className="relative">
              <Logo05 size={84} animated onDark />
              <div className="mt-5 text-[12.5px] text-[#86a9a5]">标志循环 · 水波相位差 1.1s 左右漂移，月亮 4s 上下浮动</div>
            </div>
            <div className="relative ml-auto grid gap-2 text-[11.5px] text-[#cfe5e2]">
              {[
                ['水波', 'X ±1.4px · 3.4s 往返'],
                ['月亮', 'Y 3px · 4s 往返'],
                ['背景浪', 'X −84px · 5 / 7.5s 线性'],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center gap-3 rounded-[8px] bg-white/[0.06] px-3 py-2">
                  <span className="w-12 text-[var(--sand)]">{k}</span>
                  <span className="mono text-[11px]">{v}</span>
                </div>
              ))}
            </div>
          </section>
          <FlowStage05 />
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <div className="flex h-[250px] gap-6">
            <DemoCard title="生成按钮" spec="水波 translateX −26px · 1.1s 线性循环" className="flex-1">
              <div className="w-full space-y-5">
                <Generate05 gen={genFake} />
                <div className="flex justify-center text-[var(--tide)]">
                  <WaveLoader05 className="origin-center scale-[2.6]" />
                </div>
              </div>
            </DemoCard>
            <DemoCard title="潮位评分" spec="水面 translateY 70 → 0 · 1.4s 缓出" className="flex-1">
              <div className="relative">
                <TideGauge05 value={brandScore.total} runId={gaugeTick + 1} size={128} />
                <span className="serif absolute inset-0 flex items-center justify-center text-[30px] font-bold text-white [text-shadow:0_1px_8px_rgba(6,43,47,.5)]">
                  {brandScore.total}
                </span>
              </div>
            </DemoCard>
          </div>
          <DemoCard title="图表描线 · 日历高亮" spec="遮罩 scaleX 1 → 0 · 1.6s；今日环 scale 1 → 1.5 + 淡出 · 2s 循环" className="h-[370px]">
            <div className="w-full">
              <TrendChart05 w={476} h={178} reveal={chartTick + 1} />
              <div className="mt-3 grid grid-cols-7 gap-[6px]">
                {week.map((cell) => (
                  <div key={cell.key} className="relative">
                    <CalendarCell05 c={cell} size={42} />
                    {cell.today && <span className="c05-ping absolute inset-0 rounded-[6px] border-2 border-[var(--sand)]" />}
                  </div>
                ))}
              </div>
            </div>
          </DemoCard>
        </div>
      </div>

      <footer className="absolute inset-x-10 bottom-8 flex items-center gap-5 rounded-[12px] border border-[var(--line)] bg-white px-5 py-3.5">
        {c.motion.tokens.map((t) => (
          <div key={t.label} className="shrink-0">
            <div className="text-[11px] text-[var(--faint)]">{t.label}</div>
            <div className="mono text-[12px]">{t.value}</div>
          </div>
        ))}
        <div className="h-9 w-px bg-[var(--line)]" />
        <div className="flex items-start gap-2 text-[12px] leading-[1.6] text-[var(--mute)]">
          <Icon name="eye" size={16} className="mt-[2px] shrink-0 text-[var(--tide)]" />
          只动 transform 与 opacity。系统开启「减少动态效果」或关闭顶部开关时，循环全部停止，生成流程直接停在终态：正文完整、高亮可见、潮位 92。
        </div>
      </footer>
    </div>
  )
}

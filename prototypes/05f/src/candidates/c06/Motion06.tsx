import type { ReactNode } from 'react'
import Icon from '../../shared/Icon'
import { seeded } from '../../shared/chart'
import { useMotion, usePhaseLoop, useTicker, type GenDemo, type GenPhase } from '../../shared/motion'
import { brandScore, copy, imageGen, request } from '../../shared/content'
import { candidateById } from '../registry'
import Logo06, { Ring06, Star4 } from './Logo06'
import { TrendChart06 } from './Analytics06'
import { Document06, Generate06, OrbitGauge06, OrbitLoader06, Paper06, Polaroid06, Skeleton06, Toast06 } from './Workbench06'
import { C06 } from './theme06'
import './c06.css'

const steps = [
  { id: 'spread', ms: 1600 },
  { id: 'start', ms: 1500 },
  { id: 'land', ms: 1700 },
  { id: 'circle', ms: 1600 },
  { id: 'stick', ms: 2600 },
] as const

export function MotionChip06() {
  const { enabled, systemReduced, userChoice } = useMotion()
  const text = enabled ? '动效播放中' : systemReduced && !userChoice ? '已跟随系统减少动态效果 · 静态终态' : '动效已关闭 · 静态终态'
  return (
    <span className="c06-status !h-7 !bg-[var(--sheet)] !px-3 shadow-[0_0_0_1px_var(--line)]">
      <span className={`c06-dot ${enabled ? '' : '!bg-[var(--faint)]'}`} />
      {text}
    </span>
  )
}

function Empty06() {
  return (
    <div className="leading-[34px]">
      <div className="flex h-[34px] items-center gap-2 text-[12px] text-[var(--coral-deep)]">
        <Star4 size={10} />
        {copy.platform} · 种草笔记
      </div>
      <div className="hand flex h-[68px] items-end pb-[8px] text-[28px] leading-none text-[#cdbfae]">
        标题将在这里落笔
        <span className="c06-caret" />
      </div>
      <p className="text-[15.5px] text-[#b3a594]">需求：{request.text}</p>
    </div>
  )
}

function FlowStage06() {
  const { phase, cycle } = usePhaseLoop(steps, 'stick')
  const idx = steps.findIndex((s) => s.id === phase)
  const genPhase: GenPhase = phase === 'spread' ? 'idle' : phase === 'start' ? 'generating' : phase === 'stick' ? 'done' : 'reveal'
  const fake: GenDemo = { phase: genPhase, runId: cycle + 1, run: () => {}, busy: true }
  const frames = candidateById['06'].keyframes
  const circled = phase === 'circle' || phase === 'stick'
  const stuck = phase === 'stick'
  return (
    <Paper06 tone="card" className="h-[400px]" bodyClassName="flex h-[400px] flex-col">
      <div className="flex items-center gap-3 border-b border-dashed border-[var(--line)] px-5 py-3">
        <span className="hand text-[18px] leading-none">生成流程</span>
        <span className="num text-[13px] text-[var(--mute)]">auto loop · 9.0s</span>
        <div className="ml-auto flex items-center gap-1">
          {frames.map((k, i) => (
            <span
              key={k.t}
              className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] ${
                i === idx ? 'bg-[var(--char)] text-[var(--paper)]' : i < idx ? 'text-[var(--coral-deep)]' : 'text-[var(--faint)]'
              }`}
            >
              <span className="num text-[12px] opacity-80">{k.t}</span>
              {k.title}
            </span>
          ))}
        </div>
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="relative w-[470px] shrink-0 overflow-hidden border-r border-dashed border-[var(--line)]">
          <div
            aria-hidden="true"
            key={phase === 'land' ? `land${cycle}` : 'rest'}
            className={`c06-paper !rounded-none ${phase === 'land' ? 'c06-land' : ''}`}
            data-tone="sheet"
            style={{ inset: '14px 18px 0 18px' }}
          />
          <div className="absolute left-[18px] top-[14px] h-[540px] w-[640px] origin-top-left scale-[0.68]">
            <div aria-hidden="true" className="c06-rules absolute inset-0" />
            <div className="relative pl-[76px] pr-[68px] pt-[14px]">
              {phase === 'spread' ? (
                <Empty06 />
              ) : phase === 'start' ? (
                <Skeleton06 />
              ) : (
                <Document06
                  key={`${cycle}-${circled ? 'c' : 'l'}`}
                  reveal={phase === 'land'}
                  toolbar={false}
                  notes={circled}
                  marks={circled}
                  ringDelay={phase === 'circle' ? 120 : undefined}
                />
              )}
            </div>
          </div>
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[var(--card)] to-transparent" />
          {stuck && (
            <div className="absolute left-1/2 top-5 z-10 -translate-x-1/2">
              <Toast06 />
            </div>
          )}
        </div>
        <div className="flex flex-1 flex-col gap-4 p-5">
          <Generate06 gen={fake} />
          <div className="flex items-center gap-4">
            <div className="relative shrink-0">
              <OrbitGauge06 key={stuck ? `g${cycle}` : 'idle'} value={stuck ? brandScore.total : 0} runId={stuck ? cycle + 1 : 0} size={88} />
              <span className="num absolute inset-0 flex items-center justify-center text-[26px]">{stuck ? brandScore.total : '—'}</span>
            </div>
            <div>
              <div className="text-[12px] text-[var(--mute)]">品牌一致性</div>
              <div className="hand mt-1 text-[15px] leading-snug">
                星轨绕行到 92
                <br />
                末端落下一颗星
              </div>
            </div>
          </div>
          <div className="mt-auto flex h-[118px] items-end justify-center gap-2">
            {imageGen.results.map((r, i) =>
              stuck ? (
                <Polaroid06
                  key={`${cycle}-${r.scene}`}
                  scene={r.scene}
                  label={r.label}
                  tilt={[-4, 2, -2][i]}
                  w={82}
                  h={118}
                  className="c06-stick"
                  style={{ animationDelay: `${i * 160}ms` }}
                />
              ) : (
                <div key={r.scene} className="h-[118px] w-[82px] rounded-[3px] border border-dashed border-[rgba(122,107,94,.45)]" />
              ),
            )}
          </div>
        </div>
      </div>
    </Paper06>
  )
}

function DemoCard06({
  title,
  spec,
  children,
  className = '',
  tilt = 0,
}: {
  title: string
  spec: string
  children: ReactNode
  className?: string
  tilt?: number
}) {
  return (
    <Paper06 tilt={tilt} className={className} bodyClassName="flex h-full flex-col p-4">
      <span className="hand text-[17px] leading-none">{title}</span>
      <div className="flex min-h-0 flex-1 items-center justify-center">{children}</div>
      <div className="rounded-[4px] border border-dashed border-[var(--line)] px-2.5 py-1.5 font-mono text-[10.5px] leading-[1.5] text-[var(--mute)]">
        {spec}
      </div>
    </Paper06>
  )
}

function Hero06() {
  const rnd = seeded(6)
  const dots = Array.from({ length: 36 }, () => [rnd() * 820, rnd() * 220, rnd() * 1.4 + 0.4] as const)
  return (
    <section className="relative flex h-[220px] items-center overflow-hidden rounded-[6px] bg-[var(--char)] px-12 shadow-[0_18px_30px_-20px_rgba(42,36,32,.8)]">
      <svg className="absolute inset-0" width="820" height="220" aria-hidden="true">
        {dots.map(([x, y, r], i) => (
          <circle key={i} cx={x} cy={y} r={r} fill={C06.paper} opacity={0.14 + (i % 4) * 0.08} />
        ))}
        <path d="M-20 250C160 70 520 10 860 70" fill="none" stroke={C06.coral} strokeOpacity=".55" strokeWidth="1.5" strokeDasharray="0.1 8" strokeLinecap="round" />
        <path d="M-20 290C200 120 560 70 860 120" fill="none" stroke={C06.paper} strokeOpacity=".16" strokeWidth="1" strokeDasharray="0.1 6" strokeLinecap="round" />
      </svg>
      <div className="relative">
        <Logo06 size={84} tile={false} onDark animated />
        <div className="mt-5 text-[12.5px] text-[#bdb0a0]">标志循环 · 星轨描出 900ms，四芒星回弹落定，3.2s 一轮</div>
      </div>
      <div className="relative ml-auto grid gap-2 text-[11.5px] text-[#efe5d6]">
        {[
          ['星轨', '遮罩 scaleX 0 → 1 · 900ms'],
          ['星芒', 'scale .45 → 1 · 回弹'],
          ['闪烁', 'opacity 0 → 1 → 0 · 3.2s'],
        ].map(([k, v]) => (
          <div key={k} className="flex items-center gap-3 rounded-[4px] bg-white/[0.06] px-3 py-2">
            <span className="hand w-9 text-[14px] text-[var(--apricot)]">{k}</span>
            <span className="font-mono text-[11px]">{v}</span>
          </div>
        ))}
      </div>
    </section>
  )
}

export default function Motion06() {
  const c = candidateById['06']
  const noteTick = useTicker(2800)
  const stickTick = useTicker(3600)
  const chartTick = useTicker(5200)
  const waiting: GenDemo = { phase: 'generating', runId: 0, run: () => {}, busy: true }
  return (
    <div className="c06 c06-desk relative h-[900px] w-[1440px] overflow-hidden px-10 pt-8">
      <header className="flex items-center gap-4">
        <Logo06 variant="mark" size={40} />
        <div>
          <div className="num text-[13px] text-[var(--mute)]">06 · Paper Orbit · Motion</div>
          <h2 className="hand text-[26px] leading-tight">动效预览 · 纸张物理</h2>
        </div>
        <p className="ml-6 max-w-[560px] text-[13px] leading-[1.7] text-[var(--mute)]">{c.motion.principle}</p>
        <div className="ml-auto">
          <MotionChip06 />
        </div>
      </header>

      <div className="mt-6 flex gap-6">
        <div className="flex w-[820px] shrink-0 flex-col gap-6">
          <Hero06 />
          <FlowStage06 />
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          <div className="flex h-[250px] gap-6">
            <DemoCard06 title="便签落定" spec="Y −14 → 0 · rotate −3° → 0 · 420ms 回弹" className="flex-1" tilt={-0.8}>
              <Paper06
                key={noteTick}
                tone="note"
                tilt={-1.6}
                tape={{ x: 62, y: -9, w: 54, r: -4 }}
                className="c06-settle w-[176px]"
                bodyClassName="px-3.5 pb-3 pt-4"
              >
                <div className="hand text-[15px] leading-none">需求便签</div>
                <p className="mt-2 text-[11px] leading-[1.6] text-[var(--mute)]">突出冷泡方便和桂花香气，语气温和克制、有画面感。</p>
              </Paper06>
            </DemoCard06>
            <DemoCard06 title="起笔 · 生成按钮" spec="星星沿圆轨 rotate 360° · 1.2s 线性循环" className="flex-1" tilt={0.6}>
              <div className="w-full space-y-7">
                <Generate06 gen={waiting} className="!h-[46px] !gap-2 !px-3 !text-[13px]" />
                <div className="flex justify-center text-[var(--coral)]">
                  <OrbitLoader06 className="scale-[2.4]" />
                </div>
              </div>
            </DemoCard06>
          </div>
          <DemoCard06
            title="手绘圈选 · 拍立得 · 星轨描线"
            spec="圈选 dashoffset 1 → 0 · 700ms；拍立得 scale 1.12 → 1、rotate 6° → 0 · 间隔 160ms；折线描线 900ms"
            className="h-[370px]"
            tilt={-0.4}
          >
            <div className="w-full">
              <div className="flex items-center gap-5">
                <div className="flex shrink-0 gap-1.5 pt-1">
                  {imageGen.results.map((r, i) => (
                    <Polaroid06
                      key={`${stickTick}-${r.scene}`}
                      scene={r.scene}
                      label={r.label}
                      tilt={[-4, 2.5, -1.5][i]}
                      w={70}
                      h={100}
                      className="c06-stick"
                      style={{ animationDelay: `${i * 160}ms` }}
                    />
                  ))}
                </div>
                <p key={stickTick} className="text-[14px] leading-[2.1]">
                  一袋茶包丢进矿泉水瓶，
                  <span className="c06-hl">
                    三分钟就能喝
                    <Ring06 draw delay={300} />
                  </span>
                  ；
                  <span className="c06-hl">
                    零糖零卡
                    <Ring06 draw delay={520} />
                  </span>
                  ，刚好替掉下午那杯奶茶。
                </p>
              </div>
              <div className="mt-2">
                <TrendChart06 w={476} h={168} reveal={chartTick + 1} compact />
              </div>
            </div>
          </DemoCard06>
        </div>
      </div>

      <footer className="absolute inset-x-10 bottom-7">
        <Paper06 tone="sheet" tilt={-0.25} bodyClassName="flex items-center gap-6 px-5 py-3.5">
          {c.motion.tokens.map((t) => (
            <div key={t.label} className="shrink-0">
              <div className="text-[11px] text-[var(--mute)]">{t.label}</div>
              <div className="mt-0.5 font-mono text-[12px]">{t.value}</div>
            </div>
          ))}
          <span className="h-9 w-px shrink-0 bg-[var(--line)]" />
          <p className="flex-1 text-[12px] leading-[1.65] text-[var(--mute)]">
            <Icon name="eye" size={13} className="mr-1 inline-block align-[-2px] text-[var(--coral)]" />
            只给容器倾角与位移，文字始终水平。开启系统「减少动态效果」或关闭顶部开关后，循环全部停止，流程停在终态：正文完整、手绘圈可见、星轨评分{' '}
            {brandScore.total}、三张拍立得已贴好。
          </p>
        </Paper06>
      </footer>
    </div>
  )
}

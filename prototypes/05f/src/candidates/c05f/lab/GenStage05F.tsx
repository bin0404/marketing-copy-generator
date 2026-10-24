import { useCallback, useEffect, useRef, useState, type AnimationEvent, type CSSProperties, type PointerEvent } from 'react'
import type { GenDemo, GenPhase } from '../../../shared/motion'
import { STAR06 } from '../../c06/theme06'
import { orbitPath, orbitPt } from '../../c08/theme08'
import Generate05F from '../Generate05F'
import Orbit05F, { CANVAS05F } from '../Orbit05F'
import { orbit05F, plan05F, versionRange05F } from '../channels05f'
import { useLabMotion, type LabTier } from './labMotion05F'

/* Orbit geometry, solved exactly as Orbit05F does, so the courier rides the drawn ring. */
const { w: W, h: H } = CANVAS05F
const CX = W / 2
const CY = H / 2
const SAT_W = 160
const DX = CX - 12 - SAT_W / 2
const DY = 172
const RX = 348
const RY = DY / Math.sqrt(1 - (DX / RX) ** 2)
const OUTER = { rx: RX + 24, ry: RY + 20 }

/** One clockwise lap starting at the sand port on the left (270°), where the static design already marks a dot. */
const LAP = `M${CX - RX} ${CY}A${RX} ${RY} 0 1 1 ${CX + RX} ${CY}A${RX} ${RY} 0 1 1 ${CX - RX} ${CY}Z`
const OUTER_RING = orbitPath(CX, CY, OUTER.rx, OUTER.ry)
const LAP_MS = 2400

/** Arc-length share from the port to `deg`, so a constant-speed courier reaches each card on time. */
function shareFromPort(deg: number) {
  const len = (span: number) => {
    let s = 0
    let [px, py] = orbitPt(CX, CY, RX, RY, 270)
    for (let d = 0.5; d <= span; d += 0.5) {
      const [x, y] = orbitPt(CX, CY, RX, RY, 270 + d)
      s += Math.hypot(x - px, y - py)
      px = x
      py = y
    }
    return s
  }
  return len((deg - 270 + 360) % 360) / len(360)
}
/** Satellite i sits on the ring at (CX ± DX, CY ± DY) — left/right by i % 2, top/bottom by row. */
const ARRIVALS = orbit05F.slice(0, 4).map((_, i) => {
  const sin = ((i % 2 === 1 ? 1 : -1) * DX) / RX
  const cos = ((i < 2 ? 1 : -1) * DY) / RY
  const deg = ((Math.atan2(sin, cos) * 180) / Math.PI + 360) % 360
  return Math.round(LAP_MS * shareFromPort(deg))
})

type Step = 'idle' | 'write' | 'rise' | 'deliver' | 'seal'
const PHASE: Record<Step, GenPhase> = { idle: 'idle', write: 'generating', rise: 'reveal', deliver: 'reveal', seal: 'done' }
const DELIVER_AT = 3400

/** Beats per tier. Content is readable at 2.4s in every tier; delivery and seal never block editing. */
const SCRIPT: Record<LabTier, readonly (readonly [Step, number])[]> = {
  full: [
    ['write', 0],
    ['rise', 2400],
    ['deliver', DELIVER_AT],
    ['seal', DELIVER_AT + LAP_MS],
    ['idle', DELIVER_AT + LAP_MS + 1800],
  ],
  lite: [
    ['write', 0],
    ['rise', 2400],
    ['seal', 3400],
    ['idle', 5000],
  ],
  off: [
    ['write', 0],
    ['seal', 700],
    ['idle', 1900],
  ],
}
const TOTAL: Record<LabTier, number> = { full: DELIVER_AT + LAP_MS + 1800, lite: 5000, off: 1900 }

const BEATS: { step: Step; code: string; name: string; at: string; note: string }[] = [
  { step: 'write', code: 'M08 · M13', name: '起笔 · 笔迹书写', at: '0 – 2.4s', note: '墨晕从按下点散开，按钮上的星跃起；墨迹逐行写满骨架' },
  { step: 'rise', code: 'M14', name: '潮涌浮字', at: '2.4 – 3.4s', note: '文字随一道水线浮出纸面，此刻已可阅读、编辑' },
  { step: 'deliver', code: 'M15', name: '星轨投递', at: '3.4 – 5.8s', note: '四角星从沙色港口出发，沿轨道逐一点亮平台卡' },
  { step: 'seal', code: 'M15', name: '封缄', at: '5.8s', note: '邮戳落下、潮汐封印回弹，提示条出现' },
]
const ORDER: Step[] = ['idle', 'write', 'rise', 'deliver', 'seal']

type Ripple = { id: number; x: number; y: number }

export default function GenStage05F() {
  const { level } = useLabMotion()
  const [step, setStep] = useState<Step>('idle')
  const [runId, setRunId] = useState(0)
  const [runTier, setRunTier] = useState<LabTier>('full')
  const [runKey, setRunKey] = useState(0)
  const [arrived, setArrived] = useState(0)
  const [ripples, setRipples] = useState<Ripple[]>([])
  const timers = useRef<number[]>([])
  const press = useRef<{ x: number; y: number } | null>(null)
  const cta = useRef<HTMLDivElement>(null)
  const plan = plan05F(versionRange05F.initial)

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }
  useEffect(() => clear, [])
  // Changing tier mid-run settles on the finished frame immediately — no half-played sequence.
  useEffect(() => {
    clear()
    setStep('idle')
  }, [level])

  const run = useCallback(() => {
    clear()
    setArrived(0)
    setRunTier(level)
    setRunKey((k) => k + 1)
    // M08 ink bloom: from the press point, or the button centre for keyboard starts.
    if (level !== 'off' && cta.current) {
      const el = cta.current
      const at = press.current ?? { x: el.offsetWidth / 2, y: el.offsetHeight / 2 }
      setRipples((list) => [...list.slice(-2), { id: Date.now(), ...at }])
    }
    press.current = null
    for (const [s, at] of SCRIPT[level]) {
      const fire = () => {
        if (s === 'rise' || (s === 'seal' && level === 'off')) setRunId((r) => r + 1)
        setStep(s)
      }
      if (at === 0) fire()
      else timers.current.push(window.setTimeout(fire, at))
    }
    if (level === 'full') {
      ARRIVALS.forEach((ms) => timers.current.push(window.setTimeout(() => setArrived((a) => a + 1), DELIVER_AT + ms)))
    } else {
      timers.current.push(window.setTimeout(() => setArrived(4), level === 'lite' ? 2400 : 700))
    }
  }, [level])

  const gen: GenDemo = { phase: PHASE[step], runId, run, busy: step !== 'idle' }
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    const s = r.width / el.offsetWidth || 1 // the Artboard scales the stage
    press.current = { x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s }
  }
  const dropRipple = (e: AnimationEvent<HTMLSpanElement>, id: number) => {
    if (e.target === e.currentTarget) setRipples((list) => list.filter((r) => r.id !== id))
  }

  // Orbit05F fills its parent's width, so the stage pins the production canvas size (332 + 788 = 1120).
  const vars = { ...Object.fromEntries(ARRIVALS.map((ms, i) => [`--arr${i + 1}`, `${ms}ms`])), width: W, height: H } as CSSProperties
  const at = ORDER.indexOf(step)
  const courier = runTier === 'full'
  return (
    <div className="c05 c05f flex h-[754px] w-[1120px] overflow-hidden rounded-[14px] bg-[var(--paper)] shadow-[0_40px_90px_-40px_rgba(6,43,47,.45),0_0_0_1px_var(--line)]">
      <aside className="flex w-[332px] shrink-0 flex-col border-r border-[var(--line)] px-7 pb-6 pt-7">
        <p className="c05-meta">D1 · M08 · M13 · M14 · M15 ｜ 环境 M01 · M02</p>
        <h3 className="serif mt-2 text-[24px] font-bold leading-tight">一封信的涨潮</h3>
        <p className="mt-2.5 text-[13px] leading-[1.75] text-[var(--mute)]">
          使用正式版的信纸、轨道与「起笔·生成」按钮，只叠加动效层。点击按钮观看完整一次生成。
        </p>

        <div ref={cta} className="mlab-cta relative mt-6" onPointerDown={onPointerDown}>
          <Generate05F gen={gen} plan={plan} />
          <span className="mlab-cta-clip" aria-hidden="true">
            {ripples.map((r) => (
              <span key={r.id} className="mlab-ink" style={{ left: r.x, top: r.y }} onAnimationEnd={(e) => dropRipple(e, r.id)}>
                <i />
              </span>
            ))}
          </span>
        </div>

        <ol className="mt-7 space-y-1" aria-label="生成节拍">
          {BEATS.map((b) => {
            const state = step === b.step ? 'on' : at > ORDER.indexOf(b.step) ? 'past' : 'todo'
            const skipped = runKey > 0 && b.step === 'deliver' && runTier !== 'full'
            return (
              <li key={b.step} className="mlab-beat" data-state={skipped ? 'skip' : state}>
                <span className="mlab-beat-dot" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[13px] font-medium">{b.name}</span>
                    <span className="c05-meta ml-auto shrink-0">{b.at}</span>
                  </div>
                  <p className="mt-0.5 text-[11.5px] leading-[1.6] text-[var(--mute)]">
                    <span className="mono mr-1.5 text-[10.5px] text-[var(--tide)]">{b.code}</span>
                    {skipped ? '精简 / 关闭档：跳过投递，勾选随浮字直接出现' : b.note}
                  </p>
                </div>
              </li>
            )
          })}
        </ol>

        <div className="mlab-track mt-5" aria-hidden="true">
          {runKey > 0 && <span key={runKey} className="mlab-track-head" style={{ animationDuration: `${TOTAL[runTier]}ms` }} />}
        </div>

        <div className="mt-auto grid grid-cols-2 gap-2.5">
          <div className="mlab-stat">
            <span className="c05-meta">投递</span>
            <span className="mt-1 flex items-baseline gap-1" aria-live="polite">
              <span key={arrived} className="mlab-count serif text-[22px] font-bold leading-none">
                {arrived}
              </span>
              <span className="text-[12px] text-[var(--mute)]">/ {Math.min(4, orbit05F.length)} 平台</span>
            </span>
          </div>
          <div className="mlab-stat">
            <span className="c05-meta">额外等待</span>
            <span className="mt-1 flex items-baseline gap-1">
              <span className="serif text-[22px] font-bold leading-none">0</span>
              <span className="text-[12px] text-[var(--mute)]">秒 · 2.4s 可读</span>
            </span>
          </div>
        </div>
      </aside>

      <div className="mlab-gen relative isolate shrink-0" data-step={step} data-courier={courier ? 'on' : 'off'} style={vars}>
        <Orbit05F gen={gen} plan={plan} />
        <Overlay05F step={step} />
      </div>
    </div>
  )
}

/** M02 caustic light patches in the empty corners (canvas units). */
const CAUSTICS = [
  { cx: 120, cy: 96, rx: 130, ry: 70, cls: '' },
  { cx: 690, cy: 660, rx: 150, ry: 74, cls: ' mlab-caustic-b' },
  { cx: 676, cy: 90, rx: 110, ry: 56, cls: ' mlab-caustic-c' },
]

/** Sits between the rings (z auto) and the letter / cards (z 2–3): it can never cover text. */
function Overlay05F({ step }: { step: Step }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
      {/* HTML layers animating only transform / opacity, so the compositor moves them without repainting the sea. */}
      {CAUSTICS.map((c) => (
        <span
          key={c.cx}
          className={`mlab-caustic mlab-amb p05-bg${c.cls}`}
          style={{ left: c.cx - c.rx, top: c.cy - c.ry, width: c.rx * 2, height: c.ry * 2 }}
        />
      ))}
      <svg className="absolute inset-0" width={W} height={H} viewBox={`0 0 ${W} ${H}`}>
        {/* M15 pen trail: the courier draws the orbit as it goes */}
        {(step === 'deliver' || step === 'seal') && (
          <g className="mlab-trail-g">
            <path className="mlab-trail" d={LAP} pathLength={1} fill="none" stroke="#2FB3A3" strokeOpacity=".28" strokeWidth="7" strokeLinecap="round" />
            <path className="mlab-trail" d={LAP} pathLength={1} fill="none" stroke="#F2C46D" strokeWidth="2.2" strokeLinecap="round" />
          </g>
        )}
      </svg>
      {/* M02 star sand drifting on the outer ring */}
      {[
        { dur: 64, phase: 0.08, c: '#F2C46D', s: 9 },
        { dur: 82, phase: 0.42, c: '#2FB3A3', s: 7 },
        { dur: 100, phase: 0.71, c: '#F2C46D', s: 6 },
      ].map((p, i) => (
        <span
          key={i}
          className="mlab-speck mlab-amb p05-bg"
          style={{
            offsetPath: `path("${OUTER_RING}")`,
            offsetDistance: `${p.phase * 100}%`,
            animationDuration: `${p.dur}s`,
            animationDelay: `${-p.dur * p.phase}s`,
          }}
        >
          <svg width={p.s} height={p.s} viewBox="0 0 24 24" style={{ marginLeft: -p.s / 2, marginTop: -p.s / 2 }}>
            <path d={STAR06} fill={p.c} />
          </svg>
        </span>
      ))}
      {/* M15 the courier: logo star with a sand tail, passing behind every card */}
      {step === 'deliver' && (
        <span className="mlab-courier" style={{ offsetPath: `path("${LAP}")` }}>
          <i className="mlab-courier-tail" />
          <i className="mlab-courier-glow" />
          <svg className="mlab-courier-star" width="22" height="22" viewBox="0 0 24 24">
            <path d={STAR06} fill="#F2C46D" stroke="#062B2F" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
        </span>
      )}
    </div>
  )
}

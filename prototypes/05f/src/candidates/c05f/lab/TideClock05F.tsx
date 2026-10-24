import { useEffect, useState, type CSSProperties, type MouseEvent } from 'react'
import { useSvgId } from '../../../shared/motion'
import { STAR06 } from '../../c06/theme06'
import { useLabMotion } from './labMotion05F'

type Mode = 'dawn' | 'day' | 'dusk' | 'night'
const MODES: { id: Mode; label: string; range: string; greet: string }[] = [
  { id: 'dawn', label: '晨', range: '05–08', greet: '早安' },
  { id: 'day', label: '昼', range: '08–17', greet: '午后好' },
  { id: 'dusk', label: '暮', range: '17–19', greet: '傍晚好' },
  { id: 'night', label: '夜', range: '19–05', greet: '夜深了，早点休息' },
]
const modeAt = (h: number): Mode => (h >= 5 && h < 8 ? 'dawn' : h >= 8 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'dusk' : 'night')

const VW = 1000
const VH = 380
/** A wave strip `period` wider than the scene, so a one-period slide loops seamlessly. */
function wave(y: number, amp: number, period: number) {
  let d = `M0 ${y}`
  for (let x = 0; x < VW + period; x += period) d += `q${period / 4} ${-amp} ${period / 2} 0t${period / 2} 0`
  return `${d}V${VH}H0Z`
}
const STARS: [number, number, number][] = [
  [64, 40, 1.4], [148, 92, 1], [236, 30, 1.2], [318, 70, 1], [402, 22, 1.5], [470, 104, 1],
  [612, 36, 1.2], [690, 96, 1], [880, 34, 1.4], [946, 88, 1.1], [540, 64, 0.9], [770, 132, 0.9],
]
const WEEDS: [number, number, number][] = [
  [34, 1, 0], [52, 0.8, 0.8], [70, 1.15, 1.6], [940, 0.9, 0.4], [962, 1.1, 1.2],
]
const GLOW: [number, number][] = [
  [120, 364], [210, 352], [330, 370], [470, 358], [590, 372], [720, 356], [836, 368], [900, 350],
]

type Ripple = { id: number; x: number; y: number }

export default function TideClock05F() {
  const { play } = useLabMotion()
  const [pick, setPick] = useState<Mode | 'auto'>('auto')
  const [now, setNow] = useState(() => new Date())
  const [jump, setJump] = useState(0)
  const [ripples, setRipples] = useState<Ripple[]>([])
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 60_000)
    return () => window.clearInterval(t)
  }, [])
  const auto = modeAt(now.getHours())
  const mode = pick === 'auto' ? auto : pick
  const meta = MODES.find((m) => m.id === mode)!
  const time = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`

  const leap = (x = 690, y = 342) => {
    setJump((j) => j + 1)
    if (play) setRipples((list) => [...list.slice(-2), { id: Date.now(), x, y }])
  }
  const onSea = (e: MouseEvent<SVGSVGElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    // The scene uses xMidYMid slice: undo the cover scale and centring.
    const s = Math.max(r.width / VW, r.height / VH)
    const x = (e.clientX - r.left - (r.width - VW * s) / 2) / s
    const y = (e.clientY - r.top - (r.height - VH * s) / 2) / s
    if (y > 280) leap(x, y)
  }

  return (
    <div className="c05 c05f flex flex-col overflow-hidden rounded-[14px] md:flex-row bg-[var(--paper)] shadow-[0_30px_70px_-40px_rgba(6,43,47,.45),0_0_0_1px_var(--line)]">
      <aside className="flex w-full shrink-0 flex-col border-b border-[var(--line)] px-7 py-7 md:w-[300px] md:border-b-0 md:border-r">
        <p className="c05-meta">D4 · M03 – M07</p>
        <h3 className="serif mt-2 text-[24px] font-bold leading-tight">潮汐时钟</h3>
        <p className="mt-2.5 text-[13px] leading-[1.75] text-[var(--mute)]">
          P05 身份卡的页眉随本地时间换景，问候语同步。生灵只在这类留白区域出现，不进入表单与正文。
        </p>
        <div className="mt-5 rounded-[10px] border border-[var(--line)] bg-white px-4 py-3">
          <div className="c05-meta">问候预览</div>
          <div key={mode} className="mlab-greet serif mt-1 text-[18px] font-bold">
            {meta.greet}，林知夏
          </div>
        </div>
        <div className="mlab-seg mt-4" role="group" aria-label="时段">
          <button type="button" aria-pressed={pick === 'auto'} onClick={() => setPick('auto')}>
            自动
          </button>
          {MODES.map((m) => (
            <button key={m.id} type="button" aria-pressed={pick === m.id} onClick={() => setPick(m.id)} title={m.range}>
              {m.label}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[12px] text-[var(--mute)]">
          自动：本地 <span className="mono">{time}</span> → {MODES.find((m) => m.id === auto)!.label} · 换景 1.6s
        </p>
        <button type="button" className="mlab-btn-ghost mt-4 self-start" onClick={() => leap()}>
          让鱼跃出（或点击海面）
        </button>
        <div className="mt-auto pt-6">
          <dl className="space-y-1.5 text-[12px]">
            {[
              ['动态背景', '天空、星光、海浪、纸船'],
              ['动物装饰', '海鸥、跃鱼'],
              ['植物装饰', '海草、夜光'],
            ].map(([k, v]) => (
              <div key={k} className="flex gap-2">
                <dt className="w-[60px] shrink-0 font-medium">{k}</dt>
                <dd className="text-[var(--mute)]">{v}</dd>
              </div>
            ))}
          </dl>
          <p className="pt-2.5 text-[11.5px] text-[var(--faint)]">对应 P05「系统偏好」三个开关，可分别关闭。</p>
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <Scene05F mode={mode} jump={jump} ripples={ripples} onSea={onSea} onRippleEnd={(id) => setRipples((l) => l.filter((r) => r.id !== id))} />
      </div>
    </div>
  )
}

function Scene05F({
  mode,
  jump,
  ripples,
  onSea,
  onRippleEnd,
}: {
  mode: Mode
  jump: number
  ripples: Ripple[]
  onSea: (e: MouseEvent<SVGSVGElement>) => void
  onRippleEnd: (id: number) => void
}) {
  const sky = useSvgId('sky')
  const glow = useSvgId('sun')
  const moon = useSvgId('moon')
  return (
    <svg className="mlab-scene block h-full w-full cursor-pointer" data-mode={mode} viewBox={`0 0 ${VW} ${VH}`} preserveAspectRatio="xMidYMid slice" onClick={onSea} role="img" aria-label={`潮汐时钟场景：${MODES.find((m) => m.id === mode)!.label}`}>
      <defs>
        <linearGradient id={sky} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" className="mlab-sky-top" />
          <stop offset="1" className="mlab-sky-bot" />
        </linearGradient>
        <radialGradient id={glow}>
          <stop offset="0" stopColor="#F7E2AD" stopOpacity=".6" />
          <stop offset="1" stopColor="#F7E2AD" stopOpacity="0" />
        </radialGradient>
        <mask id={moon}>
          <rect x="-30" y="-30" width="60" height="60" fill="#fff" />
          <circle cx="8" cy="-6" r="15" fill="#000" />
        </mask>
      </defs>
      <rect width={VW} height={VH} fill={`url(#${sky})`} />

      {/* M03 sky: stars, sun and moon travel on one arc */}
      <g className="mlab-stars">
        {STARS.map(([x, y, r], i) => (
          <circle key={i} className="mlab-tw mlab-amb p05-bg" cx={x} cy={y * 1.6} r={r} fill="#F8FBFA" style={{ animationDelay: `${-i * 0.7}s` }} />
        ))}
        {[
          [286, 84],
          [826, 170],
        ].map(([x, y]) => (
          <path key={x} className="mlab-tw mlab-amb p05-bg" transform={`translate(${x - 5} ${y - 5}) scale(.42)`} d={STAR06} fill="#F2C46D" />
        ))}
      </g>
      <g className="mlab-sun">
        <circle r="80" fill={`url(#${glow})`} />
        <circle r="24" className="mlab-sun-disc" />
      </g>
      <g className="mlab-moon">
        <circle r="60" fill={`url(#${glow})`} opacity=".5" />
        <circle r="18" fill="#F7E2AD" mask={`url(#${moon})`} />
      </g>

      {/* far sea, then the boat half sunk behind the mid sea */}
      <path className="mlab-sea mlab-sea-far mlab-wave mlab-amb p05-bg" style={{ animationDuration: '14s', '--p': '-120px' } as CSSProperties} d={wave(278, 4, 120)} />
      <g transform="translate(280 312)">
        <g className="mlab-boat-drift mlab-amb p05-bg">
          <g className="mlab-boat-bob mlab-amb p05-bg">
            <path d="M-5 -6V-30L-19 -6Z" fill="#E6F2EF" stroke="#0B3A3E" strokeWidth="1.1" strokeLinejoin="round" />
            <path d="M-2 -4V-40L17 -6Z" fill="#F8FBFA" stroke="#0B3A3E" strokeWidth="1.1" strokeLinejoin="round" />
            <path transform="translate(-6.5 -50) scale(.38)" d={STAR06} fill="#F2C46D" />
            <path d="M-24 -3H24L15 8H-15Z" fill="#F8FBFA" stroke="#0B3A3E" strokeWidth="1.2" strokeLinejoin="round" />
            <circle className="mlab-lantern" cx="10" cy="-9" r="2.6" fill="#F2C46D" />
          </g>
        </g>
      </g>
      <path className="mlab-sea mlab-sea-mid mlab-wave mlab-amb p05-bg" style={{ animationDuration: '9s', '--p': '-96px' } as CSSProperties} d={wave(308, 5, 96)} />

      {/* M05 gulls: rest at x0, sweep from --a to --b */}
      <g className="mlab-gulls">
        {[
          { y: 118, x0: 640, a: '-700px', b: '420px', dur: 26, delay: -9, s: 1 },
          { y: 152, x0: 700, a: '-760px', b: '360px', dur: 31, delay: -21, s: 0.75 },
        ].map((g) => (
          <g key={g.y} transform={`translate(${g.x0} ${g.y}) scale(${g.s})`}>
            <g className="mlab-gull mlab-amb p05-fauna" style={{ '--a': g.a, '--b': g.b, animationDuration: `${g.dur}s`, animationDelay: `${g.delay}s` } as CSSProperties}>
              <g className="mlab-gull-bob mlab-amb p05-fauna">
                <path className="mlab-gull-wing mlab-amb p05-fauna" d="M-13 0Q-6.5-8 0 0Q6.5-8 13 0" fill="none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </g>
            </g>
          </g>
        ))}
      </g>

      {/* M06 fish: hidden under the near sea at rest; every 9s (or on click) it leaps 110px */}
      <g transform="translate(640 356)" className="mlab-fishes" data-j={jump ? 1 : 0}>
        <g key={jump} className="mlab-fish-x mlab-amb p05-fauna">
          <g className="mlab-fish-y mlab-amb p05-fauna">
            <g className="mlab-fish-r mlab-amb p05-fauna">
              <path d="M-11 0Q0-7 11 0Q0 7-11 0ZM10 0l7-5.5v11Z" fill="#F2C46D" stroke="#9a6b2a" strokeWidth=".8" strokeLinejoin="round" />
              <circle cx="-5.5" cy="-1" r="1" fill="#062B2F" />
            </g>
          </g>
        </g>
      </g>
      <path className="mlab-sea mlab-sea-near mlab-wave mlab-amb p05-bg" style={{ animationDuration: '6s', '--p': '-80px' } as CSSProperties} d={wave(336, 6, 80)} />
      <g transform="translate(640 334)" className="mlab-splashes" data-j={jump ? 1 : 0}>
        <ellipse key={`a${jump}`} className="mlab-splash mlab-splash-a mlab-amb p05-fauna" rx="16" ry="3.6" />
        <ellipse key={`b${jump}`} className="mlab-splash mlab-splash-b mlab-amb p05-fauna" cx="110" rx="16" ry="3.6" />
      </g>
      {ripples.map((r) => (
        <ellipse key={r.id} className="mlab-ripple" cx={r.x} cy={r.y} rx="26" ry="5.5" onAnimationEnd={() => onRippleEnd(r.id)} />
      ))}

      {/* M07 sea grass (front) and night glow */}
      {WEEDS.map(([x, s, delay]) => (
        <path
          key={x}
          className="mlab-weed mlab-amb p05-flora"
          style={{ animationDelay: `${-delay * 2}s`, animationDuration: `${5 + delay * 1.2}s` }}
          d={`M${x} ${VH}q-7 ${-18 * s} 0 ${-36 * s}t0 ${-34 * s}t0 ${-26 * s}`}
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
        />
      ))}
      <g className="mlab-glow">
        {GLOW.map(([x, y], i) => (
          <circle key={x} className="mlab-plankton mlab-amb p05-flora" cx={x} cy={y} r={i % 3 ? 1.6 : 2.3} style={{ animationDelay: `${-i * 0.9}s` }} />
        ))}
      </g>
    </svg>
  )
}

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import Icon from '../../../shared/Icon'
import { navItems } from '../../../shared/content'
import { STAR06 } from '../../c06/theme06'
import { traitKeys, traitMeta } from '../brand05f'
import { useLabMotion } from './labMotion05F'

export default function Feedback05F() {
  return (
    <div className="c05 c05f grid grid-cols-1 gap-5 md:grid-cols-2 2xl:grid-cols-3">
      <Specimen
        code="M09"
        name="收藏星爆"
        where="P01 页头 · P04 作品卡"
        spec="点击即切换状态；星形 520ms 回弹填色，8 枚星屑 620ms 散开（精简档减半）。取消收藏无动效。"
      >
        <FavSpecimen />
      </Specimen>
      <Specimen
        code="M10"
        name="封缄入库"
        where="P01 保存 → 侧栏「作品」"
        spec="按钮文案立即变为「已存入」；封缄信封 760ms 沿弧线飞入侧栏，落点 420ms 回弹并冒出 +1。"
      >
        <SaveSpecimen />
      </Specimen>
      <Specimen
        code="M11"
        name="潮水开关"
        where="P05 偏好 · 全站开关"
        spec="水位 420ms 涨落，浮标 380ms 回弹后轻点一下水面；波纹只在开启时流动。仅本地演示，不写入偏好。"
      >
        <SwitchSpecimen />
      </Specimen>
      <Specimen
        code="M12"
        name="退潮回弹"
        where="P05 表单 · 全站校验"
        spec="校验失败：输入框 420ms 阻尼摇摆，一道退潮色带由右向左退去，提示文字下沉入场。光标与输入不受影响。"
      >
        <ValidateSpecimen />
      </Specimen>
      <Specimen
        code="M16"
        name="数字涨潮"
        where="P02 指标卡 · 趋势线"
        spec="筛选变化：数字逐位滚动 700ms（每位错峰 40ms）；趋势线 1.1s 画出，浮标随笔尖前进。示例数据。"
      >
        <OdometerSpecimen />
      </Specimen>
      <Specimen
        code="M17"
        name="雷达绽放"
        where="P03 语气雷达"
        spec="切换版本：五个顶点 620ms 回弹插值，数值同步计数，中心泛起一圈涟漪；旧版本留作虚线参照。"
      >
        <RadarSpecimen />
      </Specimen>
    </div>
  )
}

function Specimen({ code, name, where, spec, children }: { code: string; name: string; where: string; spec: string; children: ReactNode }) {
  return (
    <section className="c05-card flex flex-col overflow-hidden">
      <header className="flex items-baseline gap-2 px-5 pt-4">
        <span className="mono text-[11px] text-[var(--tide)]">{code}</span>
        <h4 className="text-[14.5px] font-semibold">{name}</h4>
        <span className="c05-meta ml-auto">{where}</span>
      </header>
      <div className="mlab-spec-stage relative mx-5 mt-3 flex h-[188px] items-center justify-center overflow-hidden rounded-[10px]">
        {children}
      </div>
      <p className="px-5 pb-4 pt-3 text-[12px] leading-[1.7] text-[var(--mute)]">{spec}</p>
    </section>
  )
}

/* ---------- M09 收藏星爆 ---------- */
function FavSpecimen() {
  return (
    <div className="flex items-center gap-8">
      <div className="flex flex-col items-start gap-2">
        <span className="c05-meta">页头操作</span>
        <div className="flex items-center gap-1 rounded-[9px] border border-[var(--line)] bg-[var(--paper)] p-1">
          <span className="c05-ghost !h-8 text-[var(--mute)]">
            <Icon name="history" size={15} />
            历史
          </span>
          <FavButton variant="ghost" />
        </div>
      </div>
      <div className="flex flex-col items-start gap-2">
        <span className="c05-meta">作品卡</span>
        <div className="relative w-[150px] overflow-hidden rounded-[10px] border border-[var(--line)] bg-white">
          <div className="h-[54px] bg-[linear-gradient(135deg,#dcefea,#f4faf8)]" />
          <div className="px-2.5 pb-2.5 pt-2">
            <div className="serif truncate text-[12.5px] font-bold">双11 · 小红书种草</div>
            <div className="c05-meta mt-0.5">v3 · 10·31</div>
          </div>
          <span className="absolute right-1.5 top-1.5">
            <FavButton variant="card" />
          </span>
        </div>
      </div>
    </div>
  )
}

function FavButton({ variant }: { variant: 'ghost' | 'card' }) {
  const { play } = useLabMotion()
  const [on, setOn] = useState(false)
  const [burst, setBurst] = useState(0)
  const toggle = () => {
    const next = !on
    setOn(next)
    if (next && play) setBurst((b) => b + 1)
  }
  return (
    <button
      type="button"
      className={variant === 'ghost' ? 'c05-ghost mlab-fav !h-8' : 'mlab-fav mlab-fav-card'}
      data-on={on}
      aria-pressed={on}
      aria-label={variant === 'card' ? (on ? '取消收藏' : '收藏') : undefined}
      onClick={toggle}
    >
      <span className="mlab-fav-ic">
        <span key={on ? `on${burst}` : 'off'} className="mlab-fav-glyph">
          <Icon name="star" size={15} />
        </span>
        {on && burst > 0 && (
          <span key={burst} className="mlab-burst" aria-hidden="true">
            <b />
            {Array.from({ length: 8 }, (_, i) => (
              <i
                key={i}
                className={i % 2 ? 'mlab-extra' : undefined}
                style={{ '--a': `${i * 45 + 22}deg`, '--d': `${i % 2 ? 15 : 22}px`, color: i % 3 === 0 ? '#2FB3A3' : '#F2C46D' } as CSSProperties}
              >
                <svg viewBox="0 0 24 24" width="7" height="7">
                  <path d={STAR06} fill="currentColor" />
                </svg>
              </i>
            ))}
          </span>
        )}
      </span>
      {variant === 'ghost' && (on ? '已收藏' : '收藏')}
    </button>
  )
}

/* ---------- M10 封缄入库 ---------- */
type Flight = { id: number; sx: number; sy: number; dx: number; dy: number }

function SaveSpecimen() {
  const { play } = useLabMotion()
  const [saved, setSaved] = useState(false)
  const [fly, setFly] = useState<Flight | null>(null)
  const box = useRef<HTMLDivElement>(null)
  const from = useRef<HTMLSpanElement>(null)
  const to = useRef<HTMLSpanElement>(null)
  const save = () => {
    if (saved) return
    setSaved(true) // state first — the flight is only an echo
    if (!play || !box.current || !from.current || !to.current) return
    const b = box.current.getBoundingClientRect()
    const s = from.current.getBoundingClientRect()
    const d = to.current.getBoundingClientRect()
    const sx = s.left + s.width / 2 - b.left
    const sy = s.top + s.height / 2 - b.top
    setFly({ id: Date.now(), sx, sy, dx: d.left + d.width / 2 - b.left - sx, dy: d.top + d.height / 2 - b.top - sy })
  }
  return (
    <div ref={box} className="relative flex h-full w-full bg-white">
      <div className="flex w-[46px] shrink-0 flex-col items-center gap-1.5 bg-[var(--abyss)] pt-3">
        {navItems.map((n) => (
          <span
            key={n.id}
            ref={n.id === 'library' ? to : undefined}
            className="mlab-mrail"
            data-on={n.id === 'create'}
          >
            <span key={n.id === 'library' ? (fly?.id ?? 0) : 0} className={n.id === 'library' && fly ? 'mlab-land grid place-items-center' : 'grid place-items-center'}>
              <Icon name={n.icon} size={15} />
            </span>
            {n.id === 'library' && fly && (
              <span key={fly.id} className="mlab-plus">
                +1
              </span>
            )}
          </span>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col px-4 pb-3 pt-3.5">
        <div className="c05-meta">母稿 · 小红书 · 未保存</div>
        <div className="serif mt-1 text-[14px] font-bold">一盒好茶，替你说出口的谢谢</div>
        <div className="mt-2 space-y-[7px]">
          {[96, 100, 72].map((w) => (
            <div key={w} className="h-[7px] rounded-[3px] bg-[#e6f0ed]" style={{ width: `${w}%` }} />
          ))}
        </div>
        <div className="mt-auto flex items-center border-t border-dashed border-[var(--line)] pt-2.5">
          {saved ? (
            <button type="button" className="text-[11.5px] text-[var(--faint)] underline-offset-2 hover:underline" onClick={() => (setSaved(false), setFly(null))}>
              重置
            </button>
          ) : (
            <span className="text-[11.5px] text-[var(--faint)]">字数 486</span>
          )}
          <button type="button" className="mlab-save ml-auto" data-on={saved} onClick={save}>
            <span ref={from} key={String(saved)} className={saved ? 'c05f-gen-pop grid place-items-center' : 'grid place-items-center'}>
              <Icon name={saved ? 'check' : 'save'} size={14} stroke={saved ? 2.4 : 1.8} />
            </span>
            {saved ? '已存入作品库 · v4' : '保存到作品库'}
          </button>
        </div>
      </div>
      {fly && (
        <span key={fly.id} className="mlab-fly" style={{ left: fly.sx, top: fly.sy, '--dx': `${fly.dx}px`, '--dy': `${fly.dy}px` } as CSSProperties} aria-hidden="true">
          <span className="mlab-fly-y">
            <svg width="22" height="16" viewBox="0 0 22 16">
              <rect x=".75" y=".75" width="20.5" height="14.5" rx="2" fill="#fff" stroke="#0E6E6A" strokeWidth="1.5" />
              <path d="M1.6 1.8 11 9l9.4-7.2" fill="none" stroke="#0E6E6A" strokeWidth="1.5" strokeLinejoin="round" />
              <path transform="translate(7.6 6) scale(.28)" d={STAR06} fill="#F2C46D" />
            </svg>
          </span>
        </span>
      )}
    </div>
  )
}

/* ---------- M11 潮水开关 ---------- */
function SwitchSpecimen() {
  const [vals, setVals] = useState([true, true, false])
  const rows = [
    { name: '生成完成提示音', sub: '起笔完成时轻响一声' },
    { name: '动态背景', sub: '潮汐、星砂与光晕' },
    { name: '动物装饰', sub: '海鸥、跃鱼' },
  ]
  return (
    <div className="w-[300px] divide-y divide-dashed divide-[var(--line)] rounded-[10px] border border-[var(--line)] bg-white px-4">
      {rows.map((r, i) => (
        <div key={r.name} className="flex items-center gap-3 py-2.5">
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-medium">{r.name}</div>
            <div className="text-[11.5px] text-[var(--faint)]">{r.sub}</div>
          </div>
          <TideSwitch label={r.name} on={vals[i]} onChange={(v) => setVals((list) => list.map((x, k) => (k === i ? v : x)))} />
        </div>
      ))}
    </div>
  )
}

function TideSwitch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  const [n, setN] = useState(0)
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      className="mlab-sw"
      data-on={on}
      onClick={() => {
        onChange(!on)
        setN((x) => x + 1)
      }}
    >
      <span className="mlab-sw-water" aria-hidden="true">
        <svg className="mlab-sw-wave mlab-amb" width="92" height="34" viewBox="0 0 92 34">
          <path d="M0 5q5.75-4 11.5 0t11.5 0t11.5 0t11.5 0t11.5 0t11.5 0t11.5 0t11.5 0V34H0Z" fill="#0E6E6A" />
        </svg>
      </span>
      <span className="mlab-sw-knob" aria-hidden="true">
        <i key={n} className={n ? 'mlab-sw-bob' : undefined} />
      </span>
    </button>
  )
}

/* ---------- M12 退潮回弹 ---------- */
function ValidateSpecimen() {
  const [value, setValue] = useState('')
  const [state, setState] = useState<'idle' | 'error' | 'ok'>('idle')
  const [n, setN] = useState(0)
  const submit = () => {
    const v = value.trim()
    setState(/^1\d{10}$/.test(v) || /^\S+@\S+\.\S+$/.test(v) ? 'ok' : 'error')
    setN((x) => x + 1)
  }
  return (
    <form
      className="w-[280px]"
      noValidate
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <label htmlFor="mlab-account" className="text-[12px] font-medium text-[var(--mute)]">
        手机号 / 邮箱
      </label>
      {/* Alternating keyframe names restart the shake without remounting the input (focus stays). */}
      <div className="mlab-field mt-1.5" data-state={state} data-n={n % 2}>
        <Icon name="mail" size={15} />
        <input
          id="mlab-account"
          value={value}
          placeholder="name@yunbi.studio"
          autoComplete="off"
          aria-invalid={state === 'error'}
          aria-describedby="mlab-account-msg"
          onChange={(e) => {
            setValue(e.target.value)
            if (state !== 'idle') setState('idle')
          }}
        />
        {state === 'ok' && (
          <span className="c05f-gen-pop grid place-items-center text-[var(--tide)]">
            <Icon name="check" size={15} stroke={2.4} />
          </span>
        )}
      </div>
      <p id="mlab-account-msg" className="mt-1.5 h-[18px] text-[12px] leading-[18px]" aria-live="polite">
        {state === 'error' && (
          <span key={n} className="mlab-err">
            请输入正确的手机号或邮箱
          </span>
        )}
        {state === 'ok' && <span className="text-[var(--tide)]">格式正确，可以继续</span>}
      </p>
      <div className="mt-2 flex items-center gap-3">
        <button type="submit" className="mlab-btn">
          提交
        </button>
        <button
          type="button"
          className="text-[12px] text-[var(--tide)] underline-offset-2 hover:underline"
          onClick={() => {
            setValue(value ? '' : 'lin@yunbi.studio')
            setState('idle')
          }}
        >
          {value ? '清空' : '填入示例'}
        </button>
        <span className="c05-meta ml-auto">先留空提交</span>
      </div>
    </form>
  )
}

/* ---------- M16 数字涨潮 ---------- */
const RANGES = {
  d7: { label: '近 7 天', sales: '128,460', rate: '4.82', delta: '+12.4%', pts: [0.32, 0.4, 0.36, 0.5, 0.46, 0.58, 0.55, 0.66, 0.62, 0.74, 0.7, 0.82] },
  d30: { label: '近 30 天', sales: '536,190', rate: '5.17', delta: '+8.9%', pts: [0.2, 0.28, 0.42, 0.38, 0.5, 0.62, 0.56, 0.6, 0.72, 0.68, 0.84, 0.9] },
} as const
type RangeId = keyof typeof RANGES
const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]
const SW = 236
const SH = 64

function Odometer({ text, className = '' }: { text: string; className?: string }) {
  const chars = text.split('')
  return (
    <span className={`mlab-odo ${className}`} aria-label={text}>
      {chars.map((ch, i) => {
        const pos = chars.length - i
        if (!/\d/.test(ch)) {
          return (
            <span key={`s${pos}`} aria-hidden="true">
              {ch}
            </span>
          )
        }
        return (
          <span key={`d${pos}`} className="mlab-digit" aria-hidden="true">
            <span className="mlab-digit-strip" style={{ transform: `translateY(${-Number(ch) * 10}%)`, transitionDelay: `${(pos - 1) * 40}ms` }}>
              {DIGITS.map((d) => (
                <span key={d}>{d}</span>
              ))}
            </span>
          </span>
        )
      })}
    </span>
  )
}

function OdometerSpecimen() {
  const [range, setRange] = useState<RangeId>('d7')
  const r = RANGES[range]
  const d = r.pts.map((v, i) => `${i ? 'L' : 'M'}${(6 + (i * (SW - 12)) / (r.pts.length - 1)).toFixed(1)} ${(SH - 6 - v * (SH - 14)).toFixed(1)}`).join('')
  return (
    <div className="flex w-full items-center gap-5 px-5">
      <div className="w-[150px] shrink-0">
        <div className="mlab-seg" role="group" aria-label="时间范围">
          {(Object.keys(RANGES) as RangeId[]).map((id) => (
            <button key={id} type="button" aria-pressed={range === id} onClick={() => setRange(id)}>
              {RANGES[id].label}
            </button>
          ))}
        </div>
        <div className="c05-meta mt-3">销售额</div>
        <div className="mt-0.5 flex items-baseline gap-0.5 text-[var(--ink)]">
          <span className="text-[13px]">¥</span>
          <Odometer text={r.sales} className="serif text-[24px] font-bold" />
        </div>
        <div className="mt-1.5 flex items-center gap-2">
          <span className="c05-meta">转化率</span>
          <Odometer text={r.rate} className="mono text-[13px] font-semibold text-[var(--ink)]" />
          <span className="text-[12px] text-[var(--mute)]">%</span>
          <span key={range} className="mlab-delta">{r.delta}</span>
        </div>
      </div>
      <div className="relative" style={{ width: SW, height: SH }}>
        <svg width={SW} height={SH} viewBox={`0 0 ${SW} ${SH}`} aria-hidden="true">
          {[0.25, 0.5, 0.75].map((y) => (
            <line key={y} x1="0" x2={SW} y1={SH * y} y2={SH * y} stroke="#e2eeeb" strokeDasharray="2 4" />
          ))}
          <path key={`a${range}`} className="mlab-area" d={`${d}L${SW - 6} ${SH}L6 ${SH}Z`} fill="rgba(47,179,163,.14)" />
          <path key={`l${range}`} className="mlab-draw" d={d} pathLength={1} fill="none" stroke="#0E6E6A" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        </svg>
        <span key={range} className="mlab-buoy" style={{ offsetPath: `path("${d}")` }} aria-hidden="true">
          <i />
        </span>
      </div>
    </div>
  )
}

/* ---------- M17 雷达绽放 ---------- */
const TONE = {
  v2: [62, 48, 70, 55, 66],
  v3: [78, 40, 84, 60, 74],
} as const
type ToneId = keyof typeof TONE

/** Back-out easing (slight overshoot), matching the 05F buoy curve. */
const backOut = (p: number) => {
  const c1 = 1.5
  return 1 + (c1 + 1) * (p - 1) ** 3 + c1 * (p - 1) ** 2
}

function useTween(target: readonly number[], ms: number, play: boolean) {
  const [v, setV] = useState<readonly number[]>(target)
  const cur = useRef<readonly number[]>(target)
  useEffect(() => {
    const from = cur.current
    if (!play) {
      cur.current = target
      setV(target)
      return
    }
    let raf = 0
    const t0 = performance.now()
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / ms)
      const next = from.map((x, i) => x + (target[i] - x) * backOut(p))
      cur.current = next
      setV(next)
      if (p < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [target, ms, play])
  return v
}

function RadarSpecimen() {
  const { play } = useLabMotion()
  const [ver, setVer] = useState<ToneId>('v2')
  const vals = useTween(TONE[ver], 620, play)
  const other = TONE[ver === 'v2' ? 'v3' : 'v2']
  const W = 228
  const Hh = 176
  const cx = W / 2
  const cy = 92
  const R = 60
  const pt = (i: number, v: number) => {
    const a = ((-90 + i * 72) * Math.PI) / 180
    return [cx + Math.cos(a) * R * (v / 100), cy + Math.sin(a) * R * (v / 100)] as const
  }
  const poly = (vs: readonly number[]) => vs.map((v, i) => pt(i, v).join(',')).join(' ')
  return (
    <div className="flex w-full items-center gap-4 px-5">
      <div className="w-[118px] shrink-0">
        <div className="mlab-seg" role="group" aria-label="品牌语气版本">
          {(Object.keys(TONE) as ToneId[]).map((id) => (
            <button key={id} type="button" aria-pressed={ver === id} onClick={() => setVer(id)}>
              语气 {id}
            </button>
          ))}
        </div>
        <p className="mt-3 text-[11.5px] leading-[1.65] text-[var(--mute)]">切换后对比上一版：实线为当前，虚线为另一版。</p>
      </div>
      <svg width={W} height={Hh} viewBox={`0 0 ${W} ${Hh}`} role="img" aria-label={`语气 ${ver}`}>
        {[25, 50, 75, 100].map((g) => (
          <polygon key={g} points={poly([g, g, g, g, g])} fill={g === 100 ? 'rgba(230,242,239,.55)' : 'none'} stroke="#dcebe7" />
        ))}
        {traitKeys.map((_, i) => {
          const [x, y] = pt(i, 100)
          return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#dcebe7" />
        })}
        <circle key={`r${ver}`} className="mlab-radar-ring" cx={cx} cy={cy} r={R} fill="none" stroke="#2FB3A3" strokeWidth="1.5" />
        <polygon points={poly(other)} fill="none" stroke="#9fb7b3" strokeWidth="1.2" strokeDasharray="3 3" />
        <polygon points={poly(vals)} fill="rgba(47,179,163,.2)" stroke="#0E6E6A" strokeWidth="1.8" strokeLinejoin="round" />
        {vals.map((v, i) => {
          const [x, y] = pt(i, v)
          return <circle key={`${ver}${i}`} className="mlab-vertex" style={{ animationDelay: `${i * 60}ms` }} cx={x} cy={y} r="2.8" fill="#fff" stroke="#0E6E6A" strokeWidth="1.6" />
        })}
        {traitKeys.map((k, i) => {
          const [x, y] = pt(i, 126)
          const anchor = Math.abs(x - cx) < 4 ? 'middle' : x > cx ? 'start' : 'end'
          return (
            <text key={k} x={x} y={y + (i === 0 ? -2 : 4)} textAnchor={anchor} className="fill-[var(--mute)] text-[10.5px]">
              {traitMeta[k].label}
              <tspan dx={3} className="mono fill-[var(--ink)] text-[10.5px] font-semibold">
                {Math.round(vals[i])}
              </tspan>
            </text>
          )
        })}
      </svg>
    </div>
  )
}

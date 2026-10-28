import Icon from '../../shared/Icon'
import { batch, brandScore } from '../../shared/content'
import { candidateById } from '../registry'
import { Sprout07 } from './Logo07'
import { C07 } from './theme07'
import './c07.css'

const specs = [
  '状态灯 opacity 1 → .3 → 1 · 2s 呼吸',
  '信号环 scale 1 → 1.06×1.7 · 600ms × 2 · 间隔 300ms',
  '扫描线 translateY −96 → 720 · 2.4s linear · 行淡入 360ms',
  '版本柱 scaleY 0 → 1 · 600ms · 间隔 90ms',
  '读数闪烁锁定 600ms · 叶片 rotate ±40° → 0 · 600ms',
]

const statusLine = ['STANDBY · 待机', 'TX · 发射', 'RX · 接收', 'GROW · 生长', 'OK · 绽放']
const buttonLine = ['生成文案与配图', '信号发射', '接收中', '接收中', `已生成 ${batch.total} 篇`]

/* Ruler: 0–3.6s so the 2.4s scan that starts at 1.1s is visible to its end. */
const W = 1344
const GAP = 16
const COL = (W - 4 * GAP) / 5
const SPAN = 3.6
const sx = (s: number) => (s / SPAN) * W

/** Measured from Workbench07: generating 1.1s, reveal 1.5s, bars delayed 800ms + 90ms each. */
const lanes = [
  { label: '信号环 × 2', spans: [[0, 0.6], [0.3, 0.9]], color: C07.signal },
  { label: '扫描线 2.4s · 逐行点亮', spans: [[1.1, 3.5]], color: C07.signal, inside: true },
  { label: '版本柱 8 × 90ms', spans: [[1.9, 3.13]], color: C07.moss },
  { label: '读数锁定 · 叶片展开', spans: [[2.6, 3.48]], color: C07.amber, inside: true },
]

/* Mini console geometry inside the 228 × 184 scene. */
const ROWS = [64, 100, 92, 100, 70, 100, 84]
const TEXT_W = 108
const SCAN_ROW = 4
/** Bars at 1.9s: the first versions are up, the rest still rising. */
const GROWTH = [1, 1, 1, 0.92, 0.74, 0.52, 0.3, 0.1]

function Eq07() {
  return (
    <span className="inline-flex h-[10px] items-end gap-[1.5px]" aria-hidden="true">
      {[0.5, 1, 0.7, 0.35].map((h, i) => (
        <i key={i} className="block w-[2px] rounded-[1px] bg-current" style={{ height: `${h * 100}%` }} />
      ))}
    </span>
  )
}

/** One keyframe of the console: status light, monitor rows, generate button, score and version bars. */
function Scene07({ step }: { step: number }) {
  const done = step === 4
  const busy = step >= 1 && step <= 3
  const ready = step < 3 ? 0 : step === 3 ? 3 : batch.total
  return (
    <div className="c07-well c07-grid relative h-[184px] overflow-hidden">
      <div
        className="mono absolute inset-x-0 top-0 flex h-[22px] items-center gap-1.5 border-b border-[var(--line)] bg-[var(--well)] px-2 text-[9.5px] tracking-[0.06em]"
        style={{ color: step === 1 ? C07.amber : done ? C07.signal : C07.sub }}
      >
        <span className={`c07-led ${step === 0 ? 'c07-breathe' : ''}`} data-tone={step === 1 ? 'amber' : undefined} />
        {statusLine[step]}
        <span className="ml-auto text-[var(--faint)]">
          {ready}/{batch.total}
        </span>
      </div>

      <div className="absolute bottom-[48px] left-2 right-[72px] top-[30px] overflow-hidden rounded-[3px] border border-[var(--line-2)] bg-[var(--panel)]">
        <span className="absolute inset-y-0 left-[14px] w-px bg-[var(--line)]" />
        {ROWS.map((w, i) => {
          const y = 9 + i * 14
          const title = i === 0
          const on = step >= 3 || (step === 2 && i < SCAN_ROW)
          const fill = on ? (title ? C07.ink : 'rgba(231,239,228,0.55)') : step === 0 && i > 1 ? 'transparent' : '#222924'
          return (
            <span
              key={i}
              className={`absolute left-[22px] rounded-full ${step === 1 ? 'c07-skel' : ''}`}
              style={{
                top: title ? y - 1 : y,
                height: title ? 6 : 4,
                width: (TEXT_W * w) / 100,
                background: step === 1 ? undefined : fill,
                animationDelay: step === 1 ? `${i * 0.12}s` : undefined,
              }}
            />
          )
        })}
        {step === 0 && <span className="c07-caret absolute left-[20px] text-[8px]" style={{ top: 9 + 2 * 14 - 2 }} />}
        {step >= 3 && (
          <>
            <span className="absolute h-[4px] rounded-full bg-[var(--signal)]" style={{ left: 22 + TEXT_W * 0.42, top: 9 + 2 * 14, width: TEXT_W * 0.3 }} />
            <span className="absolute h-[4px] rounded-full bg-[var(--signal)]" style={{ left: 22, top: 9 + 4 * 14, width: TEXT_W * 0.26 }} />
          </>
        )}
        {step === 2 && (
          <span
            className="absolute inset-x-0"
            style={{
              top: 9 + SCAN_ROW * 14 - 30,
              height: 32,
              background: 'linear-gradient(180deg, rgba(184,255,60,0), rgba(184,255,60,0.08) 72%, rgba(184,255,60,0.55) 96%, rgba(184,255,60,0))',
            }}
          />
        )}
      </div>

      <div className="absolute bottom-[10px] left-2 right-[72px] h-[26px]">
        {step === 1 && (
          <>
            <span className="absolute rounded-[7px] border-[1.5px] border-[var(--signal)] opacity-60" style={{ inset: '-5px -3px' }} />
            <span className="absolute rounded-[9px] border border-[var(--signal)] opacity-25" style={{ inset: '-10px -5px' }} />
          </>
        )}
        <div
          className="absolute inset-0 flex items-center gap-1.5 rounded-[5px] px-2 text-[10px] font-bold"
          style={busy ? { background: C07.well, color: C07.signal, boxShadow: 'inset 0 0 0 1px rgba(184,255,60,0.6)' } : { background: C07.signal, color: C07.bg }}
        >
          {busy ? <Eq07 /> : <Icon name={done ? 'check' : 'zap'} size={12} stroke={2.4} />}
          {buttonLine[step]}
          <span className="mono ml-auto text-[9px] font-medium opacity-70">{busy ? `${batch.platforms}×${batch.versions}` : done ? 'OK' : '⌘↵'}</span>
        </div>
      </div>

      <div className="absolute bottom-[10px] right-2 top-[30px] flex w-[56px] flex-col gap-2">
        <div className="flex h-[46px] shrink-0 flex-col items-center justify-center rounded-[3px] border border-[var(--line-2)] bg-[var(--panel)]">
          <span className="doto text-[22px]" style={{ color: done ? C07.signal : C07.faint }}>
            {done ? brandScore.total : '--'}
          </span>
          <span className="mono mt-1 text-[8.5px] text-[var(--faint)]">/ 100</span>
        </div>
        <div className="flex min-h-0 flex-1 items-end justify-center gap-[3px] rounded-[3px] border border-[var(--line-2)] bg-[var(--panel)] pb-1.5">
          {[0, 1, 2, 3].map((g) => (
            <span key={g} className="flex items-end gap-[2px]">
              {[0, 1].map((v) => {
                const n = g * 2 + v
                const f = step === 3 ? GROWTH[n] : done ? 1 : 0
                return (
                  <span key={v} className="relative block h-[52px] w-[4px] rounded-[1px] bg-[var(--off)]">
                    {f > 0 && <span className="absolute inset-x-0 bottom-0 rounded-[1px] bg-[var(--signal)]" style={{ height: `${f * 100}%` }} />}
                  </span>
                )
              })}
            </span>
          ))}
        </div>
      </div>

      {done && (
        <div className="absolute left-2 right-[72px] top-[44px] flex justify-center">
          <span className="flex items-center gap-1.5 rounded-[5px] border border-[rgba(184,255,60,0.45)] bg-[#1d231f] py-1 pl-1 pr-2.5 text-[10.5px] font-medium text-[var(--signal)] shadow-[0_10px_20px_-10px_rgba(0,0,0,0.9)]">
            <Sprout07 size={18} tile={false} onDark />
            已生成 {batch.total} 篇
          </span>
        </div>
      )}
    </div>
  )
}

function Lanes07({ marks }: { marks: number[] }) {
  const H = 96
  return (
    <section className="c07-mod mt-5 rounded-[8px] border border-[var(--line)]" style={{ width: W }}>
      <div className="mono flex h-[28px] items-center gap-2 border-b border-[var(--line)] px-3 text-[10.5px] tracking-[0.06em] text-[var(--faint)]">
        <span className="c07-led" data-tone="moss" />
        时序泳道 · 与工作台实际时长一致
        <span className="ml-auto">完成 2.6s · 扫描收尾 3.5s</span>
      </div>
      <svg width={W - 2} height={H} className="block" aria-hidden="true">
        {Array.from({ length: Math.floor(SPAN / 0.5) + 1 }, (_, i) => (
          <line key={i} x1={sx(i * 0.5)} x2={sx(i * 0.5)} y1="0" y2={H} stroke={C07.line} />
        ))}
        {marks.map((m) => (
          <line key={m} x1={sx(m)} x2={sx(m)} y1="0" y2={H} stroke={C07.signal} strokeOpacity=".35" strokeDasharray="2 4" />
        ))}
        {lanes.map((l, i) => {
          const y = 10 + i * 21
          // Bars that run to the end of the timeline carry their label inside, so the panel edge never clips it.
          const end = sx(l.spans[l.spans.length - 1][1])
          return (
            <g key={l.label}>
              {l.spans.map(([a, b]) => (
                <rect key={a} x={sx(a)} y={y} width={sx(b) - sx(a)} height="14" rx="2" fill={l.color} fillOpacity={l.spans.length > 1 ? 0.22 : 0.16} stroke={l.color} strokeOpacity=".55" />
              ))}
              <text x={l.inside ? end - 8 : end + 8} y={y + 11} textAnchor={l.inside ? 'end' : undefined} className="c07-svg-sc" fill={l.color}>
                {l.label}
              </text>
            </g>
          )
        })}
      </svg>
    </section>
  )
}

export default function Storyboard07() {
  const c = candidateById['07']
  const times = c.keyframes.map((k) => parseFloat(k.t))
  return (
    <div className="c07 c07-dots relative h-[900px] w-[1440px] overflow-hidden px-12 pt-9">
      <header className="flex items-end gap-6">
        <Sprout07 size={44} tile />
        <div className="shrink-0">
          <div className="mono text-[11px] tracking-[0.08em] text-[var(--faint)]">07 · SIGNAL GARDEN · STORYBOARD</div>
          <h2 className="mt-1.5 text-[28px] font-bold leading-none">生成流程 · 五帧关键帧</h2>
        </div>
        <p className="ml-4 max-w-[600px] pb-0.5 text-[13px] leading-[1.7] text-[var(--sub)]">
          从点击「生成文案与配图」到绽放共 2.6s。荧光绿只在信号出现时亮起：信号环发射，扫描线自上而下点亮文字，版本柱自底部生长，最后点阵读数锁定在{' '}
          {brandScore.total}。
        </p>
        <span className="c07-chip ml-auto" data-on="true">
          <Icon name="clock" size={13} />
          总时长 2.6s · 扫描 2.4s
        </span>
      </header>

      <svg className="mt-7 block overflow-visible" width={W} height="78" aria-hidden="true">
        <line x1="0" x2={W} y1="22" y2="22" stroke={C07.line2} strokeWidth="1.2" />
        {Array.from({ length: Math.round(SPAN * 10) + 1 }, (_, i) => (
          <line key={i} x1={sx(i / 10)} x2={sx(i / 10)} y1="22" y2={i % 5 ? 27 : 32} stroke={i % 5 ? C07.line2 : C07.faint} />
        ))}
        {Array.from({ length: Math.floor(SPAN / 0.5) + 1 }, (_, i) => (
          <text key={i} x={sx(i * 0.5)} y="46" textAnchor={i === 0 ? 'start' : 'middle'} className="c07-svg" fill={C07.faint}>
            {(i * 0.5).toFixed(1)}s
          </text>
        ))}
        {c.keyframes.map((k, i) => {
          const x = sx(times[i])
          const cx = i * (COL + GAP) + COL / 2
          return (
            <g key={k.t}>
              <path d={`M${x} 22C${x} 52 ${cx} 48 ${cx} 78`} fill="none" stroke={C07.signal} strokeOpacity=".5" strokeWidth="1.2" strokeDasharray="2 4" />
              <circle cx={x} cy="22" r="9" fill="none" stroke={C07.signal} strokeOpacity=".35" />
              <circle cx={x} cy="22" r="4.5" fill={C07.signal} />
            </g>
          )
        })}
      </svg>

      <div className="flex" style={{ gap: GAP }}>
        {c.keyframes.map((k, i) => (
          <section
            key={k.t}
            className="c07-mod flex h-[392px] min-w-0 flex-1 flex-col rounded-[8px] border p-3.5"
            style={{ borderColor: i === 4 ? 'rgba(184,255,60,0.45)' : C07.line }}
          >
            <div className="flex items-center justify-between">
              <span className="mono text-[12px] tracking-[0.06em] text-[var(--faint)]">F0{i + 1}</span>
              <span className="c07-delta">{k.t}</span>
            </div>
            <div className="mt-1.5 text-[22px] font-bold leading-none">{k.title}</div>
            <div className="mt-3">
              <Scene07 step={i} />
            </div>
            <div className="mono mt-3 flex items-start gap-1.5 rounded-[4px] border border-[var(--line)] bg-[var(--well)] px-2.5 py-1.5 text-[10.5px] leading-[1.5] text-[var(--signal)]">
              <Icon name="zap" size={12} className="mt-[2px] shrink-0" />
              {specs[i]}
            </div>
            <p className="mt-2.5 text-[12.5px] leading-[1.7] text-[var(--sub)]">{k.body}</p>
          </section>
        ))}
      </div>

      <Lanes07 marks={times} />

      <footer className="absolute inset-x-12 bottom-8 grid grid-cols-3 gap-6 rounded-[8px] border border-[var(--line)] bg-[var(--panel)] px-6 py-3.5">
        {[
          ['静态阶段 · 关闭动效', `直接呈现 F05：监视器文字完整、${batch.total} 条版本柱就绪、点阵读数 ${brandScore.total}、嫩芽两片叶子展开。`],
          [
            '生成等待 · 关闭动效',
            `按钮切换为「信号发射 · 正在生成」与 ${batch.platforms} × ${batch.versions} 读数；不出现信号环与扫描线，0.7s 后直接显示整篇文案。`,
          ],
          ['环境动效', '状态灯 2s 呼吸与标志脉冲环只用于待机和展示页；生成过程中只保留扫描线与数据柱。'],
        ].map(([t, b]) => (
          <div key={t} className="flex gap-3">
            <span className="c07-led mt-[6px]" />
            <div>
              <div className="text-[12.5px] font-medium">{t}</div>
              <p className="mt-1 text-[12px] leading-[1.65] text-[var(--sub)]">{b}</p>
            </div>
          </div>
        ))}
      </footer>
    </div>
  )
}

import Icon from '../../shared/Icon'
import { candidateById } from '../registry'
import { brandScore } from '../../shared/content'
import Logo05 from './Logo05'
import './c05.css'

const notes = [
  '光标 opacity 1 ↔ 0 · 1.1s 阶跃',
  '按钮水波 translateX −26px · 1.1s 循环',
  '段落 Y 10 → 0 · opacity 0 → 1 · 800ms · 间隔 110ms',
  '高亮即时出现 · 建议卡 X 16 → 0 · 600ms',
  '潮位 Y 70 → 0 · 1.4s · 提示 Y −8 → 0',
]

function Lines({ n, ink = '#9fb6b2', widths = [100, 92, 100, 64] }: { n: number; ink?: string; widths?: number[] }) {
  return (
    <div className="space-y-[7px]">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="h-[4px] rounded-full" style={{ width: `${widths[i % widths.length]}%`, background: ink }} />
      ))}
    </div>
  )
}

function Scene05({ step }: { step: number }) {
  return (
    <div className="relative flex h-full gap-2 p-2.5">
      <div className="flex w-[62px] flex-col gap-1.5 rounded-[6px] bg-white p-2">
        <Lines n={4} ink="#cfe0dc" widths={[100, 86, 100, 54]} />
        <div className="mt-1 flex gap-1">
          <span className="h-2 w-4 rounded-[2px] bg-[rgba(47,179,163,.25)]" />
          <span className="h-2 w-4 rounded-[2px] bg-[rgba(47,179,163,.25)]" />
        </div>
        <div className="mt-auto flex h-[18px] items-center justify-center rounded-[4px] bg-[var(--tide)]">
          {step === 1 ? (
            <svg width="22" height="8" viewBox="0 0 22 8" aria-hidden="true">
              <path d="M1 4q2.5-3.5 5 0t5 0t5 0t5 0" fill="none" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" />
            </svg>
          ) : step >= 2 ? (
            <Icon name="check" size={10} stroke={2.6} className="text-white" />
          ) : (
            <Icon name="sparkles" size={10} className="text-white" />
          )}
        </div>
      </div>
      <div className="relative flex-1 overflow-hidden rounded-[6px] bg-white px-2.5 py-2.5">
        {step === 0 && (
          <>
            <div className="flex items-center gap-1">
              <div className="h-[7px] w-[60%] rounded-full bg-[#e2eeeb]" />
              <span className="h-[11px] w-[1.5px] bg-[var(--tide)]" />
            </div>
            <div className="mt-3">
              <Lines n={3} ink="#eef5f3" />
            </div>
          </>
        )}
        {step === 1 && (
          <>
            <div className="h-[7px] w-[70%] rounded-full bg-[#dcebe7]" />
            <div className="mt-3">
              <Lines n={7} ink="#e2eeeb" />
            </div>
          </>
        )}
        {step >= 2 && (
          <>
            <div className="h-[7px] w-[78%] rounded-full bg-[#10201f]" />
            <div className="relative mt-3 space-y-[7px]">
              {[100, 92, 100, 70, 100, 84, 58].map((w, i) => {
                const floating = step === 2 && i >= 5
                const hl = step >= 3 && (i === 1 || i === 4)
                return (
                  <div
                    key={i}
                    className="relative h-[4px] rounded-full"
                    style={{
                      width: `${w}%`,
                      background: '#4d6461',
                      opacity: floating ? 0.35 : 1,
                      transform: floating ? 'translateY(5px)' : undefined,
                    }}
                  >
                    {hl && <span className="absolute -inset-y-[2px] left-[30%] w-[38%] rounded-[2px] bg-[rgba(242,196,109,.85)]" />}
                  </div>
                )
              })}
              {step === 2 && (
                <span className="mono absolute -bottom-[2px] right-0 flex items-center gap-0.5 rounded bg-[#fbefd3] px-1 text-[9px] text-[#8a6418]">
                  ↑ 10px
                </span>
              )}
            </div>
          </>
        )}
        {step === 3 && (
          <div className="absolute bottom-2 right-[-14px] w-[70px] rounded-[5px] border border-[var(--line)] bg-white p-1.5 opacity-80 shadow-sm">
            <div className="flex items-center gap-1">
              <span className="size-[9px] rounded-full bg-[var(--sand)]" />
              <span className="h-[3px] flex-1 rounded-full bg-[#9fb6b2]" />
            </div>
            <span className="mono absolute -left-[34px] top-[6px] text-[9px] text-[#8a6418]">← 16px</span>
          </div>
        )}
        {step === 4 && (
          <>
            <div className="absolute left-1/2 top-1.5 flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full bg-[var(--abyss)] px-2 py-[3px] text-[9px] text-white">
              <Icon name="check" size={9} stroke={2.6} />
              已生成 8 篇
            </div>
            <div className="absolute bottom-2 right-2 flex size-[46px] items-end overflow-hidden rounded-full border border-[var(--line)] bg-[#f1f8f6]">
              <div className="h-[86%] w-full bg-[var(--tide)]" />
              <span className="serif absolute inset-0 flex items-center justify-center text-[14px] font-bold text-white">
                {brandScore.total}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default function Storyboard05() {
  const c = candidateById['05']
  const times = c.keyframes.map((k) => parseFloat(k.t))
  const total = times[times.length - 1]
  const W = 1328
  const colW = (W - 4 * 22) / 5
  return (
    <div className="c05 relative h-[900px] w-[1440px] overflow-hidden bg-[var(--paper)] px-14 pt-10">
      <header className="flex items-end gap-4">
        <Logo05 variant="mark" size={40} />
        <div>
          <div className="c05-meta">05 · TIDAL TYPE · KEYFRAMES</div>
          <h2 className="serif text-[26px] font-bold leading-tight">关键帧分镜 · 一次生成</h2>
        </div>
        <div className="ml-auto flex items-center gap-6 text-[12px] text-[var(--mute)]">
          <span>
            总时长 <span className="mono text-[var(--ink)]">{total.toFixed(1)}s</span>
          </span>
          <span>
            缓动 <span className="mono text-[var(--ink)]">{c.motion.tokens[0].value}</span>
          </span>
          <span>
            位移 <span className="mono text-[var(--ink)]">Y ≤ 10px</span>
          </span>
        </div>
      </header>

      <svg className="mt-8 block" width={W} height="74" aria-hidden="true">
        <line x1="0" x2={W} y1="20" y2="20" stroke="#CFE0DC" />
        {Array.from({ length: Math.round(total * 10) + 1 }, (_, i) => {
          const x = (i / (total * 10)) * W
          const major = i % 5 === 0
          return (
            <g key={i}>
              <line x1={x} x2={x} y1={major ? 12 : 16} y2="20" stroke={major ? '#8AA3A0' : '#CFE0DC'} />
              {major && (
                <text x={x} y="8" textAnchor={i === 0 ? 'start' : x > W - 10 ? 'end' : 'middle'} className="c05-axis">
                  {(i / 10).toFixed(1)}s
                </text>
              )}
            </g>
          )
        })}
        {times.map((t, i) => {
          const x = Math.min(W - 6, Math.max(6, (t / total) * W))
          const cx = i * (colW + 22) + colW / 2
          return (
            <g key={i}>
              <path d={`M${x} 26 C${x} 50 ${cx} 44 ${cx} 72`} fill="none" stroke="#2FB3A3" strokeDasharray="3 3" />
              <circle cx={x} cy="20" r="6" fill="#fff" stroke="#0E6E6A" strokeWidth="2" />
              <circle cx={x} cy="20" r="2.4" fill="#0E6E6A" />
            </g>
          )
        })}
      </svg>

      <div className="grid grid-cols-5 gap-[22px]">
        {c.keyframes.map((k, i) => (
          <article key={k.t} className="c05-card overflow-hidden">
            <div className="flex items-center justify-between px-4 pt-3.5">
              <span className="mono text-[11px] text-[var(--faint)]">F0{i + 1}</span>
              <span className="mono rounded-full bg-[var(--foam)] px-2 py-[2px] text-[11.5px] text-[var(--tide)]">{k.t}</span>
            </div>
            <div className="serif px-4 pt-1 text-[21px] font-bold">{k.title}</div>
            <div className="mx-4 mt-3 h-[178px] overflow-hidden rounded-[8px] border border-[var(--line)] bg-[var(--foam)]">
              <Scene05 step={i} />
            </div>
            <div className="mx-4 mt-3 flex items-start gap-1.5 rounded-[6px] bg-[rgba(242,196,109,.2)] px-2.5 py-1.5 text-[11px] leading-[1.5] text-[#6b4b0f]">
              <Icon name="zap" size={12} className="mt-[2px] shrink-0" />
              {notes[i]}
            </div>
            <p className="px-4 pb-4 pt-2.5 text-[12.5px] leading-[1.7] text-[var(--mute)]">{k.body}</p>
          </article>
        ))}
      </div>

      <footer className="absolute inset-x-14 bottom-9 grid grid-cols-3 gap-5">
        {[
          ['静态阶段 · 关闭动效', '直接呈现 F05：正文完整、卖点高亮、潮位 92，不播放上浮与水波。'],
          ['生成等待 · 关闭动效', '按钮文字切换为「生成中 · 4 平台 × 2 版」，水波静止为一条直线。'],
          ['环境动效', '标志水波与月亮的循环仅在展示页出现；工作台内只保留光标闪烁。'],
        ].map(([t, b]) => (
          <div key={t} className="rounded-[10px] border border-dashed border-[#b4d0c9] px-4 py-3">
            <div className="text-[12.5px] font-medium">{t}</div>
            <div className="mt-1 text-[12px] leading-[1.6] text-[var(--mute)]">{b}</div>
          </div>
        ))}
      </footer>
    </div>
  )
}

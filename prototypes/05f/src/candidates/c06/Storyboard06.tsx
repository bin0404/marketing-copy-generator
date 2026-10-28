import Icon from '../../shared/Icon'
import { batch, brandScore } from '../../shared/content'
import { candidateById } from '../registry'
import Logo06, { Ring06, Star4 } from './Logo06'
import { OrbitLoader06, Paper06 } from './Workbench06'
import { C06, STAR06 } from './theme06'
import './c06.css'

const specs = [
  '便签 Y −14 → 0 · rotate −3° → −1.6° · 420ms 回弹',
  '星星沿圆轨 rotate 360° · 1.2s 线性循环',
  '稿纸 rotate 3° → 0 · Y −14 → 0 · 700ms 回弹',
  '圈选 dashoffset 1 → 0 · 700ms · 间隔 160ms',
  '拍立得 scale 1.12 → 1 · rotate 6° → 0 · 间隔 160ms',
]

function Lines06({ n, ink, widths = [100, 88, 100, 70] }: { n: number; ink: string; widths?: number[] }) {
  return (
    <div className="space-y-[7px]">
      {Array.from({ length: n }, (_, i) => (
        <div key={i} className="h-[4px] rounded-full" style={{ width: `${widths[i % widths.length]}%`, background: ink }} />
      ))}
    </div>
  )
}

/** Miniature desk for one keyframe: request note, generate button, manuscript, polaroids. */
function Scene06({ step }: { step: number }) {
  const filled = step >= 2
  return (
    <div className="c06-desk relative h-full overflow-hidden">
      <div className="absolute left-[10px] top-[14px] h-[70px] w-[64px]">
        <div
          className="absolute inset-0 rounded-[2px] bg-[var(--note)] shadow-[0_6px_10px_-6px_rgba(120,60,20,.6)]"
          style={{ transform: 'rotate(-4deg)' }}
        />
        <span className="c06-tape" style={{ left: 17, top: -6, width: 30, height: 11, transform: 'rotate(-6deg)' }} />
        <div className="relative px-2 pt-3.5">
          <Lines06 n={4} ink="#e0ab89" widths={[100, 76, 100, 52]} />
        </div>
      </div>

      {step === 4 && (
        <div className="absolute left-[14px] top-[92px] size-[38px]">
          <svg width="38" height="38" viewBox="0 0 38 38" aria-hidden="true">
            <circle cx="19" cy="19" r="15" fill="none" stroke={C06.char} strokeOpacity=".3" strokeDasharray="1 3" />
            <circle
              cx="19"
              cy="19"
              r="15"
              fill="none"
              stroke={C06.coral}
              strokeWidth="2.2"
              strokeLinecap="round"
              pathLength={100}
              strokeDasharray={`${brandScore.total} 100`}
              transform="rotate(-90 19 19)"
            />
          </svg>
          <span className="num absolute inset-0 flex items-center justify-center text-[12px]">{brandScore.total}</span>
        </div>
      )}

      <div className="absolute bottom-[10px] left-[10px] flex h-[22px] w-[64px] items-center justify-center rounded-[5px] border border-[var(--char)] bg-[var(--coral)] text-white shadow-[2px_2px_0_var(--char)]">
        {step === 1 ? <OrbitLoader06 className="scale-[.8]" /> : step >= 2 ? <Icon name="check" size={11} stroke={2.6} /> : <Star4 size={10} />}
      </div>

      <div className="absolute bottom-[10px] left-[86px] right-[12px] top-[12px]">
        {step === 2 && (
          <div
            className="absolute inset-0 rounded-[2px] border border-dashed border-[var(--coral)] opacity-70"
            style={{ transform: 'translateY(-6px) rotate(3deg)' }}
          />
        )}
        <div className="absolute inset-0 rounded-[2px] bg-[var(--sheet)] shadow-[0_8px_14px_-8px_rgba(42,36,32,.5)]" />
        <div className="relative px-3 pt-3">
          {step === 0 && (
            <>
              <div className="h-[7px] w-[60%] rounded-full bg-[#e6dccd]" />
              <div className="mt-3">
                <Lines06 n={3} ink="#eee6da" />
              </div>
            </>
          )}
          {step === 1 && (
            <>
              <div className="c06-shimmer h-[7px] w-[60%] rounded-full" />
              <div className="mt-3 space-y-[7px]">
                {[100, 92, 100, 64, 86].map((w, i) => (
                  <div key={i} className="c06-shimmer h-[4px] rounded-full" style={{ width: `${w}%` }} />
                ))}
              </div>
            </>
          )}
          {filled && (
            <>
              <div className="h-[7px] w-[66%] rounded-full bg-[var(--char)]" />
              <div className="relative mt-3">
                <Lines06 n={6} ink="#bfb2a2" widths={[100, 90, 100, 74, 100, 58]} />
                {step >= 3 && (
                  <>
                    <span className="absolute left-[38%] top-[8px] h-[10px] w-[34%]">
                      <Ring06 width={1.4} />
                    </span>
                    <span className="absolute left-[4%] top-[41px] h-[10px] w-[30%]">
                      <Ring06 width={1.4} />
                    </span>
                    <span className="hand absolute right-0 top-[-17px] text-[10px] text-[var(--coral-deep)]">可作封面</span>
                  </>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      {step === 4 && (
        <>
          <div className="absolute bottom-[8px] right-[8px] flex gap-1">
            {['#E9C49B', '#CFD9DE', '#F2C48A'].map((c, i) => (
              <div
                key={c}
                className="h-[46px] w-[36px] bg-white p-[3px] pb-[9px] shadow-[0_5px_8px_-4px_rgba(42,36,32,.55)]"
                style={{ transform: `rotate(${[-6, 3, -2][i]}deg)` }}
              >
                <div className="size-full" style={{ background: c }} />
              </div>
            ))}
          </div>
          <div
            className="absolute left-1/2 top-[6px] flex items-center gap-1 whitespace-nowrap rounded-[3px] bg-[var(--char)] px-2 py-1 text-[9px] text-[var(--paper)]"
            style={{ transform: 'translateX(-50%) rotate(-2deg)' }}
          >
            <Icon name="check" size={9} stroke={2.6} className="text-[var(--coral)]" />
            已生成 {batch.total} 篇
          </div>
        </>
      )}
    </div>
  )
}

export default function Storyboard06() {
  const c = candidateById['06']
  const W = 1328
  const col = (W - 4 * 20) / 5
  const pos = (t: string) => (parseFloat(t) / 3) * W
  const tilts = [-1, 0.8, -0.6, 1, -0.8]
  return (
    <div className="c06 c06-desk relative h-[900px] w-[1440px] overflow-hidden px-14 pt-10">
      <header className="flex items-end gap-6">
        <Logo06 variant="mark" size={44} />
        <div>
          <div className="num text-[13px] text-[var(--mute)]">06 · Paper Orbit · Storyboard</div>
          <h2 className="hand mt-1 text-[30px] leading-none">生成流程 · 五帧关键帧</h2>
        </div>
        <p className="ml-6 max-w-[560px] pb-0.5 text-[13px] leading-[1.7] text-[var(--mute)]">
          从点击「生成文案与配图」到完成共 2.5s。纸张只给容器倾角，文字与表单始终水平；星轨与手绘圈都用描线画出。
        </p>
        <span className="c06-status ml-auto">
          <Icon name="clock" size={13} />
          总时长 2.5s · 节拍 0.1s
        </span>
      </header>

      <svg className="mt-8 block overflow-visible" width={W} height="78" aria-hidden="true">
        <line x1="0" x2={W} y1="22" y2="22" stroke={C06.char} strokeOpacity=".35" strokeWidth="1.2" />
        {Array.from({ length: 31 }, (_, i) => (
          <line
            key={i}
            x1={(i / 30) * W}
            x2={(i / 30) * W}
            y1="22"
            y2={i % 5 ? 27 : 32}
            stroke={C06.char}
            strokeOpacity={i % 5 ? 0.25 : 0.5}
          />
        ))}
        {[0, 0.5, 1, 1.5, 2, 2.5, 3].map((s) => (
          <text
            key={s}
            x={(s / 3) * W}
            y="46"
            textAnchor={s === 0 ? 'start' : s === 3 ? 'end' : 'middle'}
            className="c06-svg-num"
            fill={C06.faint}
          >
            {s.toFixed(1)}s
          </text>
        ))}
        {c.keyframes.map((k, i) => {
          const x = pos(k.t)
          const cx = i * (col + 20) + col / 2
          return (
            <g key={k.t}>
              <path d={`M${x} 22C${x} 52 ${cx} 48 ${cx} 78`} fill="none" stroke={C06.coral} strokeOpacity=".6" strokeWidth="1.2" strokeDasharray="2 4" />
              <path transform={`translate(${x - 9} 13) scale(.75)`} d={STAR06} fill={C06.coral} stroke={C06.sheet} strokeWidth="2" paintOrder="stroke" />
            </g>
          )
        })}
      </svg>

      <div className="flex gap-5">
        {c.keyframes.map((k, i) => (
          <Paper06
            key={k.t}
            tone={i === 4 ? 'sheet' : 'card'}
            tilt={tilts[i]}
            tape={{ x: 96, y: -10, w: 58, r: [-4, 3, -2, 5, -3][i], tone: i === 4 ? 'coral' : undefined }}
            className="flex-1"
            bodyClassName="flex h-[392px] flex-col p-3.5"
          >
            <div className="flex items-center justify-between">
              <span className="num text-[15px]">F0{i + 1}</span>
              <span className="rounded-full bg-[var(--char)] px-2 py-0.5 font-mono text-[10.5px] text-[var(--paper)]">{k.t}</span>
            </div>
            <div className="hand mt-1.5 text-[24px] leading-none">{k.title}</div>
            <div className="mt-3 h-[178px] bg-white p-[5px] shadow-[0_1px_2px_rgba(42,36,32,.12)]">
              <Scene06 step={i} />
            </div>
            <div className="mt-3 flex items-start gap-1.5 rounded-[3px] bg-[var(--note)] px-2.5 py-1.5 font-mono text-[10.5px] leading-[1.5] text-[var(--coral-deep)]">
              <Icon name="zap" size={12} className="mt-[2px] shrink-0" />
              {specs[i]}
            </div>
            <p className="mt-2.5 text-[12.5px] leading-[1.7] text-[var(--mute)]">{k.body}</p>
          </Paper06>
        ))}
      </div>

      <footer className="absolute inset-x-14 bottom-9">
        <Paper06 tone="sheet" tilt={-0.25} tape={{ x: 620, y: -9, w: 70, r: -2, tone: 'mist' }} bodyClassName="grid grid-cols-3 gap-6 px-6 py-4">
          {[
            ['静态阶段 · 关闭动效', `直接呈现 F05：正文完整、手绘圈与批注可见、三张拍立得已贴好、星轨评分 ${brandScore.total}。`],
            ['生成等待 · 关闭动效', `按钮文字切换为「生成中 · ${batch.platforms} 平台 × ${batch.versions} 版」，星星静止在圆轨顶端。`],
            ['环境动效', '标志的星轨描线与星芒闪烁只在展示页出现；工作台内只保留光标闪烁。'],
          ].map(([t, b]) => (
            <div key={t} className="flex gap-3">
              <Star4 size={12} className="mt-1 text-[var(--coral)]" />
              <div>
                <div className="text-[12.5px] font-medium">{t}</div>
                <p className="mt-1 text-[12px] leading-[1.65] text-[var(--mute)]">{b}</p>
              </div>
            </div>
          ))}
        </Paper06>
      </footer>
    </div>
  )
}

import type { CSSProperties, ReactNode } from 'react'
import Icon from '../../shared/Icon'
import ProductArt from '../../shared/ProductArt'
import { useGenerationDemo, type GenDemo } from '../../shared/motion'
import {
  batch,
  brandScore,
  copy,
  copyLength,
  editActions,
  imageGen,
  platforms,
  product,
  project,
  request,
  tone,
  versionTabs,
  type ArtScene,
  type Segment,
} from '../../shared/content'
import { Ring06, Star4 } from './Logo06'
import Shell06 from './Shell06'
import { art06, C06, STAR06 } from './theme06'

type Tape = { x: number; y: number; w?: number; r?: number; tone?: 'mist' | 'coral' }

/** A paper layer: only the paper (and its tape) tilts — the content above it stays level. */
export function Paper06({
  tone = 'card',
  tilt = 0,
  tape,
  className = '',
  bodyClassName = '',
  style,
  children,
}: {
  tone?: 'card' | 'sheet' | 'note' | 'mist' | 'graph' | 'char'
  tilt?: number
  tape?: Tape | Tape[]
  className?: string
  bodyClassName?: string
  style?: CSSProperties
  children?: ReactNode
}) {
  const tapes = tape ? (Array.isArray(tape) ? tape : [tape]) : []
  return (
    <div className={`relative ${className}`} style={style}>
      <div aria-hidden="true" className="c06-paper" data-tone={tone} style={tilt ? { transform: `rotate(${tilt}deg)` } : undefined} />
      {tapes.map((t, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="c06-tape"
          data-tone={t.tone}
          style={{ left: t.x, top: t.y, width: t.w ?? 56, transform: `rotate(${t.r ?? -4}deg)` }}
        />
      ))}
      <div className={`relative ${bodyClassName}`}>{children}</div>
    </div>
  )
}

export function Head06({ title, meta, className = '' }: { title: string; meta?: ReactNode; className?: string }) {
  return (
    <div className={`c06-head ${className}`}>
      <span className="hand text-[17px] leading-none">{title}</span>
      {meta && <span className="text-[11.5px] text-[var(--mute)]">{meta}</span>}
    </div>
  )
}

/** A star circling a dotted orbit — the generate button's loader. */
export function OrbitLoader06({ className = '' }: { className?: string }) {
  return (
    <span className={`relative inline-block size-[20px] shrink-0 ${className}`} aria-hidden="true">
      <svg className="absolute inset-0" width="20" height="20" viewBox="0 0 20 20">
        <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeOpacity=".5" strokeWidth="1.3" strokeDasharray="1.5 2.6" />
      </svg>
      <span className="c06-orbit absolute inset-0">
        <svg className="absolute left-[5px] top-[-2px]" width="10" height="10" viewBox="0 0 24 24">
          <path d={STAR06} fill="currentColor" />
        </svg>
      </span>
    </span>
  )
}

export function Generate06({ gen, className = '' }: { gen: GenDemo; className?: string }) {
  const label =
    gen.phase === 'generating'
      ? `生成中 · ${batch.platforms} 平台 × ${batch.versions} 版`
      : gen.phase === 'idle'
        ? '生成文案与配图'
        : `已生成 ${batch.total} 篇`
  return (
    <button type="button" onClick={gen.run} disabled={gen.busy} className={`c06-primary w-full ${className}`}>
      {gen.phase === 'generating' ? (
        <OrbitLoader06 />
      ) : gen.phase === 'idle' ? (
        <Star4 size={18} />
      ) : (
        <Icon name="check" size={18} stroke={2.2} />
      )}
      <span>{label}</span>
      {gen.phase === 'idle' && <span className="c06-kbd ml-auto">⌘ ↵</span>}
    </button>
  )
}

export default function Workbench06({ demo }: { demo?: GenDemo }) {
  const own = useGenerationDemo()
  const gen = demo ?? own
  return (
    <Shell06
      active="create"
      crumbs={[project.campaign, project.piece]}
      actions={
        <>
          <span className="c06-ghost">
            <Icon name="history" size={15} />
            历史版本
          </span>
          <span className="c06-ghost">
            <Icon name="bookmark" size={15} />
            收藏
          </span>
          <span className="c06-outline ml-1">
            <Icon name="download" size={15} />
            导出
          </span>
        </>
      }
    >
      <div className="relative flex h-full gap-6 px-7 pt-5">
        <BriefColumn06 gen={gen} />
        <Manuscript06 gen={gen} />
        <AssistColumn06 gen={gen} />
        <OrbitTrail06 gen={gen} />
      </div>
    </Shell06>
  )
}

/* ---- Left: request note, product clipping, tone, platforms -------------------------- */

function BriefColumn06({ gen }: { gen: GenDemo }) {
  return (
    <aside className="flex h-[760px] w-[318px] shrink-0 flex-col gap-4">
      <Paper06 tone="note" tilt={-1.6} tape={{ x: 120, y: -10, w: 72, r: -3 }} bodyClassName="px-[18px] pb-4 pt-5">
        <Head06 title="需求便签" meta={`${request.text.length} / ${request.limit}`} />
        <p className="mt-2.5 text-[13.5px] leading-[1.8]">
          {request.text}
          <span className="c06-caret" />
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          {tone.tags.map((t) => (
            <span key={t} className="c06-tag">
              {t}
            </span>
          ))}
          <span className="c06-tag-ghost">
            <Icon name="plus" size={11} />
            语气
          </span>
          <span className="ml-auto text-[11.5px] text-[var(--mute)]">建议 {request.length}</span>
        </div>
      </Paper06>

      <Paper06 tilt={0.7} tape={{ x: 228, y: -9, w: 58, r: 6, tone: 'mist' }} bodyClassName="px-4 pb-4 pt-4">
        <Head06 title="产品素材" meta={`已识别 ${product.points.length} 个卖点`} />
        <div className="mt-3 flex gap-3.5">
          <div className="relative size-[76px] shrink-0">
            <div
              className="absolute inset-0 bg-white p-[4px] pb-[12px] shadow-[0_6px_12px_-6px_rgba(42,36,32,.5)]"
              style={{ transform: 'rotate(-3deg)' }}
            >
              <div className="size-full overflow-hidden">
                <ProductArt scene="box" p={art06} label={`${product.name}产品图`} />
              </div>
            </div>
          </div>
          <div className="min-w-0 pt-0.5">
            <div className="text-[13.5px] font-medium leading-snug">{product.name}</div>
            <div className="mt-1 text-[11.5px] text-[var(--mute)]">
              {product.spec} · {product.image} · {product.imageSize}
            </div>
            <span className="c06-tag-ghost mt-2">
              <Icon name="upload" size={11} />
              替换产品图
            </span>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {product.points.map((p) => (
            <span key={p} className="c06-chip">
              <Icon name="check" size={11} stroke={2.4} className="text-[var(--coral)]" />
              {p}
            </span>
          ))}
        </div>
      </Paper06>

      <Paper06 tilt={-0.5} bodyClassName="px-4 pb-3.5 pt-4">
        <Head06 title="品牌语气" meta={`已学习 ${tone.learned} 篇 · ${tone.version}`} />
        <div className="mt-3 space-y-2">
          {tone.traits.map((t) => (
            <div key={t.label} className="flex items-center gap-3 text-[12px]">
              <span className="w-11 text-[var(--mute)]">{t.label}</span>
              <span className="c06-hatch relative h-[8px] flex-1 overflow-hidden rounded-full">
                <span className="absolute inset-y-0 left-0 rounded-full bg-[var(--coral)]" style={{ width: `${t.value}%` }} />
              </span>
              <span className="num w-7 text-right text-[14px]">{t.value}</span>
            </div>
          ))}
        </div>
      </Paper06>

      <Paper06 tilt={0.4} bodyClassName="px-4 pb-4 pt-4">
        <Head06 title="投放平台" meta={`${batch.platforms} 平台 × ${batch.versions} 版`} />
        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {platforms.map((p) => (
            <span key={p.id} className="c06-ticket" data-on={p.on}>
              {p.on && <Icon name="check" size={11} stroke={2.6} />}
              {p.name}
            </span>
          ))}
          <span className="c06-ticket">
            <Icon name="plus" size={11} />
            添加
          </span>
        </div>
      </Paper06>

      <div className="mt-auto">
        <Generate06 gen={gen} />
      </div>
    </aside>
  )
}

/* ---- Centre: ruled manuscript sheet ---------------------------------------------------- */

function Manuscript06({ gen }: { gen: GenDemo }) {
  const loading = gen.phase === 'generating'
  return (
    <section className="flex h-[760px] min-w-0 flex-1 flex-col">
      <div className="flex h-[34px] shrink-0 items-end gap-1 pl-3">
        {versionTabs.map((t, i) => (
          <span key={t.id} className="c06-vtab" data-on={i === 0}>
            {t.label}
          </span>
        ))}
        <span className="c06-vtab !px-2.5 text-[var(--faint)]">
          <Icon name="plus" size={13} />
        </span>
        <span className="c06-status mb-1.5 ml-auto">
          <span className="c06-dot" />
          草稿 · 已自动保存 {project.savedAt}
        </span>
      </div>
      <div className="relative min-h-0 flex-1">
        <div
          aria-hidden="true"
          key={gen.runId ? `land${gen.runId}` : 'rest'}
          className={`c06-paper !rounded-[2px] ${gen.runId ? 'c06-land' : ''}`}
          data-tone="sheet"
        />
        <div className="relative flex h-full flex-col">
          <div className="flex h-[52px] shrink-0 items-center gap-2 border-b border-dashed border-[var(--line)] px-6">
            <span className="hand text-[16px] leading-none">
              {copy.platform} · 版本 {copy.version}
            </span>
            <span className="c06-tag ml-1">{project.campaign}</span>
            <div className="ml-auto flex items-center gap-0.5">
              <span className="c06-icon-btn">
                <Icon name="undo" size={16} />
              </span>
              <span className="c06-icon-btn">
                <Icon name="redo" size={16} />
              </span>
              <span className="mx-1.5 h-4 w-px bg-[var(--line)]" />
              <span className="c06-icon-btn">
                <Icon name="copy" size={16} />
              </span>
              <span className="c06-icon-btn">
                <Icon name="download" size={16} />
              </span>
            </div>
          </div>
          <div className="relative min-h-0 flex-1 overflow-hidden">
            <div aria-hidden="true" className="c06-rules absolute inset-0" />
            <div className="relative pl-[76px] pr-[68px] pt-[14px]">
              {loading ? <Skeleton06 /> : <Document06 key={gen.runId} reveal={gen.runId > 0} />}
            </div>
            {gen.phase === 'done' && (
              <div className="absolute left-1/2 top-4 z-10 -translate-x-1/2">
                <Toast06 />
              </div>
            )}
          </div>
          <div className="flex h-[46px] shrink-0 items-center gap-4 border-t border-dashed border-[var(--line)] px-6 text-[12px] text-[var(--mute)]">
            <span>
              <span className="num text-[15px] text-[var(--char)]">{copyLength}</span> 字 · 建议 {request.length}
            </span>
            <span className="flex items-center gap-1.5">
              <span className="c06-badge">{copy.notes.length}</span>
              条手写批注
            </span>
            <span className="ml-auto flex items-center gap-1.5">
              <Icon name="check" size={13} stroke={2.4} className="text-[var(--coral)]" />
              已存入草稿箱
            </span>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Seg06({ s, marks = true, draw = false, delay = 0 }: { s: Segment; marks?: boolean; draw?: boolean; delay?: number }) {
  if (!marks || !s.mark) return <>{s.t}</>
  if (s.mark === 'select') return <span className="c06-sel">{s.t}</span>
  return (
    <span className="c06-hl">
      {s.t}
      <Ring06 draw={draw} delay={delay} />
    </span>
  )
}

export function AiToolbar06() {
  return (
    <div className="c06-toolbar">
      <span className="it" data-on="true">
        <Star4 size={12} className="text-[var(--apricot)]" />
        <span className="font-medium">AI</span>
      </span>
      <span className="sep" />
      {editActions.map((a) => (
        <span key={a.id} className="it" data-on={a.id === 'polish'}>
          <Icon name={a.icon} size={14} />
          {a.label}
          {a.id === 'tone' && <Icon name="chevronDown" size={11} />}
        </span>
      ))}
      <span className="sep" />
      <span className="it font-mono text-[11px] text-[#a99c8c]">⌘ J</span>
    </div>
  )
}

function MarginNote06({ idx }: { idx: number }) {
  return (
    <div className="absolute right-[-64px] top-[2px] w-[56px] text-[var(--coral-deep)]">
      <svg width="22" height="14" viewBox="0 0 22 14" className="-ml-1.5" aria-hidden="true">
        <path
          d="M20 3C13 2 7 4 2.5 11M2.5 11l.5-4.6M2.5 11l4.4-1.4"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <div className="mt-0.5 flex items-start gap-1">
        <span className="c06-badge !size-[15px] !text-[10px]">{idx + 1}</span>
        <span className="hand text-[13px] leading-[16px]">{copy.notes[idx].title.slice(0, 4)}</span>
      </div>
    </div>
  )
}

/**
 * The generated note on ruled paper. Every row is a multiple of 34px so text sits on the
 * rules. `reveal` lands rows one by one and draws the hand rings after them.
 */
export function Document06({
  reveal = false,
  toolbar = true,
  notes = true,
  marks = true,
  ringDelay,
}: {
  reveal?: boolean
  toolbar?: boolean
  notes?: boolean
  marks?: boolean
  /** Draw the rings starting after this delay even without a row reveal. */
  ringDelay?: number
}) {
  let row = 0
  let ring = 0
  const ink = (cls: string) =>
    reveal ? { className: `${cls} c06-ink`, style: { animationDelay: `${row++ * 110}ms` } } : { className: cls }
  const draw = reveal || ringDelay !== undefined
  const start = ringDelay ?? 900
  return (
    <div className="leading-[34px]">
      <div {...ink('flex h-[34px] items-center gap-2 text-[12px] text-[var(--coral-deep)]')}>
        <Star4 size={10} />
        {copy.platform} · 种草笔记 · 版本 {copy.version}
      </div>
      <h1 {...ink('hand flex h-[68px] items-end pb-[8px] text-[28px] leading-none')}>{copy.title}</h1>
      {copy.paragraphs.map((p, i) => (
        <div key={i} {...ink('relative mb-[34px] text-[15.5px]')}>
          {p.map((s, j) => (
            <Seg06 key={j} s={s} marks={marks} draw={draw && s.mark === 'hl'} delay={s.mark === 'hl' ? start + ring++ * 160 : 0} />
          ))}
          {toolbar && i === 1 && (
            <div className="absolute left-[40px] top-[-38px] z-10">
              <AiToolbar06 />
            </div>
          )}
          {notes && (i === 1 || i === 3) && <MarginNote06 idx={i === 1 ? 0 : 1} />}
        </div>
      ))}
      <div {...ink('flex h-[34px] items-center gap-3')}>
        {copy.tags.map((t) => (
          <span key={t} className="text-[13px] text-[var(--mist)]">
            {t}
          </span>
        ))}
      </div>
    </div>
  )
}

export function Skeleton06() {
  const widths = [96, 100, 64, 100, 92, 100, 48, 100, 86, 58]
  return (
    <div aria-label="正文生成中" className="leading-[34px]">
      <div className="flex h-[34px] items-center">
        <span className="c06-shimmer h-[9px] w-[120px] rounded-full" />
      </div>
      <div className="flex h-[68px] items-end pb-[12px]">
        <span className="c06-shimmer h-[18px] w-[62%] rounded-full" />
      </div>
      {widths.map((w, i) => (
        <div key={i} className="flex h-[34px] items-center">
          <span className="c06-shimmer h-[10px] rounded-full" style={{ width: `${w}%` }} />
        </div>
      ))}
    </div>
  )
}

export function Toast06() {
  return (
    <div className="c06-drop">
      <Paper06
        tone="char"
        tilt={-1.5}
        tape={{ x: -12, y: 10, w: 34, r: -50, tone: 'coral' }}
        bodyClassName="flex items-center gap-3 whitespace-nowrap px-4 py-2.5 text-[13px] text-[var(--paper)]"
      >
        <span className="flex size-6 items-center justify-center rounded-full bg-[var(--coral)] text-white">
          <Icon name="check" size={14} stroke={2.6} />
        </span>
        <span>
          已生成 <span className="num text-[16px] text-[var(--apricot)]">{batch.total}</span> 篇 · 已存入草稿箱
        </span>
        <span className="text-[12px] text-[#b9ab99]">
          {batch.platforms} 平台 × {batch.versions} 版
        </span>
      </Paper06>
    </div>
  )
}

/* ---- Right: orbit score, polaroid images, editor notes -------------------------------- */

function AssistColumn06({ gen }: { gen: GenDemo }) {
  return (
    <aside className="flex h-[760px] w-[362px] shrink-0 flex-col gap-[18px]">
      <ScoreCard06 gen={gen} />
      <ImageCard06 gen={gen} />
      <NotesBoard06 gen={gen} />
    </aside>
  )
}

/** Brand score as an orbit: a coral arc drawn to the score, ending in a star. */
export function OrbitGauge06({ value, runId = 0, size = 104 }: { value: number; runId?: number; size?: number }) {
  const r = 40
  const a = (value / 100) * Math.PI * 2 - Math.PI / 2
  const sx = 50 + Math.cos(a) * r
  const sy = 50 + Math.sin(a) * r
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`品牌一致性 ${value} 分`}>
      <circle cx="50" cy="50" r={r} fill="none" stroke={C06.char} strokeOpacity=".25" strokeWidth="1.2" strokeDasharray="1.5 4" />
      <circle cx="50" cy="50" r="31" fill="none" stroke={C06.line} strokeWidth="1" />
      {value > 0 && (
        <circle
          key={`arc${runId}`}
          className={runId ? 'c06-arc' : undefined}
          style={{ '--len': value } as CSSProperties}
          cx="50"
          cy="50"
          r={r}
          fill="none"
          stroke={C06.coral}
          strokeWidth="3"
          strokeLinecap="round"
          pathLength={100}
          strokeDasharray={`${value} 100`}
          transform="rotate(-90 50 50)"
        />
      )}
      <g key={`star${runId}`} className={runId ? 'c06-pop' : undefined} style={runId ? { animationDelay: '820ms' } : undefined}>
        <path
          transform={`translate(${sx - 8} ${sy - 8}) scale(${16 / 24})`}
          d={STAR06}
          fill={C06.coral}
          stroke={C06.sheet}
          strokeWidth="2.4"
          paintOrder="stroke"
        />
      </g>
    </svg>
  )
}

function ScoreCard06({ gen }: { gen: GenDemo }) {
  return (
    <Paper06 tilt={0.8} tape={{ x: 150, y: -9, w: 60, r: 3 }} bodyClassName="px-4 pb-4 pt-4">
      <Head06
        title="品牌一致性"
        meta={
          <span className="flex items-center gap-1">
            AI 自检
            <Icon name="info" size={12} />
          </span>
        }
      />
      <div className="mt-2 flex items-center gap-4">
        <div className="relative shrink-0">
          <OrbitGauge06 value={brandScore.total} runId={gen.runId} />
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="num text-[30px] leading-none">{brandScore.total}</span>
            <span className="mt-1 text-[10px] text-[var(--mute)]">/ 100</span>
          </div>
        </div>
        <div className="grid flex-1 grid-cols-2 gap-x-3 gap-y-2.5">
          {brandScore.items.map((it) => (
            <div key={it.label}>
              <div className="flex items-baseline justify-between text-[11.5px] text-[var(--mute)]">
                {it.label}
                <span className="num text-[14px] text-[var(--char)]">{it.display}</span>
              </div>
              <div className="c06-hatch mt-1 h-[5px] overflow-hidden rounded-full">
                <div className="h-full rounded-full bg-[var(--char)]" style={{ width: `${it.value}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Paper06>
  )
}

export function Polaroid06({
  scene,
  label,
  tilt = 0,
  w = 104,
  h = 158,
  className = '',
  style,
}: {
  scene: ArtScene
  label: string
  tilt?: number
  w?: number
  h?: number
  className?: string
  style?: CSSProperties
}) {
  return (
    <figure className={`relative shrink-0 ${className}`} style={{ width: w, height: h, ...style }}>
      <div className="c06-polaroid" style={{ transform: `rotate(${tilt}deg)` }}>
        <div className="size-full overflow-hidden bg-[var(--kraft)]">
          <ProductArt scene={scene} p={art06} label={`AI 配图：${label}`} />
        </div>
      </div>
      <figcaption className="hand absolute inset-x-0 bottom-[6px] text-center text-[13px] leading-none">{label}</figcaption>
    </figure>
  )
}

function ImageCard06({ gen }: { gen: GenDemo }) {
  const loading = gen.phase === 'generating'
  return (
    <Paper06 tilt={-0.6} bodyClassName="px-4 pb-4 pt-4">
      <Head06 title="AI 配图" meta={imageGen.style} />
      <div className="mt-3 flex gap-1.5">
        {imageGen.sizes.map((s) => (
          <span key={s.id} className="c06-size" data-on={s.id === imageGen.selected}>
            {s.label}
          </span>
        ))}
      </div>
      <div className="mt-2.5 flex items-center gap-2 text-[11.5px] text-[var(--mute)]">
        <Icon name="ratio" size={13} />
        <span className="c06-num">{imageGen.custom.w}</span>×<span className="c06-num">{imageGen.custom.h}</span>
        px
        <span className="ml-auto">生成 {imageGen.results.length} 张</span>
      </div>
      <div className="mt-5 flex h-[158px] justify-between px-1">
        {imageGen.results.map((r, i) =>
          loading ? (
            <div key={r.scene} className="c06-shimmer h-[158px] w-[104px] rounded-[3px]" />
          ) : (
            <Polaroid06
              key={`${gen.runId}-${r.scene}`}
              scene={r.scene}
              label={r.label}
              tilt={[-3, 2, -1.5][i]}
              className={gen.runId ? 'c06-stick' : undefined}
              style={gen.runId ? { animationDelay: `${1300 + i * 160}ms` } : undefined}
            />
          ),
        )}
      </div>
      <div className="mt-4 flex gap-2">
        <span className="c06-outline flex-1 justify-center">
          <Icon name="refresh" size={14} />
          再来一组
        </span>
        <span className="c06-outline flex-1 justify-center">
          <Icon name="save" size={14} />
          存入作品库
        </span>
      </div>
    </Paper06>
  )
}

function NotesBoard06({ gen }: { gen: GenDemo }) {
  return (
    <div className="mt-auto">
      <div className="mb-2.5 flex items-center gap-2">
        <span className="hand text-[17px] leading-none">编辑批注</span>
        <span className="text-[11.5px] text-[var(--mute)]">AI 像编辑一样留言</span>
      </div>
      <div className="flex gap-3.5">
        {copy.notes.map((n, i) => (
          <Paper06
            key={`${gen.runId}-${i}`}
            tone={i ? 'mist' : 'note'}
            tilt={i ? 1.4 : -1.2}
            tape={{ x: 52, y: -8, w: 44, r: i ? 5 : -5, tone: i ? 'mist' : undefined }}
            className={`flex-1 ${gen.runId ? 'c06-settle' : ''}`}
            style={gen.runId ? { animationDelay: `${1600 + i * 160}ms` } : undefined}
            bodyClassName="px-3.5 pb-3 pt-3.5"
          >
            <div className="flex items-center gap-1.5">
              <span className="c06-badge">{i + 1}</span>
              <span className="hand text-[15px] leading-none">{n.title}</span>
            </div>
            <p className="mt-2 text-[11.5px] leading-[1.65] text-[var(--mute)]">{n.text}</p>
            <div className="mt-2 flex items-center gap-3 text-[11.5px]">
              <span className="flex items-center gap-1 font-medium text-[var(--coral-deep)]">
                <Icon name="check" size={12} stroke={2.4} />
                采纳
              </span>
              <span className="text-[var(--faint)]">忽略</span>
            </div>
          </Paper06>
        ))}
      </div>
    </div>
  )
}

/* ---- Desk trail: one generation run links request → manuscript → images ---------------- */

const TRAIL_STOPS = [
  { x: 187, label: '需求便签' },
  { x: 698, label: '正文稿纸' },
  { x: 1231, label: '配图与批注' },
]

/** y on the trail curve M36 34 Q720 6 1404 30 for a given x (x is linear in t). */
function trailY(x: number) {
  const t = (x - 36) / 1368
  return (1 - t) ** 2 * 34 + 2 * t * (1 - t) * 6 + t * t * 30
}

function OrbitTrail06({ gen }: { gen: GenDemo }) {
  const active = gen.phase === 'generating'
  const lit = gen.phase === 'reveal' || gen.phase === 'done'
  return (
    <svg className="pointer-events-none absolute bottom-0 left-0" width="1440" height="60" viewBox="0 0 1440 60" aria-hidden="true">
      <path d="M36 34Q720 6 1404 30" fill="none" stroke={C06.char} strokeOpacity=".32" strokeWidth="1.4" strokeDasharray="0.1 7" strokeLinecap="round" />
      {TRAIL_STOPS.map((s, i) => {
        const y = trailY(s.x)
        const on = lit || (active && i === 0)
        return (
          <g key={s.label}>
            <circle
              cx={s.x}
              cy={y}
              r="4"
              fill={on ? C06.coral : C06.paper}
              stroke={on ? C06.coral : C06.char}
              strokeOpacity={on ? 1 : 0.45}
              strokeWidth="1.2"
            />
            <text x={s.x + 10} y={y + 18} className="c06-svg-hand" fill={C06.mute}>
              {`0${i + 1} ${s.label}`}
            </text>
          </g>
        )
      })}
      {active && (
        <g key={`trail${gen.runId}`} className="c06-trail-star">
          <path transform="translate(-10 -10) scale(.833)" d={STAR06} fill={C06.coral} />
        </g>
      )}
    </svg>
  )
}

import { Fragment, type CSSProperties, type ReactNode } from 'react'
import Icon from '../../shared/Icon'
import ProductArt from '../../shared/ProductArt'
import { useGenerationDemo, type GenDemo, type GenPhase } from '../../shared/motion'
import {
  batch,
  brand,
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
import Shell07 from './Shell07'
import { platformSpec07, relabelPlatforms07 } from './platforms07'
import { C07, art07 } from './theme07'

/* Monitor geometry, matching .c07-rows: 34px rows from a 14px top inset. */
const ROW = 34
const INSET = 14
const ROWS = 20
/** First row of each block: channel label, title (2 rows), four paragraphs, tags. */
const BLOCK_ROW = [0, 1, 3, 6, 9, 11, 14]
const TEXT_ROWS = 15
/** Rows 7–8 (second paragraph) hold the selection the AI toolbar acts on. */
const SELECTED = [6, 7]
/** The 96px scan beam travels 720px in 2.4s (.c07-scan); a row lights as the beam edge reaches it. */
const SCAN_TRAVEL = 720
const SCAN_H = 96
const SCAN_MS = 2400
/** Rows each generated image was drawn from (aligned with imageGen.results). */
const IMAGE_ROWS = ['L04', 'L10', 'L07']

function scanDelay(row: number) {
  return Math.round(((INSET + row * ROW) / (SCAN_TRAVEL + SCAN_H)) * SCAN_MS)
}

const onPlatforms = platforms.filter((p) => p.on)

export function Mod07({
  code,
  title,
  meta,
  className = '',
  bodyClassName = '',
  children,
}: {
  code: string
  title: string
  meta?: ReactNode
  className?: string
  bodyClassName?: string
  children: ReactNode
}) {
  return (
    <section className={`c07-mod flex min-h-0 min-w-0 flex-col ${className}`}>
      <header className="c07-head flex shrink-0 items-center gap-2 px-[14px]">
        <span className="code">{code}</span>
        <span className="title">{title}</span>
        {meta && <span className="ml-auto flex items-center gap-2">{meta}</span>}
      </header>
      <div className={`min-h-0 flex-1 ${bodyClassName}`}>{children}</div>
    </section>
  )
}

/** Segmented meter; amber marks plans and forecasts, moss secondary data. */
export function Meter07({
  value,
  max = 100,
  segs = 20,
  tone: t,
  className = '',
}: {
  value: number
  max?: number
  segs?: number
  tone?: 'moss' | 'amber'
  className?: string
}) {
  const on = Math.round((value / max) * segs)
  return (
    <span
      className={`c07-meter ${className}`}
      data-tone={t === 'moss' ? 'moss' : undefined}
      style={{ gridTemplateColumns: `repeat(${segs}, minmax(0, 1fr))` }}
      aria-hidden="true"
    >
      {Array.from({ length: segs }, (_, i) => (
        <i key={i} data-on={i < on ? (t === 'amber' ? 'amber' : 'true') : 'false'} />
      ))}
    </span>
  )
}

const genLabel: Record<GenPhase, string> = {
  idle: '生成文案与配图',
  generating: '信号发射 · 正在生成',
  reveal: '接收中 · 写入监视器',
  done: `已生成 ${batch.total} 篇`,
}

/** `live` announces phase changes; looping presentation boards turn it off. */
export function Generate07({ gen, live = true, className = '' }: { gen: GenDemo; live?: boolean; className?: string }) {
  const { phase } = gen
  const receiving = phase === 'generating' || phase === 'reveal'
  return (
    <div className={`relative ${className}`}>
      {phase === 'generating' && (
        <>
          <span className="c07-emit" />
          <span className="c07-emit" style={{ animationDelay: '0.3s' }} />
        </>
      )}
      <button type="button" className="c07-primary" data-busy={receiving} onClick={gen.run} disabled={gen.busy}>
        {receiving ? (
          <span className="c07-eq" aria-hidden="true">
            <i />
            <i />
            <i />
            <i />
          </span>
        ) : (
          <Icon name={phase === 'done' ? 'check' : 'zap'} size={18} stroke={2.2} />
        )}
        <span aria-live={live ? 'polite' : undefined}>{genLabel[phase]}</span>
        <kbd>{receiving ? `${batch.platforms} × ${batch.versions}` : phase === 'done' ? 'OK' : '⌘ ↵'}</kbd>
      </button>
    </div>
  )
}

/** Eight readiness bars, two per platform; `grow` raises them from the base in sequence, `off` shows empty slots. */
export function VersionBars07({
  grow = false,
  off = false,
  delay = 0,
  h = 14,
  bw = 5,
}: {
  grow?: boolean
  off?: boolean
  delay?: number
  h?: number
  bw?: number
}) {
  const anim = grow && !off
  return (
    <span className="inline-flex items-end gap-[6px]" role="img" aria-label={off ? `${batch.total} 个版本待生成` : `${batch.total} 个版本就绪`}>
      {onPlatforms.map((p, i) => (
        <span key={p.id} className="flex items-end gap-[2px]">
          {[0, 1].map((v) => (
            <i
              key={v}
              className={`block rounded-[1px] ${off ? 'bg-[var(--off)]' : 'bg-[var(--signal)]'} ${anim ? 'c07-grow' : ''}`}
              style={{ width: bw, height: h, animationDelay: anim ? `${delay + (i * 2 + v) * 90}ms` : undefined }}
            />
          ))}
        </span>
      ))}
    </span>
  )
}

const TICKS = 40

/** 240° tick arc with a dot-matrix readout; a new `replay` sweeps the ticks and locks the number. */
export function Gauge07({ value, pending = false, replay = 0, size = 132 }: { value: number; pending?: boolean; replay?: number; size?: number }) {
  const k = size / 132
  return (
    <div className="relative shrink-0" style={{ width: size, height: 112 * k }} role="img" aria-label={pending ? '品牌一致性 计算中' : `品牌一致性 ${value} / 100`}>
      <svg key={replay} width={size} height={112 * k} viewBox="0 0 132 112" className="block" aria-hidden="true">
        {Array.from({ length: TICKS + 1 }, (_, i) => {
          const a = ((-120 + (240 * i) / TICKS) * Math.PI) / 180
          const major = i % 5 === 0
          const r1 = major ? 45 : 49
          const on = !pending && i <= (value / 100) * TICKS
          const anim = on && replay > 0
          return (
            <line
              key={i}
              x1={(66 + r1 * Math.sin(a)).toFixed(2)}
              y1={(62 - r1 * Math.cos(a)).toFixed(2)}
              x2={(66 + 56 * Math.sin(a)).toFixed(2)}
              y2={(62 - 56 * Math.cos(a)).toFixed(2)}
              stroke={on ? C07.signal : C07.off}
              strokeWidth={major ? 2.2 : 1.6}
              strokeLinecap="round"
              className={anim ? 'c07-fade' : undefined}
              style={anim ? { animationDelay: `${i * 14}ms` } : undefined}
            />
          )
        })}
        <text x="66" y="104" textAnchor="middle" className="c07-svg" fill={C07.faint}>
          / 100
        </text>
      </svg>
      <span
        key={`n${replay}`}
        className={`doto absolute inset-x-0 text-center ${replay > 0 && !pending ? 'c07-lock' : ''}`}
        style={{ top: 44 * k, fontSize: 38 * k, color: pending ? C07.faint : C07.signal }}
        aria-hidden="true"
      >
        {pending ? '--' : value}
      </span>
    </div>
  )
}

export function Score07({ pending, replay }: { pending: boolean; replay: number }) {
  return (
    <div className="flex h-full items-center gap-4 px-[14px]">
      <Gauge07 value={brandScore.total} pending={pending} replay={replay} />
      <div className="flex min-w-0 flex-1 flex-col gap-[9px]">
        {brandScore.items.map((it) => (
          <div key={it.label} className="flex items-center gap-2">
            <span className="w-[52px] shrink-0 text-[12px] text-[var(--sub)]">{it.label}</span>
            <Meter07 value={it.value} segs={12} className="min-w-0 flex-1" />
            <span className="mono w-[28px] shrink-0 text-right text-[12px]">{it.display}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ---------- Monitor ---------- */

const monitorTools = [
  { icon: 'copy', label: '复制' },
  { icon: 'download', label: '下载' },
  { icon: 'undo', label: '撤销' },
  { icon: 'redo', label: '重做' },
]

function Seg07({ s, tools }: { s: Segment; tools: boolean }) {
  if (s.mark === 'hl') return <span className="c07-hl">{s.t}</span>
  if (s.mark === 'select' && tools) return <span className="c07-sel">{s.t}</span>
  return <>{s.t}</>
}

export function Toolbar07() {
  return (
    <span className="c07-toolbar c07-fade absolute right-0 top-[-33px] z-10" role="toolbar" aria-label="AI 改写选中文字">
      <span className="mono pl-1.5 pr-1 text-[10px] tracking-[0.08em] text-[var(--signal)]">AI</span>
      {editActions.map((e, i) => (
        <Fragment key={e.id}>
          {i === editActions.length - 1 && <span className="sep" />}
          <span className="it">
            <Icon name={e.icon} size={13} />
            {e.label}
          </span>
        </Fragment>
      ))}
    </span>
  )
}

export function NoteTag07({ n }: { n: number }) {
  return (
    <span className="mono absolute right-[-34px] top-[7px] flex h-[20px] w-[26px] items-center justify-center rounded-[3px] border border-[rgba(255,180,67,0.5)] text-[10.5px] leading-none text-[var(--amber)]">
      N{n}
    </span>
  )
}

/** Block-level row lighting, timed to the beam reaching the block's first row. */
function ink(lit: boolean, block: number): { className: string; style?: CSSProperties } {
  if (!lit) return { className: '' }
  return { className: 'c07-ink', style: { animationDelay: `${scanDelay(BLOCK_ROW[block])}ms` } }
}

function Copy07({ lit, tools }: { lit: boolean; tools: boolean }) {
  const label = ink(lit, 0)
  const title = ink(lit, 1)
  const tags = ink(lit, 6)
  return (
    <div className="text-[16px] leading-[34px]">
      <div className={`mono flex h-[34px] items-center gap-3 text-[11px] tracking-[0.06em] ${label.className}`} style={label.style}>
        <span className="text-[var(--signal)]">
          CH.01 · {copy.platform} · 种草笔记 · 版本 {copy.version}
        </span>
        <span className="ml-auto text-[var(--faint)]">
          {brand.name} · {project.version}
        </span>
      </div>
      <h2 className={`flex h-[68px] items-center text-[25px] font-bold leading-none ${title.className}`} style={title.style}>
        {copy.title}
      </h2>
      {copy.paragraphs.map((p, i) => {
        const a = ink(lit, i + 2)
        return (
          <p key={i} className={`relative mb-[34px] ${a.className}`} style={a.style}>
            {p.map((s, j) => (
              <Seg07 key={j} s={s} tools={tools} />
            ))}
            {tools && i === 1 && <Toolbar07 />}
            {tools && i === 1 && <NoteTag07 n={1} />}
            {tools && i === 3 && <NoteTag07 n={2} />}
          </p>
        )
      })}
      <div className={`mono flex h-[34px] items-center gap-3 text-[12.5px] text-[var(--moss)] ${tags.className}`} style={tags.style}>
        {copy.tags.map((t) => (
          <span key={t}>{t}</span>
        ))}
      </div>
    </div>
  )
}

const SKELETON = [[100, 44], [100, 30], [86], [100, 58]]

function Waiting07() {
  return (
    <div className="text-[16px] leading-[34px]">
      <div className="mono flex h-[34px] items-center gap-1 text-[11px] tracking-[0.06em] text-[var(--amber)]">
        RX · 等待信号 · {batch.platforms} 平台 × {batch.versions} 版本
        <span className="c07-caret" />
      </div>
      <div className="flex h-[68px] items-center">
        <span className="c07-skel h-[22px] w-[62%]" />
      </div>
      {SKELETON.map((lines, i) => (
        <div key={i} className="mb-[34px]">
          {lines.map((w, j) => (
            <div key={j} className="flex h-[34px] items-center">
              <span className="c07-skel h-[11px]" style={{ width: `${w}%`, animationDelay: `${(i * 2 + j) * 0.12}s` }} />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

function Standby07() {
  return (
    <div className="text-[16px] leading-[34px]">
      <div className="mono flex h-[34px] items-center text-[11px] tracking-[0.06em] text-[var(--faint)]">STANDBY · 等待指令</div>
      <div className="flex h-[68px] items-center text-[25px] font-bold leading-none text-[var(--faint)]">
        标题将在信号抵达后显示
        <span className="c07-caret" />
      </div>
      <p className="text-[var(--sub)]">
        <span className="mono mr-2 text-[11px] text-[var(--faint)]">REQ</span>
        {request.text}
      </p>
    </div>
  )
}

/**
 * Output monitor. The beam is keyed by runId only, so it keeps running from reveal into done;
 * rows stay on their c07-ink delays until generation completes, then the toolbar fades in.
 */
export function Monitor07({ gen, standby = false, className = '' }: { gen: GenDemo; standby?: boolean; className?: string }) {
  const { phase, runId } = gen
  const mode = standby ? 'standby' : phase === 'generating' ? 'wait' : 'copy'
  const lit = mode === 'copy' && (phase === 'reveal' || phase === 'done')
  const tools = mode === 'copy' && (phase === 'idle' || phase === 'done')
  return (
    <Mod07
      code="M04"
      title="输出监视器"
      className={className}
      bodyClassName="flex flex-col"
      meta={
        mode === 'copy' ? (
          <>
            <span className="c07-led" />
            RX OK · {copy.platform} {copy.version}
          </>
        ) : (
          <>
            <span className="c07-led c07-breathe" data-tone={mode === 'wait' ? 'amber' : 'off'} />
            {mode === 'wait' ? 'RX · 等待信号' : 'STANDBY'}
          </>
        )
      }
    >
      <div className="flex h-[44px] shrink-0 items-center gap-1 border-b border-[var(--line)] px-[10px]">
        {versionTabs.map((v, i) => (
          <span key={v.id} className="c07-tab" data-on={v.id === 'xhs-a'}>
            <b>{String(i + 1).padStart(2, '0')}</b>
            {relabelPlatforms07(v.label)}
          </span>
        ))}
        <span className="ml-auto flex items-center">
          {monitorTools.map((t, i) => (
            <Fragment key={t.icon}>
              {i === 2 && <span className="mx-1 h-4 w-px bg-[var(--line-2)]" />}
              <span className="c07-icon-btn" title={t.label}>
                <Icon name={t.icon} size={16} />
              </span>
            </Fragment>
          ))}
        </span>
      </div>

      <div className="relative min-h-0 flex-1 overflow-hidden">
        <div className="c07-rows pointer-events-none absolute inset-0" />
        {tools && (
          <div
            className="pointer-events-none absolute inset-x-0 bg-[rgba(184,255,60,0.045)]"
            style={{ top: INSET + SELECTED[0] * ROW, height: SELECTED.length * ROW }}
          />
        )}
        <ol
          className="mono pointer-events-none absolute inset-y-0 left-0 w-[44px] border-r border-[var(--line)] pt-[14px] text-right text-[10.5px]"
          aria-hidden="true"
        >
          {Array.from({ length: ROWS }, (_, i) => (
            <li
              key={i}
              className="h-[34px] pr-2 leading-[34px]"
              style={{ color: tools && SELECTED.includes(i) ? C07.signal : mode === 'copy' && i < TEXT_ROWS ? C07.faint : '#3B463E' }}
            >
              {String(i + 1).padStart(2, '0')}
            </li>
          ))}
        </ol>
        <div className="relative ml-[44px] pl-6 pr-10 pt-[14px]">
          {mode === 'standby' ? <Standby07 /> : mode === 'wait' ? <Waiting07 /> : <Copy07 lit={lit} tools={tools} />}
        </div>
        {lit && <span key={runId} className="c07-scan" style={{ '--scan': `${SCAN_TRAVEL}px` } as CSSProperties} />}
      </div>

      <div className="mono flex h-[34px] shrink-0 items-center gap-4 border-t border-[var(--line)] px-[14px] text-[11px] text-[var(--faint)]">
        <span>
          字数 <span className="text-[var(--ink)]">{mode === 'copy' ? copyLength : '—'}</span>
        </span>
        <span>建议 {request.length}</span>
        <span>
          批注 <span className="text-[var(--amber)]">{copy.notes.length}</span>
        </span>
        <span>选区 L07–08</span>
        <span className="ml-auto flex items-center gap-2">
          <span className="c07-led" data-tone={mode === 'copy' ? 'moss' : 'off'} />
          {project.savedAt} 已存入草稿箱
        </span>
      </div>
    </Mod07>
  )
}

/* ---------- Left column ---------- */

export function Request07() {
  return (
    <div className="c07-well px-3 pb-2.5 pt-2.5">
      <p className="text-[13px] leading-[21px] text-[var(--ink)]">{request.text}</p>
      <div className="mt-2 flex items-center gap-2">
        <span className="mono text-[11px] text-[var(--sub)]">
          <span className="text-[var(--ink)]">{request.text.length}</span> / {request.limit}
        </span>
        <Meter07 value={request.text.length} max={request.limit} segs={20} tone="moss" className="!h-[5px] w-[84px]" />
        <span className="ml-auto flex items-center gap-1 text-[11px] text-[var(--moss)]">
          <Icon name="check" size={12} stroke={2.2} />
          字数合规
        </span>
      </div>
    </div>
  )
}

export function Brief07() {
  return (
    <>
      <Request07 />
      <div className="flex h-[52px] shrink-0 items-center gap-3 rounded-[6px] border border-[var(--line-2)] bg-[var(--raise)] py-1.5 pl-1.5 pr-1">
        <div className="relative size-[38px] shrink-0 overflow-hidden rounded-[4px]">
          <ProductArt scene="box" p={art07} label={product.name} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-medium leading-[18px]">{product.name}</div>
          <div className="mono truncate text-[10.5px] leading-[16px] text-[var(--faint)]">
            {product.image} · {product.imageSize} · {product.spec}
          </div>
        </div>
        <span className="c07-icon-btn" title="更换产品图">
          <Icon name="refresh" size={15} />
        </span>
      </div>
      <div>
        <div className="mb-1.5 flex items-center justify-between text-[12px] text-[var(--sub)]">
          <span>卖点</span>
          <span className="mono text-[10.5px] text-[var(--faint)]">
            {product.points.length} / {product.points.length} 已写入
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {product.points.map((p) => (
            <span key={p} className="c07-chip">
              <span className="size-[5px] rounded-full bg-[var(--moss)]" />
              {p}
            </span>
          ))}
          <span className="c07-chip" style={{ borderStyle: 'dashed' }}>
            <Icon name="plus" size={12} />
            添加
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2 text-[12px]">
        <span className="text-[var(--sub)]">人群</span>
        <span>{product.audience}</span>
      </div>
    </>
  )
}

/* ---------- Right column ---------- */

type ThumbState = 'wait' | 'in' | 'rest'

export function Thumb07({ scene, label, line, i, state }: { scene: ArtScene; label: string; line: string; i: number; state: ThumbState }) {
  return (
    <figure className="min-w-0">
      <div className="relative aspect-[3/4] overflow-hidden rounded-[4px] border border-[var(--line-2)] bg-[var(--well)]">
        {state === 'wait' ? (
          <>
            <span className="c07-skel absolute inset-0" style={{ animationDelay: `${i * 0.2}s` }} />
            <span className="mono absolute inset-0 flex items-center justify-center text-[10px] tracking-[0.08em] text-[var(--faint)]">
              QUEUE 0{i + 1}
            </span>
          </>
        ) : (
          <div className={`absolute inset-0 ${state === 'in' ? 'c07-rise' : ''}`} style={state === 'in' ? { animationDelay: `${800 + i * 160}ms` } : undefined}>
            <ProductArt scene={scene} p={art07} label={label} />
          </div>
        )}
        <span className="c07-ticks absolute inset-[6px]" />
        <span className="mono absolute left-[9px] top-[8px] text-[9.5px] tracking-[0.06em] text-[var(--signal)]">IMG 0{i + 1}</span>
      </div>
      <figcaption className="mt-1.5 flex items-center justify-between gap-1 text-[11.5px] text-[var(--sub)]">
        <span className="truncate">{label}</span>
        <span className="mono shrink-0 text-[10px] text-[var(--faint)]">{line}</span>
      </figcaption>
    </figure>
  )
}

export function Images07({ gen }: { gen: GenDemo }) {
  // Thumbs keep their rise class through done so the last one never cuts short mid-animation.
  const state: ThumbState = gen.phase === 'generating' ? 'wait' : gen.phase === 'idle' ? 'rest' : 'in'
  const size = imageGen.sizes.find((s) => s.id === imageGen.selected)
  return (
    <div className="flex h-full flex-col p-[14px]">
      <div className="c07-seg">
        {imageGen.sizes.map((s) => (
          <span key={s.id} data-on={s.id === imageGen.selected}>
            {s.label}
          </span>
        ))}
      </div>
      <div className="mt-2 flex h-4 items-center justify-between text-[11.5px]">
        <span className="mono">{size?.px} px</span>
        <span className="text-[var(--faint)]">{imageGen.style}</span>
      </div>
      <div className="mt-2.5 grid grid-cols-3 gap-2">
        {imageGen.results.map((r, i) => (
          <Thumb07 key={r.label} scene={r.scene} label={r.label} line={IMAGE_ROWS[i]} i={i} state={state} />
        ))}
      </div>
      <div className="mt-auto flex gap-2">
        <span className="c07-btn flex-1">
          <Icon name="refresh" size={14} />
          换一批
        </span>
        <span className="c07-btn flex-1">
          <Icon name="download" size={14} />
          下载 {imageGen.results.length} 张
        </span>
      </div>
    </div>
  )
}

type Log07 = { t: string; tag: string; at: Exclude<GenPhase, 'idle'>; delay: number; color: string; text: ReactNode; body?: string }

const LOG_ORDER: GenPhase[] = ['generating', 'reveal', 'done']

export function SignalLog07({ gen }: { gen: GenDemo }) {
  const { phase } = gen
  const entries: Log07[] = [
    { t: '+0.3s', tag: 'TX', at: 'generating', delay: 300, color: C07.sub, text: `指令已解析 · 卖点 ${product.points.length} · 语气 ${tone.version}` },
    { t: '+1.1s', tag: 'RX', at: 'reveal', delay: 0, color: C07.sub, text: `${copy.platform} ${copy.version} → 监视器 L01–${TEXT_ROWS}` },
    {
      t: '+1.9s',
      tag: 'GROW',
      at: 'reveal',
      delay: 800,
      color: C07.moss,
      text: (
        <span className="flex items-center gap-2">
          {batch.platforms} 平台 × {batch.versions} 版本就绪
          <VersionBars07 grow={phase === 'reveal' || phase === 'done'} delay={800} h={12} />
        </span>
      ),
    },
    { t: 'L07', tag: 'N1', at: 'done', delay: 0, color: C07.amber, text: copy.notes[0].title, body: copy.notes[0].text },
    { t: 'L12', tag: 'N2', at: 'done', delay: 120, color: C07.amber, text: copy.notes[1].title, body: copy.notes[1].text },
    { t: '+2.6s', tag: 'OK', at: 'done', delay: 240, color: C07.signal, text: `品牌一致性 ${brandScore.total} · ${batch.total} 篇已存入草稿箱` },
  ]
  const reached = phase === 'idle' ? LOG_ORDER.length : LOG_ORDER.indexOf(phase) + 1
  const shown = entries.filter((e) => LOG_ORDER.indexOf(e.at) < reached)
  return (
    <ol className="flex flex-col gap-[9px] px-[14px] py-[10px] text-[12px]">
      {shown.map((e) => {
        const fresh = e.at === phase
        return (
          <li
            key={e.tag}
            className={`grid grid-cols-[44px_40px_minmax(0,1fr)] items-baseline gap-x-2 ${fresh ? 'c07-ink' : ''}`}
            style={fresh ? { animationDelay: `${e.delay}ms` } : undefined}
          >
            <span className="mono text-[11px] text-[var(--faint)]">{e.t}</span>
            <span className="mono text-[10.5px] tracking-[0.06em]" style={{ color: e.color }}>
              {e.tag}
            </span>
            <span className="min-w-0">{e.text}</span>
            {e.body && <span className="col-start-3 mt-1 leading-[17px] text-[var(--sub)]">{e.body}</span>}
          </li>
        )
      })}
      {(phase === 'generating' || phase === 'reveal') && (
        <li className="mono flex items-center text-[11px] text-[var(--faint)]">
          … {phase === 'generating' ? '等待回波' : '等待完成'}
          <span className="c07-caret" />
        </li>
      )}
    </ol>
  )
}

/* ---------- Workbench ---------- */

const statusText: Record<GenPhase, string> = {
  idle: 'SYS OK · 待机',
  generating: 'TX · 信号发射中',
  reveal: 'RX · 接收并写入监视器',
  done: `OK · 已生成 ${batch.total} 篇，已存入草稿箱`,
}

export default function Workbench07({ demo }: { demo?: GenDemo }) {
  // Keyframes: emit 0–1.1s, receive/grow 1.1–2.6s, bloom at 2.6s; the 2.4s beam runs on into done.
  const own = useGenerationDemo({ generating: 1100, reveal: 1500, done: 2000 })
  const gen = demo ?? own
  const { phase, runId } = gen
  const settled = phase === 'idle' || phase === 'done'
  const busy = phase === 'generating' || phase === 'reveal'
  return (
    <Shell07
      active="create"
      crumbs={[project.campaign, project.piece]}
      bloomKey={settled ? runId : 0}
      actions={
        <>
          <span className="c07-btn" data-tone="ghost">
            <Icon name="history" size={15} />
            版本 {project.version}
          </span>
          <span className="c07-btn">
            <Icon name="share2" size={15} />
            分享
          </span>
        </>
      }
      status={
        <>
          <span className="flex items-center gap-2 text-[var(--sub)]">
            <span className={`c07-led ${busy ? 'c07-breathe' : ''}`} data-tone={phase === 'generating' ? 'amber' : undefined} />
            {statusText[phase]}
          </span>
          <span>{brand.shop}</span>
          <span>
            就绪 {settled ? batch.total : 0}/{batch.total}
          </span>
          <span className="ml-auto">
            草稿 {project.drafts} · 收藏 {project.favorites}
          </span>
          <span className="text-[var(--sub)]">{project.savedAt} 已保存</span>
        </>
      }
    >
      <div className="c07-rack grid h-full grid-cols-[336px_minmax(0,1fr)_352px]">
        <div className="c07-rack flex min-h-0 flex-col">
          <Mod07 code="M01" title="创作指令" meta={brand.name} className="flex-1" bodyClassName="flex flex-col gap-3 px-[14px] py-3">
            <Brief07 />
          </Mod07>
          <Mod07 code="M02" title="品牌语气" meta={`${tone.version} · 学习 ${tone.learned} 篇`} className="h-[136px] shrink-0">
            <div className="flex flex-col gap-2 px-[14px] py-3">
              {tone.traits.map((t) => (
                <div key={t.label} className="flex h-5 items-center gap-2.5">
                  <span className="w-[44px] shrink-0 text-[12px] text-[var(--sub)]">{t.label}</span>
                  <Meter07 value={t.value} segs={24} tone="moss" className="min-w-0 flex-1" />
                  <span className="mono w-[24px] shrink-0 text-right text-[12px]">{t.value}</span>
                </div>
              ))}
            </div>
          </Mod07>
          <Mod07 code="M03" title="发布平台" meta={`已选 ${onPlatforms.length} / ${platforms.length}`} className="h-[208px] shrink-0">
            <ul className="px-[14px] py-1.5">
              {platforms.map((p) => (
                <li key={p.id} className="flex h-8 items-center gap-2.5 border-b border-dashed border-[var(--line)] last:border-b-0">
                  <span className="c07-led" data-tone={p.on ? 'moss' : 'off'} />
                  <span className={`w-[68px] shrink-0 text-[13px] ${p.on ? '' : 'text-[var(--faint)]'}`}>{relabelPlatforms07(p.name)}</span>
                  <span className="mono min-w-0 flex-1 truncate text-[11px] text-[var(--faint)]">{platformSpec07[p.id] ?? p.spec}</span>
                  <span className="c07-switch" data-on={p.on} aria-hidden="true" />
                </li>
              ))}
            </ul>
          </Mod07>
          <div className="c07-mod shrink-0 px-[14px] pb-4 pt-[14px]">
            <Generate07 gen={gen} />
            <div className="mono mt-2.5 flex items-center justify-between text-[11px] text-[var(--faint)]">
              <span>
                <span className="text-[var(--ink)]">{batch.platforms}</span> 平台 × <span className="text-[var(--ink)]">{batch.versions}</span> 版本 ={' '}
                <span className="text-[var(--signal)]">{batch.total}</span> 篇
              </span>
              <span>含配图 {imageGen.results.length} 张</span>
            </div>
          </div>
        </div>

        <Monitor07 gen={gen} />

        <div className="c07-rack flex min-h-0 flex-col">
          <Mod07 code="M05" title="品牌一致性" meta="BRAND · /100" className="h-[176px] shrink-0">
            <Score07 pending={busy} replay={phase === 'done' ? runId : 0} />
          </Mod07>
          <Mod07 code="M06" title="配图队列" meta={`${imageGen.results.length} 张 · ${imageGen.selected}`} className="h-[329px] shrink-0">
            <Images07 gen={gen} />
          </Mod07>
          <Mod07
            code="M07"
            title="信号日志"
            meta={
              <>
                <span className="c07-led c07-breathe" />
                LIVE
              </>
            }
            className="flex-1"
          >
            <SignalLog07 gen={gen} />
          </Mod07>
        </div>
      </div>
    </Shell07>
  )
}

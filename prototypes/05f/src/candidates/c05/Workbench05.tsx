import type { ReactNode } from 'react'
import Icon from '../../shared/Icon'
import ProductArt from '../../shared/ProductArt'
import { useGenerationDemo, useSvgId, type GenDemo } from '../../shared/motion'
import { wavePath } from '../../shared/chart'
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
  type Segment,
} from '../../shared/content'
import Shell05 from './Shell05'
import { art05 } from './theme05'

export default function Workbench05({ demo }: { demo?: GenDemo }) {
  const own = useGenerationDemo()
  const gen = demo ?? own
  return (
    <Shell05
      active="create"
      crumbs={['创作工作台', project.campaign, project.piece]}
      status={
        <span className="c05-status">
          <span className="c05-dot" />
          草稿 · 已自动保存 {project.savedAt}
        </span>
      }
      actions={
        <>
          <span className="c05-ghost">
            <Icon name="history" size={15} />
            历史版本
          </span>
          <span className="c05-ghost">
            <Icon name="star" size={15} />
            收藏
          </span>
          <span className="c05-outline ml-1">
            <Icon name="download" size={15} />
            导出
          </span>
        </>
      }
    >
      <div className="flex h-full">
        <BriefColumn gen={gen} />
        <EditorColumn gen={gen} />
        <AssistantColumn gen={gen} />
      </div>
    </Shell05>
  )
}

export function Label05({ text, meta }: { text: string; meta?: ReactNode }) {
  return (
    <div className="c05-label">
      <span>{text}</span>
      {meta && <span className="c05-meta">{meta}</span>}
    </div>
  )
}

export function WaveLoader05({ className = '' }: { className?: string }) {
  return (
    <span className={`relative block h-[14px] w-[26px] overflow-hidden ${className}`}>
      <svg className="c05-wave-26 absolute left-0 top-0" width="52" height="14" viewBox="0 0 52 14" aria-hidden="true">
        <path
          d="M0 7q3.25-5 6.5 0t6.5 0t6.5 0t6.5 0t6.5 0t6.5 0t6.5 0t6.5 0"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
    </span>
  )
}

export function Generate05({ gen }: { gen: GenDemo }) {
  const label =
    gen.phase === 'generating'
      ? `生成中 · ${batch.platforms} 平台 × ${batch.versions} 版`
      : gen.phase === 'idle'
        ? '生成文案与配图'
        : `已生成 ${batch.total} 篇`
  return (
    <button type="button" onClick={gen.run} disabled={gen.busy} className="c05-primary w-full">
      {gen.phase === 'generating' ? (
        <WaveLoader05 />
      ) : gen.phase === 'idle' ? (
        <Icon name="sparkles" size={18} />
      ) : (
        <Icon name="check" size={18} stroke={2.2} />
      )}
      <span>{label}</span>
      {gen.phase === 'idle' && <span className="c05-kbd ml-auto">⌘ ↵</span>}
    </button>
  )
}

function BriefColumn({ gen }: { gen: GenDemo }) {
  return (
    <aside className="flex w-[324px] shrink-0 flex-col border-r border-[var(--line)] bg-[var(--foam)]">
      <div className="flex items-baseline justify-between px-5 pb-3 pt-5">
        <h2 className="serif text-[17px] font-semibold">需求与素材</h2>
        <span className="c05-meta">01 / INPUT</span>
      </div>
      <div className="flex flex-1 flex-col gap-[18px] px-5">
        <section>
          <Label05 text="自然语言需求" meta={`${request.text.length} / ${request.limit}`} />
          <div className="c05-card px-3.5 py-3 text-[13px] leading-[1.8]">
            {request.text}
            <span className="c05-caret" />
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {tone.tags.map((t) => (
                <span key={t} className="c05-tag">
                  {t}
                </span>
              ))}
              <span className="c05-tag-ghost">
                <Icon name="plus" size={11} />
                语气
              </span>
              <span className="c05-meta ml-auto">{request.length}</span>
            </div>
          </div>
        </section>

        <section>
          <Label05 text="商品与产品图" meta="已关联商品" />
          <div className="flex gap-3">
            <div className="size-[78px] shrink-0 overflow-hidden rounded-[8px] border border-[var(--line)]">
              <ProductArt scene="box" p={art05} label="商品原图：桂花乌龙冷泡茶礼盒" />
            </div>
            <div className="flex flex-1 flex-col justify-center gap-1.5 rounded-[8px] border border-dashed border-[#a9cbc4] bg-white/50 px-3">
              <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--tide)]">
                <Icon name="upload" size={14} />
                上传 / 替换产品图
              </div>
              <div className="text-[11px] leading-[1.5] text-[var(--faint)]">
                {product.image} · {product.imageSize}
                <br />
                支持 JPG / PNG，最大 10MB
              </div>
            </div>
          </div>
          <div className="mt-3 text-[13px] font-medium">
            {product.name} <span className="font-normal text-[var(--mute)]">· {product.spec}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {product.points.map((p) => (
              <span key={p} className="c05-chip">
                {p}
              </span>
            ))}
          </div>
        </section>

        <section>
          <Label05 text="品牌语气" meta={`已学习 ${tone.learned} 篇 · ${tone.version}`} />
          <div className="c05-card space-y-2.5 px-3.5 py-3">
            {tone.traits.map((t) => (
              <div key={t.label} className="flex items-center gap-3 text-[12px]">
                <span className="w-[42px] text-[var(--mute)]">{t.label}</span>
                <div className="relative h-[6px] flex-1 overflow-hidden rounded-full bg-[var(--line-2)]">
                  <div className="absolute inset-y-0 left-0 rounded-full bg-[var(--crest)]" style={{ width: `${t.value}%` }} />
                </div>
                <span className="mono w-6 text-right text-[11px] text-[var(--mute)]">{t.value}</span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <Label05 text="发布平台 · 批量生成" meta={`${batch.platforms} × ${batch.versions} = ${batch.total} 篇`} />
          <div className="grid grid-cols-3 gap-1.5">
            {platforms.map((p) => (
              <span key={p.id} className="c05-plat" data-on={p.on}>
                {p.on && <Icon name="check" size={12} stroke={2.4} />}
                {p.name}
              </span>
            ))}
            <span className="c05-plat c05-plat-add">
              <Icon name="plus" size={12} />
              更多
            </span>
          </div>
        </section>
      </div>
      <div className="border-t border-[var(--line)] p-5">
        <Generate05 gen={gen} />
      </div>
    </aside>
  )
}

export function Seg05({ s, marks = true }: { s: Segment; marks?: boolean }) {
  if (marks && s.mark === 'hl') return <span className="c05-hl">{s.t}</span>
  if (marks && s.mark === 'select') return <span className="c05-sel">{s.t}</span>
  return <>{s.t}</>
}

export function AiToolbar05() {
  return (
    <div className="c05-toolbar">
      <span className="it text-[#8fe0d3]">
        <Icon name="sparkles" size={14} />
        AI
      </span>
      <span className="mx-0.5 h-4 w-px bg-white/15" />
      {editActions.map((a, i) => (
        <span key={a.id} className="it" data-on={i === 2}>
          <Icon name={a.icon} size={14} />
          {a.label}
          {i === 2 && <Icon name="chevronDown" size={11} />}
        </span>
      ))}
      <span className="mx-0.5 h-4 w-px bg-white/15" />
      <span className="it font-mono text-[11px] text-white/50">⌘ J</span>
    </div>
  )
}

export function Document05({
  reveal,
  toolbar = true,
  notes = true,
  marks = true,
}: {
  reveal: boolean
  toolbar?: boolean
  notes?: boolean
  marks?: boolean
}) {
  let n = 0
  const row = () => {
    const i = n++
    return reveal ? { className: 'c05-rise', style: { animationDelay: `${i * 110}ms` } } : {}
  }
  const pad = (v: number) => String(v).padStart(2, '0')
  return (
    <div className="relative">
      <div {...row()}>
        <div className="relative mb-3">
          <span className="c05-gutter !top-[1px]">{pad(1)}</span>
          <div className="c05-meta !text-[var(--tide)]">
            {copy.platform} · 种草笔记 · 版本 {copy.version}
          </div>
        </div>
      </div>
      <div {...row()}>
        <div className="relative mb-5">
          <span className="c05-gutter !top-[14px]">{pad(2)}</span>
          <h1 className="serif text-[29px] font-bold leading-[1.4] tracking-[0.01em]">{copy.title}</h1>
        </div>
      </div>
      {copy.paragraphs.map((p, i) => (
        <div key={i} {...row()}>
          <div className="relative mb-[14px]">
            <span className="c05-gutter">{pad(i + 3)}</span>
            <p className="serif text-[16.5px] leading-[2.05] text-[#1b2d2c]">
              {p.map((s, j) => (
                <Seg05 key={j} s={s} marks={marks} />
              ))}
            </p>
            {notes && (i === 1 || i === 3) && (
              <span className="c05-badge absolute -right-[34px] top-[9px]">{i === 1 ? 1 : 2}</span>
            )}
            {toolbar && i === 1 && (
              <div className="absolute -top-[42px] left-[214px] z-10">
                <AiToolbar05 />
              </div>
            )}
          </div>
        </div>
      ))}
      <div {...row()}>
        <div className="relative mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[14px] text-[var(--tide)]">
          <span className="c05-gutter !top-[3px]">{pad(7)}</span>
          {copy.tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </div>
      </div>
    </div>
  )
}

export function Skeleton05() {
  const widths = [34, 86, 100, 97, 100, 62, 100, 91, 74, 100, 88, 46]
  return (
    <div>
      <div className="mb-6 flex items-center gap-2.5 text-[12.5px] text-[var(--tide)]">
        <WaveLoader05 />
        正在依据品牌语气 {tone.version} 生成 · 小红书 A / B · 抖音 · 淘宝 · 微信
      </div>
      <div className="space-y-[15px]">
        {widths.map((w, i) => (
          <div
            key={i}
            className={`c05-shimmer rounded-[4px] bg-[#dcebe7] ${i === 1 ? 'h-7' : 'h-[14px]'}`}
            style={{ width: `${w}%` }}
          />
        ))}
      </div>
    </div>
  )
}

export function Toast05() {
  return (
    <div className="c05-toast flex items-center gap-2 whitespace-nowrap rounded-full bg-[var(--abyss)] py-2 pl-2.5 pr-4 text-[12.5px] text-white shadow-lg">
      <span className="flex size-5 items-center justify-center rounded-full bg-[var(--crest)]">
        <Icon name="check" size={12} stroke={2.6} />
      </span>
      已生成 {batch.total} 篇 · 已存入草稿箱
    </div>
  )
}

function EditorColumn({ gen }: { gen: GenDemo }) {
  return (
    <section className="relative flex min-w-0 flex-1 flex-col bg-[var(--paper)]">
      <div className="flex h-[48px] shrink-0 items-end gap-0.5 border-b border-[var(--line)] px-6">
        {versionTabs.map((v, i) => (
          <span key={v.id} className="c05-vtab" data-on={i === 0}>
            {v.label}
          </span>
        ))}
        <div className="mb-[13px] ml-auto flex items-center gap-3 text-[var(--faint)]">
          <span className="c05-meta">字数 {copyLength}</span>
          <span className="c05-meta">阅读约 1 分钟</span>
          <Icon name="undo" size={15} />
          <Icon name="redo" size={15} />
        </div>
      </div>
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <div className="absolute inset-0 px-[70px] pt-10">
          {gen.phase === 'generating' ? <Skeleton05 /> : <Document05 key={gen.runId} reveal={gen.runId > 0} />}
        </div>
        {gen.phase === 'done' && (
          <div className="absolute left-1/2 top-4 -translate-x-1/2">
            <Toast05 />
          </div>
        )}
      </div>
      <div className="flex h-[42px] shrink-0 items-center gap-5 border-t border-[var(--line)] px-6 text-[12px] text-[var(--mute)]">
        <span className="flex items-center gap-1.5">
          <span className="c05-dot" />
          AI 生成 · 品牌语气 {tone.version}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="c05-badge !size-[15px] !text-[9px]">2</span>
          条修改建议
        </span>
        <span className="ml-auto flex items-center gap-1.5">
          <Icon name="copy" size={14} />
          复制全文
        </span>
        <span className="flex items-center gap-1.5">
          <Icon name="image" size={14} />
          插入配图
        </span>
        <span className="flex items-center gap-1.5">
          <Icon name="save" size={14} />
          存为草稿
        </span>
      </div>
    </section>
  )
}

export function TideGauge05({ value, runId = 0, size = 84 }: { value: number; runId?: number; size?: number }) {
  const id = useSvgId('g05')
  const level = 6 + (1 - value / 100) * 72
  return (
    <svg width={size} height={size} viewBox="0 0 84 84" aria-hidden="true">
      <defs>
        <clipPath id={id}>
          <circle cx="42" cy="42" r="37" />
        </clipPath>
      </defs>
      <circle cx="42" cy="42" r="40.5" fill="none" stroke="#CFE0DC" />
      <g clipPath={`url(#${id})`}>
        <rect width="84" height="84" fill="#F1F8F6" />
        <g key={runId} className={runId ? 'c05-tide-in' : undefined}>
          <g transform={`translate(0 ${level - 2})`}>
            <path className="c05-wave-84r" d={wavePath(168, 42, 4, 90)} fill="#2FB3A3" opacity=".35" />
          </g>
          <g transform={`translate(0 ${level + 2})`}>
            <path className="c05-wave-84" d={wavePath(168, 42, 3.4, 90)} fill="#0E6E6A" />
          </g>
        </g>
      </g>
    </svg>
  )
}

function ScoreCard05({ runId }: { runId: number }) {
  return (
    <div className="c05-card p-4">
      <div className="flex items-center gap-4">
        <TideGauge05 value={brandScore.total} runId={runId} />
        <div>
          <div className="text-[12px] text-[var(--mute)]">品牌一致性</div>
          <div className="flex items-baseline gap-1">
            <span className="serif text-[42px] font-bold leading-none text-[var(--tide)]">{brandScore.total}</span>
            <span className="mono text-[12px] text-[var(--faint)]">/ 100</span>
          </div>
          <div className="mt-1.5 text-[11.5px] text-[var(--mute)]">高于近 30 天均值 6 分</div>
        </div>
      </div>
      <div className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-[var(--line-2)] pt-3">
        {brandScore.items.map((it) => (
          <div key={it.label}>
            <div className="flex items-baseline justify-between text-[11.5px]">
              <span className="text-[var(--mute)]">{it.label}</span>
              <span className="mono text-[var(--ink)]">{it.display}</span>
            </div>
            <div className="mt-1 h-[3px] overflow-hidden rounded-full bg-[var(--line-2)]">
              <div className="h-full rounded-full bg-[var(--tide)]" style={{ width: `${it.value}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function ImageCard05({ gen }: { gen: GenDemo }) {
  const loading = gen.phase === 'generating'
  return (
    <div className="c05-card p-4">
      <div className="flex items-baseline justify-between">
        <span className="text-[13px] font-medium">AI 配图</span>
        <span className="text-[11px] text-[var(--faint)]">{imageGen.style}</span>
      </div>
      <div className="mt-2.5 flex gap-1">
        {imageGen.sizes.map((s) => (
          <span key={s.id} className="c05-size" data-on={s.id === imageGen.selected}>
            {s.label}
          </span>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-[11.5px] text-[var(--mute)]">
        <Icon name="ratio" size={14} className="text-[var(--faint)]" />
        尺寸
        <span className="c05-num">{imageGen.custom.w}</span>×<span className="c05-num">{imageGen.custom.h}</span>
        px
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {imageGen.results.map((r, i) => (
          <figure
            key={r.scene}
            className={`relative aspect-[3/4] overflow-hidden rounded-[6px] ${
              i === 0 ? 'outline-2 outline-offset-2 outline-[var(--tide)]' : ''
            } ${gen.runId && !loading ? 'c05-rise' : ''}`}
            style={gen.runId ? { animationDelay: `${500 + i * 120}ms` } : undefined}
          >
            {loading ? (
              <div className="c05-shimmer h-full bg-[#dcebe7]" />
            ) : (
              <ProductArt scene={r.scene} p={art05} label={`AI 配图：${r.label}`} />
            )}
            <figcaption className="absolute bottom-1 left-1 rounded-[4px] bg-[rgba(6,43,47,.72)] px-1.5 py-[1px] text-[10px] text-white">
              {r.label}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <span className="c05-field flex-1 justify-center gap-1.5 text-[var(--mute)]">
          <Icon name="refresh" size={14} />
          重新生成
        </span>
        <span className="c05-field flex-1 justify-center gap-1.5 text-[var(--mute)]">
          <Icon name="download" size={14} />
          下载 3 张
        </span>
      </div>
    </div>
  )
}

function NotesCard05({ gen }: { gen: GenDemo }) {
  return (
    <div>
      <Label05 text="修改建议" meta="02" />
      <div className="space-y-2">
        {copy.notes.map((n, i) => (
          <div
            key={n.title}
            className={`c05-card flex gap-2.5 p-3 ${gen.runId && gen.phase !== 'generating' ? 'c05-slide' : ''}`}
            style={gen.runId ? { animationDelay: `${900 + i * 140}ms` } : undefined}
          >
            <span className="c05-badge mt-[1px]">{i + 1}</span>
            <div className="flex-1">
              <div className="text-[12.5px] font-medium">{n.title}</div>
              <div className="mt-0.5 text-[11.5px] leading-[1.6] text-[var(--mute)]">{n.text}</div>
            </div>
            <span className="self-start text-[11.5px] font-medium text-[var(--tide)]">采纳</span>
          </div>
        ))}
      </div>
    </div>
  )
}

function AssistantColumn({ gen }: { gen: GenDemo }) {
  return (
    <aside className="flex w-[340px] shrink-0 flex-col border-l border-[var(--line)] bg-[var(--foam)]">
      <div className="flex items-baseline justify-between px-5 pb-3 pt-5">
        <h2 className="serif text-[17px] font-semibold">AI 助手</h2>
        <span className="c05-meta">03 / ASSIST</span>
      </div>
      <div className="flex flex-1 flex-col gap-4 px-5">
        <ScoreCard05 runId={gen.runId} />
        <ImageCard05 gen={gen} />
        <NotesCard05 gen={gen} />
      </div>
    </aside>
  )
}

import type { ReactNode } from 'react'
import Icon from '../../shared/Icon'
import ProductArt from '../../shared/ProductArt'
import {
  batch,
  brand,
  brandScore,
  copy,
  copyLength,
  editActions,
  imageGen,
  product,
  project,
  request,
  tone,
  type ArtScene,
  type Segment,
} from '../../shared/content'
import { useSvgId } from '../../shared/motion'
import { Postmark08 } from './Logo08'
import Shell08 from './Shell08'
import { C08, MARK08, art08, orbitPath, orbitPt } from './theme08'

/*
 * 月面邮局 workbench, static main frame: 寄件单 on the left, the master letter on the moon with
 * four platform satellites on its orbit, 月光显影 prints on the right. Nothing animates yet; the
 * frame shows the delivered state that the generation sequence will come to rest on.
 */

/** The four platforms candidate 08 delivers to; kept local so shared content stays untouched. */
const platforms08 = [
  { id: 'xhs', name: '小红书', kind: '种草笔记', limit: '300–400 字', icon: 'bookmark', deg: 302 },
  { id: 'dy', name: '抖音', kind: '口播脚本', limit: '30 秒', icon: 'play', deg: 58 },
  { id: 'pyq', name: '微信朋友圈', kind: '短文案', limit: '80 字', icon: 'heart', deg: 238 },
  { id: 'gzh', name: '微信公众号', kind: '图文推送', limit: '800 字', icon: 'fileText', deg: 122 },
] as const

type Platform08 = (typeof platforms08)[number]

const ratios08 = imageGen.sizes.filter((s) => s.id !== 'custom')
const ratioPx = imageGen.sizes.find((s) => s.id === imageGen.selected)?.px ?? ''
const selection = copy.paragraphs.flat().find((s) => s.mark === 'select')?.t ?? ''

/* Orbit canvas: the column between the 296px form and the 316px prints, under the 52px toolbar. */
const W = 1440 - 296 - 316
const H = 800 - 52
const CX = W / 2
const CY = 386
const RX = 362
const RY = 286
const CARD = { w: 188, h: 104 }

/** Seeded star field, so the static frame renders identically every time. */
const STARS = (() => {
  let seed = 8
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  return Array.from({ length: 86 }, () => {
    const x = rnd() * W
    const y = rnd() * H
    const r = rnd()
    return { x, y, size: r > 0.93 ? 2.6 : 0.45 + r * 0.75, o: 0.3 + rnd() * 0.5, warm: rnd() > 0.78 }
  })
})()

function sparkle(x: number, y: number, s: number) {
  const k = s * 0.28
  return `M${x} ${y - s}L${x + k} ${y - k}L${x + s} ${y}L${x + k} ${y + k}L${x} ${y + s}L${x - k} ${y + k}L${x - s} ${y}L${x - k} ${y - k}Z`
}

/** Stars, the moon halo and three orbits: outer (star blue), delivery (gold), inner (dashed gold). */
function Sky08() {
  const halo = useSvgId('halo08')
  return (
    <svg className="pointer-events-none absolute inset-0" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs>
        <radialGradient id={halo}>
          <stop offset="0" stopColor={C08.gold2} stopOpacity=".14" />
          <stop offset=".55" stopColor={C08.gold2} stopOpacity=".05" />
          <stop offset="1" stopColor={C08.gold2} stopOpacity="0" />
        </radialGradient>
      </defs>
      {STARS.map((s, i) =>
        s.size > 2 ? (
          <path key={i} d={sparkle(s.x, s.y, s.size)} fill={C08.gold2} opacity={s.o} />
        ) : (
          <circle key={i} cx={s.x} cy={s.y} r={s.size} fill={s.warm ? C08.gold2 : C08.ink} opacity={s.o} />
        ),
      )}
      <circle cx={CX} cy={CY} r="330" fill={`url(#${halo})`} />
      <ellipse cx={CX} cy={CY} rx={RX + 44} ry={RY + 48} fill="none" stroke={C08.star} strokeOpacity=".5" strokeWidth=".8" />
      <path d={orbitPath(CX, CY, RX, RY)} fill="none" stroke={C08.gold} strokeOpacity=".6" />
      <ellipse cx={CX} cy={CY} rx={RX - 100} ry={RY - 76} fill="none" stroke={C08.gold} strokeOpacity=".3" strokeDasharray="2 5" />
      {[90, 270].map((deg) => {
        const [x, y] = orbitPt(CX, CY, RX, RY, deg)
        return (
          <g key={deg}>
            <circle cx={x} cy={y} r="7" fill="none" stroke={C08.gold} strokeOpacity=".35" />
            <circle cx={x} cy={y} r="2.6" fill={C08.gold} />
          </g>
        )
      })}
      {(
        [
          [34, C08.ink, 2.6],
          [214, C08.gold2, 2],
        ] as const
      ).map(([deg, fill, r]) => {
        const [x, y] = orbitPt(CX, CY, RX + 44, RY + 48, deg)
        return <circle key={deg} cx={x} cy={y} r={r} fill={fill} />
      })}
    </svg>
  )
}

/** A platform satellite on the delivery orbit; its corner carries the gold delivery postmark. */
function Satellite08({ p, current = false }: { p: Platform08; current?: boolean }) {
  const [x, y] = orbitPt(CX, CY, RX, RY, p.deg)
  return (
    <div
      className="c08-card absolute flex flex-col justify-between px-3 py-3"
      data-lit="true"
      style={{ left: x - CARD.w / 2, top: y - CARD.h / 2, width: CARD.w, height: CARD.h }}
    >
      <div className="flex items-center gap-2">
        <span className="c08-planet size-[28px]">
          <Icon name={p.icon} size={14} />
        </span>
        <div className="min-w-0 whitespace-nowrap">
          <div className="flex items-center gap-2 text-[13.5px] leading-[18px]">
            {p.name}
            {current && <span className="c08-dot" title="正在查看" />}
          </div>
          <div className="mt-0.5 text-[11px] leading-4 text-[var(--sub)]">
            {p.kind} · {p.limit}
          </div>
        </div>
      </div>
      <div className="flex items-center gap-1 border-t border-dashed border-[var(--line-2)] pt-2.5">
        <span className="c08-ver" data-on="true">
          A
        </span>
        <span className="c08-ver">B</span>
        <span className="ml-auto flex items-center gap-1 text-[11px] text-[var(--gold-2)]">
          <Icon name="check" size={12} stroke={2.2} />
          已投递
        </span>
      </div>
      <span aria-hidden="true" className="c08-stamp-rest absolute -right-3 -top-3.5">
        <Postmark08 size={30} tile={false} onDark />
      </span>
    </div>
  )
}

/** Date cancellation over the letter's stamp: wavy lines and a LUNAR POST ring. */
function Cancel08({ className = '' }: { className?: string }) {
  const arc = useSvgId('arc08')
  const ink = C08.goldDeep
  return (
    <svg width="104" height="62" viewBox="0 0 104 62" aria-hidden="true" className={className}>
      <defs>
        <path id={arc} d="M-20.5 0A20.5 20.5 0 0 1 20.5 0" />
      </defs>
      <g fill="none" stroke={ink} strokeWidth="1.1" opacity=".55">
        {[19, 26, 33, 40].map((y) => (
          <path key={y} d={`M2 ${y}c4-3 8-3 12 0s8 3 12 0 8-3 12 0`} />
        ))}
      </g>
      <g transform="translate(70 31)" fill={ink} opacity=".85">
        <circle r="27" fill="none" stroke={ink} strokeWidth="1.4" />
        <circle r="17.5" fill="none" stroke={ink} strokeWidth=".7" strokeDasharray="1.4 1.8" />
        <text className="c08-svg" style={{ fontSize: 5.6, letterSpacing: '0.18em' }}>
          <textPath href={`#${arc}`} startOffset="50%" textAnchor="middle">
            LUNAR POST
          </textPath>
        </text>
        <text y="3" textAnchor="middle" className="c08-svg-unb" style={{ fontSize: 8 }}>
          10·22
        </text>
        <text y="12" textAnchor="middle" className="c08-svg" style={{ fontSize: 5.5 }}>
          {project.savedAt}
        </text>
      </g>
    </svg>
  )
}

/** Gold wax seal with the crescent pressed into it. */
function WaxSeal08() {
  const wax = useSvgId('wax08')
  return (
    <svg width="50" height="50" viewBox="0 0 50 50" aria-hidden="true" className="block">
      <defs>
        <radialGradient id={wax} gradientUnits="userSpaceOnUse" cx="19" cy="17" r="34">
          <stop offset="0" stopColor={C08.gold2} />
          <stop offset=".45" stopColor={C08.gold} />
          <stop offset="1" stopColor={C08.goldDeep} />
        </radialGradient>
      </defs>
      <g fill={`url(#${wax})`}>
        <circle cx="25" cy="25" r="20" />
        {Array.from({ length: 9 }, (_, i) => {
          const a = (i * 40 * Math.PI) / 180
          return <circle key={i} cx={25 + 19.5 * Math.cos(a)} cy={25 + 19.5 * Math.sin(a)} r={i % 2 ? 3.6 : 4.4} />
        })}
      </g>
      <circle cx="25" cy="25" r="14.5" fill="none" stroke={C08.goldDeep} strokeOpacity=".55" />
      <path d={MARK08.moon} fill={C08.goldDeep} fillOpacity=".75" transform="translate(25 25) scale(.78) translate(-24 -25.5)" />
    </svg>
  )
}

function Seg08({ s }: { s: Segment }) {
  if (s.mark === 'hl') return <span className="c08-hl">{s.t}</span>
  if (s.mark === 'select') return <span className="c08-sel">{s.t}</span>
  return <>{s.t}</>
}

function Address08({ k, v, faint = false }: { k: string; v: string; faint?: boolean }) {
  return (
    <div className="flex items-baseline gap-2">
      <span className="man w-[36px] text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[var(--paper-sub)]">{k}</span>
      <span className={faint ? 'text-[12px] text-[var(--paper-sub)]' : 'text-[12.5px]'}>{v}</span>
    </div>
  )
}

/** The master letter on the moon: platform tabs on top, stamp and postmark, copy, wax seal. */
function Letter08() {
  const xhs = platforms08[0]
  return (
    <div className="absolute left-1/2 z-[2] w-[384px] -translate-x-1/2 -translate-y-1/2" style={{ top: CY }}>
      <div className="absolute bottom-full left-1 z-[1] flex items-end gap-[3px]">
        {platforms08.map((p, i) => (
          <span key={p.id} className="c08-tab px-3.5" data-on={i === 0}>
            {p.name}
          </span>
        ))}
      </div>
      <div className="c08-paper relative px-[26px] pb-[34px] pt-5">
        <div className="flex items-start justify-between">
          <div className="flex flex-col gap-1.5 pt-1">
            <Address08 k="To" v={`${xhs.name} · ${xhs.kind}`} />
            <Address08 k="From" v={brand.shop} faint />
          </div>
          <div className="relative -mr-1.5 -mt-1 h-[64px] w-[112px] shrink-0">
            <span className="c08-lift absolute right-0 top-0">
              <span className="c08-perf block h-[64px] w-[52px]">
                <ProductArt scene="box" p={art08} className="block size-full" />
              </span>
            </span>
            <Cancel08 className="c08-stamp-rest absolute -left-1 top-3" />
          </div>
        </div>
        <div className="c08-rule mt-3.5" />
        <p className="mt-4 text-[20px] font-light leading-[1.4] tracking-[0.02em]">{copy.title}</p>
        <div className="mt-3 flex flex-col gap-2 text-[13.5px] leading-[1.8]">
          {copy.paragraphs.map((para, i) => (
            <p key={i}>
              {para.map((s, j) => (
                <Seg08 key={j} s={s} />
              ))}
            </p>
          ))}
        </div>
        <p className="mt-3 flex flex-wrap gap-x-2 text-[12px] text-[var(--gold-deep)]">
          {copy.tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </p>
        <div className="c08-rule mt-4 flex items-center justify-between pt-3 text-[11.5px] text-[var(--paper-sub)]">
          <span>{brand.name}·寄</span>
          <span className="unb text-[9.5px]">
            {copyLength} 字 · {project.version}
          </span>
        </div>
        <span className="c08-lift absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2">
          <WaxSeal08 />
        </span>
      </div>
    </div>
  )
}

/** Master-draft metadata, version switch and edit actions for the selection. Static for now. */
function Toolbar08() {
  return (
    <div className="c08-sub flex h-[52px] shrink-0 items-center gap-3 px-5">
      <div className="flex items-center gap-2">
        <span className="text-[11.5px] text-[var(--faint)]">母稿</span>
        <span className="text-[12.5px]">{copy.platform}</span>
        <span className="flex gap-1">
          {['A', 'B'].map((v) => (
            <span key={v} className="c08-ver" data-on={v === copy.version}>
              {v}
            </span>
          ))}
        </span>
        <span className="unb text-[9.5px] text-[var(--faint)]">{project.version}</span>
      </div>
      <span className="h-5 w-px bg-[var(--line-2)]" />
      <span className="text-[11.5px] text-[var(--faint)]">
        已选 <span className="unb text-[var(--ink)]">{selection.length}</span> 字
      </span>
      <div className="flex items-center gap-1.5">
        {editActions.map((a) => (
          <span key={a.id} className="c08-btn">
            <Icon name={a.icon} size={14} className="text-[var(--gold)]" />
            {a.label}
          </span>
        ))}
      </div>
      <div className="ml-auto flex items-center gap-2">
        <span className="c08-icon-btn" title="撤销">
          <Icon name="undo" size={15} />
        </span>
        <span className="c08-icon-btn" title="重做">
          <Icon name="redo" size={15} />
        </span>
      </div>
    </div>
  )
}

function Field08({ no, label, meta, children }: { no: string; label: string; meta?: ReactNode; children: ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex h-[18px] items-center gap-2">
        <span className="unb text-[9.5px] text-[var(--gold)]">{no}</span>
        <span className="text-[12.5px]">{label}</span>
        {meta && <span className="ml-auto text-[11px] text-[var(--faint)]">{meta}</span>}
      </div>
      <div className="c08-well px-3 py-2.5">{children}</div>
    </div>
  )
}

/** 寄件单: the brief, as five equally weighted fields of a postal form. */
function Form08() {
  return (
    <div className="c08-side flex w-[296px] shrink-0 flex-col border-r border-[var(--line)] px-5 pb-5 pt-[18px]">
      <div className="flex items-end justify-between">
        <div>
          <div className="eyebrow">Sender form</div>
          <div className="mt-1.5 text-[18px] font-light tracking-[0.12em]">寄件单</div>
        </div>
        <span className="unb rounded-[4px] border border-dashed border-[var(--line-2)] px-2 py-[3px] text-[9.5px] text-[var(--faint)]">
          No.1102
        </span>
      </div>
      <div className="c08-foil mb-4 mt-3.5" />
      <div className="flex flex-col gap-3.5">
        <Field08 no="01" label="寄件内容" meta="自然语言">
          <p className="text-[13px] leading-[1.7]">{request.text}</p>
          <div className="mt-2 flex items-center justify-between text-[11px] text-[var(--faint)]">
            <span>目标 {request.length}</span>
            <span className="unb text-[9.5px]">
              {request.text.length} / {request.limit}
            </span>
          </div>
        </Field08>
        <Field08 no="02" label="商品" meta={product.spec}>
          <div className="flex items-center gap-3">
            <span className="block size-[44px] shrink-0 overflow-hidden rounded-[8px] border border-[var(--line-2)]">
              <ProductArt scene="box" p={art08} className="block size-full" label={product.name} />
            </span>
            <div className="min-w-0">
              <div className="truncate text-[13px]">{product.name}</div>
              <div className="mt-0.5 truncate text-[11px] text-[var(--faint)]">
                {product.image} · {product.imageSize}
              </div>
            </div>
          </div>
        </Field08>
        <Field08 no="03" label="核心卖点" meta={`${product.points.length} 项`}>
          <div className="flex flex-wrap gap-1.5">
            {product.points.map((p) => (
              <span key={p} className="c08-chip">
                {p}
              </span>
            ))}
          </div>
        </Field08>
        <Field08 no="04" label="目标人群">
          <div className="flex items-center gap-2 text-[13px]">
            <Icon name="user" size={15} className="text-[var(--gold)]" />
            {product.audience}
          </div>
        </Field08>
        <Field08 no="05" label="品牌语气" meta={`已学习 ${tone.learned} 篇 · ${tone.version}`}>
          <div className="flex gap-1.5">
            {tone.tags.map((t) => (
              <span key={t} className="c08-chip" data-on="true">
                {t}
              </span>
            ))}
          </div>
          <div className="mt-2.5 flex flex-col gap-1.5">
            {tone.traits.map((t) => (
              <div key={t.label} className="flex h-4 items-center gap-2.5">
                <span className="w-[40px] shrink-0 text-[11.5px] text-[var(--sub)]">{t.label}</span>
                <span className="relative h-[3px] flex-1 rounded-full bg-[var(--line)]">
                  <span className="absolute inset-y-0 left-0 rounded-full bg-[var(--gold)]" style={{ width: `${t.value}%` }} />
                </span>
                <span className="unb w-[22px] shrink-0 text-right text-[9.5px] text-[var(--sub)]">{t.value}</span>
              </div>
            ))}
          </div>
        </Field08>
      </div>
      <div className="mt-auto flex items-center gap-3 border-t border-dashed border-[var(--line-2)] pt-3.5">
        <span className="text-[12px] text-[var(--sub)]">寄往</span>
        <div className="flex -space-x-1.5">
          {platforms08.map((p) => (
            <span key={p.id} className="c08-planet size-[26px] ring-2 ring-[var(--deep)]" title={p.name}>
              <Icon name={p.icon} size={12} />
            </span>
          ))}
        </div>
        <span className="ml-auto text-[11.5px] text-[var(--faint)]">
          <span className="unb text-[var(--ink)]">{batch.platforms}</span> 个平台 · 各{' '}
          <span className="unb text-[var(--ink)]">{batch.versions}</span> 版
        </span>
      </div>
    </div>
  )
}

function Thumb08({ scene, label, picked = false }: { scene: ArtScene; label: string; picked?: boolean }) {
  return (
    <div className="relative">
      <div className="c08-perf h-[82px] w-[62px]">
        <ProductArt scene={scene} p={art08} className="block size-full" label={label} />
      </div>
      {picked && (
        <span className="absolute -right-1.5 -top-1.5 flex size-[18px] items-center justify-center rounded-full bg-[var(--gold)] text-[var(--deep)]">
          <Icon name="check" size={11} stroke={2.6} />
        </span>
      )}
    </div>
  )
}

/** Brand consistency as a postmark: perforation ring, gold progress ring, score in the middle. */
function ScoreSeal08() {
  const r = 41
  const c = 2 * Math.PI * r
  const step = (2 * Math.PI * 53) / 72
  return (
    <svg width="112" height="112" viewBox="0 0 112 112" role="img" aria-label={`品牌一致性 ${brandScore.total} 分`} className="shrink-0">
      <g transform="translate(56 56)">
        <circle r="53" fill="none" stroke={C08.gold} strokeOpacity=".5" strokeWidth="2.4" strokeLinecap="round" strokeDasharray={`0.01 ${step - 0.01}`} />
        <circle r={r} fill="none" stroke={C08.line} strokeWidth="5" />
        <circle
          r={r}
          fill="none"
          stroke={C08.gold}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={`${(c * brandScore.total) / 100} ${c}`}
          transform="rotate(-90)"
        />
        <circle r="33" fill="none" stroke={C08.gold} strokeOpacity=".45" strokeWidth=".7" strokeDasharray="1.4 1.8" />
        <text y="5" textAnchor="middle" className="c08-svg-unb" style={{ fontSize: 24 }} fill={C08.ink}>
          {brandScore.total}
        </text>
        <text y="19" textAnchor="middle" className="c08-svg-sc" style={{ fontSize: 8.5 }} fill={C08.sub}>
          品牌一致性
        </text>
      </g>
    </svg>
  )
}

/** 月光显影: stamp-style AI prints, style chips, the brand postmark score and the send action. */
function Develop08() {
  const [main] = imageGen.results
  return (
    <div className="c08-side flex w-[316px] shrink-0 flex-col border-l border-[var(--line)] px-4 pb-5 pt-[18px]">
      <div className="flex items-end justify-between">
        <div>
          <div className="eyebrow">Moonlight develop</div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="text-[18px] font-light tracking-[0.12em]">月光显影</span>
            <span className="text-[12px] text-[var(--sub)]">· AI 配图</span>
          </div>
        </div>
        <span className="c08-btn" data-tone="gold">
          <Icon name="refresh" size={14} />
          重新显影
        </span>
      </div>
      <div className="c08-foil mb-4 mt-3.5" />
      <div className="mb-2 flex items-center justify-between text-[11.5px] text-[var(--faint)]">
        <span>画幅</span>
        <span className="unb text-[9.5px]">{ratioPx.replace('×', ' × ')}</span>
      </div>
      <div className="c08-seg w-full">
        {ratios08.map((s) => (
          <span key={s.id} className="unb text-[10.5px]" data-on={s.id === imageGen.selected}>
            {s.label}
          </span>
        ))}
      </div>
      <div className="mt-4 flex gap-3">
        <div className="c08-lift-deep shrink-0">
          <div className="c08-perf flex h-[280px] w-[210px] flex-col gap-1.5">
            <ProductArt scene={main.scene} p={art08} className="block min-h-0 w-full flex-1" label={main.label} />
            <div className="flex h-4 items-center justify-between px-0.5">
              <span className="text-[11px]">{main.label}</span>
              <span className="unb text-[8.5px] text-[var(--paper-sub)]">No.01 · {imageGen.selected}</span>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-[17px]">
          {imageGen.results.map((r, i) => (
            <Thumb08 key={r.scene} scene={r.scene} label={r.label} picked={i === 0} />
          ))}
        </div>
      </div>
      <div className="mt-4 flex items-center gap-1.5">
        <span className="mr-1 text-[11.5px] text-[var(--faint)]">风格</span>
        {imageGen.style.split(' · ').map((s) => (
          <span key={s} className="c08-chip" data-on="true">
            {s}
          </span>
        ))}
        <span className="c08-chip" title="添加风格">
          <Icon name="plus" size={12} />
        </span>
      </div>
      <div className="c08-foil my-4" />
      <div className="flex items-center gap-4">
        <ScoreSeal08 />
        <ul className="flex min-w-0 flex-1 flex-col gap-2">
          {brandScore.items.map((it) => (
            <li key={it.label}>
              <div className="flex items-center justify-between text-[11.5px] leading-4">
                <span className="text-[var(--sub)]">{it.label}</span>
                <span className="unb text-[10px]">{it.display}</span>
              </div>
              <span className="relative mt-1 block h-[2px] rounded-full bg-[var(--line)]">
                <span className="absolute inset-y-0 left-0 rounded-full bg-[var(--gold)]" style={{ width: `${it.value}%` }} />
              </span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-auto">
        <span className="c08-primary">
          <Icon name="send" size={18} />
          封缄投递
          <kbd>⌘ ↵</kbd>
        </span>
        <p className="mt-2.5 text-center text-[11px] text-[var(--faint)]">
          {batch.platforms} 平台 × {batch.versions} 版本 = <span className="unb text-[var(--gold-2)]">{batch.total}</span> 篇 · 含配图{' '}
          {imageGen.results.length} 张
        </p>
      </div>
    </div>
  )
}

export default function Workbench08() {
  return (
    <Shell08
      active="create"
      crumbs={[project.campaign, project.piece]}
      status={
        <span className="flex items-center gap-2 text-[12px] text-[var(--sub)]">
          <span className="c08-dot" />
          已生成 {batch.total} 篇 · 已存入草稿箱 · {project.savedAt}
        </span>
      }
      actions={
        <>
          <span className="c08-btn">
            <Icon name="history" size={14} />
            历史版本
          </span>
          <span className="c08-btn">
            <Icon name="folder" size={14} />
            草稿箱
            <span className="unb text-[10px] text-[var(--gold-2)]">{project.drafts}</span>
          </span>
          <span className="c08-btn" data-tone="gold">
            <Icon name="share" size={14} />
            分享
          </span>
        </>
      }
    >
      <div className="flex h-full">
        <Form08 />
        <div className="flex min-w-0 flex-1 flex-col">
          <Toolbar08 />
          <div className="relative min-h-0 flex-1 overflow-hidden">
            <Sky08 />
            {platforms08.map((p, i) => (
              <Satellite08 key={p.id} p={p} current={i === 0} />
            ))}
            <Letter08 />
            <div className="absolute inset-x-5 bottom-4 flex items-center justify-between text-[11px] text-[var(--faint)]">
              <span className="eyebrow">Lunar orbit · {platforms08.length} satellites</span>
              <span className="flex items-center gap-2">
                <span className="c08-dot" />
                已投递{' '}
                <span className="unb text-[var(--ink)]">
                  {platforms08.length}/{platforms08.length}
                </span>
              </span>
            </div>
          </div>
        </div>
        <Develop08 />
      </div>
    </Shell08>
  )
}

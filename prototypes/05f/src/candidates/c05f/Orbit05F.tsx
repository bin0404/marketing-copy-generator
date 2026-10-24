import { serviceMode05F } from '../../shared/service05f'
import { selectGenerated05F } from './generationService05f'
import Icon from '../../shared/Icon'
import ProductArt from '../../shared/ProductArt'
import { useSvgId, type GenDemo } from '../../shared/motion'
import { brand, copy, product, tone } from '../../shared/content'
import { Seg05, WaveLoader05 } from '../c05/Workbench05'
import { art05 } from '../c05/theme05'
import { STAR06 } from '../c06/theme06'
import { orbitPath, orbitPt } from '../c08/theme08'
import { channels05F, orbit05F, type Channel05F, type Plan05F } from './channels05f'
import { charsOf, textOf, type Editor05F } from './library05f'
import { useLibrary05F } from './libraryStore05f'

/** The centre column (1440 − rail 68 − brief 296 − assistant 288) between desk bar and status bar. */
export const CANVAS05F = { w: 788, h: 754 }

const { w: W, h: H } = CANVAS05F
const CX = W / 2
const CY = H / 2
const LETTER_W = 416
const SAT_W = 160
/** Four channels sit at (CX ± DX, CY ± DY), clear of the paper; the delivery orbit is solved through them. */
const DX = CX - 12 - SAT_W / 2
const DY = 172
const RX = 348
const RY = DY / Math.sqrt(1 - (DX / RX) ** 2)
const OUTER = { rx: RX + 24, ry: RY + 20 }
/** Specks on the outer ring, placed where they clear the letter and the cards. */
const SPECKS: [number, string, number][] = [
  [28, '#0E6E6A', 2.4],
  [152, '#F2C46D', 2.6],
  [206, '#2FB3A3', 2],
  [332, '#F2C46D', 2.2],
]

/** Side-column slots in tab order, row by row (left, then right); more channels add rows. */
function slot(i: number, n: number): [number, number] {
  const rows = Math.ceil(n / 2)
  const step = rows > 1 ? Math.min(2 * DY, (H - 224) / (rows - 1)) : 0
  const row = Math.floor(i / 2)
  return [CX + (i % 2 ? DX : -DX), CY + (row - (rows - 1) / 2) * step]
}

export default function Orbit05F({ gen, plan }: { gen: GenDemo; plan: Plan05F }) {
  // The letter shows the shared P01 editor (P04 restores and stash compositions land here).
  const { editor: ed } = useLibrary05F()
  const cur = Math.max(
    0,
    orbit05F.findIndex((c) => c.name === ed.platform),
  )
  return (
    <div className="c05f-sea relative shrink-0 overflow-hidden" style={{ height: H }}>
      <Rings05F flowing={gen.phase === 'generating'} />
      <Letter05F gen={gen} plan={plan} ed={ed} cur={cur} />
      {orbit05F.map((c, i) => (
        <Satellite05F key={c.id} c={c} i={i} gen={gen} plan={plan} ed={ed} current={i === cur} />
      ))}
      <span className="c05f-add absolute bottom-3.5 left-4 z-[3]">
        <Icon name="plus" size={12} />
        添加平台
      </span>
      {gen.phase === 'done' && (
        <div className="absolute left-1/2 top-3 z-10 -translate-x-1/2">
          <Toast05F total={plan.total} />
        </div>
      )}
    </div>
  )
}

/** Tide texture, glow and the three rings. Everything here sits under the opaque letter and cards. */
function Rings05F({ flowing }: { flowing: boolean }) {
  const tex = useSvgId('tide05f')
  const glow = useSvgId('glow05f')
  const ring = orbitPath(CX, CY, RX, RY)
  const [mx, my] = orbitPt(CX, CY, RX, RY, 270)
  const [bx, by] = orbitPt(CX, CY, RX, RY, 90)
  return (
    <svg className="pointer-events-none absolute inset-0" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
      <defs>
        <pattern id={tex} width="56" height="22" patternUnits="userSpaceOnUse">
          <path d="M0 11q14-5 28 0t28 0" fill="none" stroke="#0E6E6A" strokeOpacity=".06" />
        </pattern>
        <radialGradient id={glow}>
          <stop offset="0" stopColor="#2FB3A3" stopOpacity=".22" />
          <stop offset=".6" stopColor="#2FB3A3" stopOpacity=".07" />
          <stop offset="1" stopColor="#2FB3A3" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={W} height={H} fill={`url(#${tex})`} />
      <ellipse cx={CX} cy={CY} rx={OUTER.rx} ry={OUTER.ry} fill={`url(#${glow})`} stroke="#BBD5CF" />
      <path d={ring} fill="none" stroke="#0E6E6A" strokeOpacity=".42" strokeWidth="1.3" />
      {flowing && (
        <path className="c05f-flow" d={ring} pathLength={1} fill="none" stroke="#2FB3A3" strokeWidth="2.6" strokeLinecap="round" />
      )}
      <ellipse cx={CX} cy={CY} rx="300" ry="210" fill="none" stroke="#2FB3A3" strokeOpacity=".5" strokeDasharray="2 6" strokeLinecap="round" />
      <circle cx={mx} cy={my} r="11" fill="#F2C46D" fillOpacity=".25" />
      <circle cx={mx} cy={my} r="5" fill="#F2C46D" />
      <circle cx={bx} cy={by} r="7" fill="none" stroke="#2FB3A3" strokeOpacity=".45" />
      <circle cx={bx} cy={by} r="3" fill="#2FB3A3" />
      {SPECKS.map(([deg, fill, r]) => {
        const [x, y] = orbitPt(CX, CY, OUTER.rx, OUTER.ry, deg)
        return <circle key={deg} cx={x} cy={y} r={r} fill={fill} />
      })}
    </svg>
  )
}

/** 08's master letter re-inked in 05: platform tabs, To/From, stamp, the shared copy and a tide seal. */
function Letter05F({ gen, plan, ed, cur }: { gen: GenDemo; plan: Plan05F; ed: Editor05F; cur: number }) {
  const busy = gen.phase === 'generating'
  const lead = orbit05F[cur] ?? channels05F[0]
  const length = charsOf(ed.paragraphs)
  let n = 0
  const rise = () => {
    const k = n++
    return gen.runId > 0 && !busy ? { className: 'c05-rise', style: { animationDelay: `${k * 110}ms` } } : {}
  }
  return (
    <div
      className="absolute z-[2]"
      style={{ left: CX - LETTER_W / 2, top: CY, width: LETTER_W, transform: 'translateY(-50%)' }}
    >
      <div className="flex items-end gap-1 pl-[18px]" aria-label="平台版本">
        {orbit05F.map((c, i) => (
          <span key={c.id} role={serviceMode05F ? "button" : undefined} onClick={()=>{ if(serviceMode05F && !busy) void selectGenerated05F(c.name,0) }} className="c05f-tab" data-on={i === cur} aria-current={i === cur ? 'true' : undefined}>
            <Icon name={c.icon} size={12} />
            {c.name}
          </span>
        ))}
        <span className="c05f-tab c05f-tab-add" title="添加平台">
          <Icon name="plus" size={12} />
        </span>
      </div>
      <article className="c05f-paper relative px-7 pb-[18px] pt-5" aria-label={`母稿 · ${lead.name}${lead.kind}`}>
        <header className="flex items-start justify-between">
          <dl className="grid grid-cols-[40px_1fr] items-baseline gap-y-[5px] text-[12px] leading-[18px] text-[#3a504e]">
            <dt className="c05-meta">TO</dt>
            <dd>{product.audience}</dd>
            <dt className="c05-meta">FROM</dt>
            <dd>
              {brand.name} · 品牌语气 {tone.version}
            </dd>
            <dt className="c05-meta">RE</dt>
            <dd>
              {ed.campaign} · {product.short}
            </dd>
          </dl>
          <div className="relative mr-1 mt-0.5">
            <span className="c05f-perf c05f-lift block h-[60px] w-[50px]">
              <ProductArt scene="box" p={art05} className="block size-full" label={`邮票：${product.name}`} />
            </span>
            <Postmark05F />
          </div>
        </header>
        <div className="c05f-rule my-3.5" />
        <div className="relative">
          <div className={busy ? 'invisible' : undefined}>
            <div {...rise()}>
              <div className="c05-meta !text-[var(--tide)]">
                {lead.name} · {ed.kind} · {ed.baseLabel ? `作品库 ${ed.baseLabel}` : `版本 ${serviceMode05F ? ed.generationVersion ?? "A" : copy.version}`}
                {ed.dirty && ' · 未保存'}
              </div>
            </div>
            <div {...rise()}>
              <h2 className="serif mt-1.5 text-[22px] font-bold leading-[1.45] tracking-[0.01em]">{ed.title}</h2>
            </div>
            <div className="mt-2">
              {ed.paragraphs.map((p, i) => (
                <div key={i} {...rise()}>
                  <div className="relative mb-2">
                    <span className="c05f-gutter">{String(i + 1).padStart(2, '0')}</span>
                    <p className="serif text-[15px] leading-[1.95] text-[#1b2d2c]">
                      {p.map((s, j) => (
                        <Seg05 key={j} s={s} />
                      ))}
                    </p>
                    {ed.annotated && (i === 1 || i === 3) && (
                      <span className="c05-badge absolute -right-[24px] top-[6px]">{i === 1 ? 1 : 2}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
            <div {...rise()}>
              <div className="mt-1 flex flex-wrap gap-x-2.5 gap-y-1 text-[13px] text-[var(--tide)]">
                {ed.tags.map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </div>
            </div>
          </div>
          {busy && <LetterSkeleton05F plan={plan} />}
        </div>
        <footer className="c05f-rule mt-4 flex items-center justify-between pt-3">
          <div className="flex items-center gap-3">
            <span className="c05-meta">字数 {length}</span>
            <span className="c05-meta">阅读约 {Math.max(1, Math.round(length / 300))} 分钟</span>
            <span className="c05-meta">{plan.letters.join(' / ')} 版</span>
          </div>
          <Seal05F />
        </footer>
      </article>
    </div>
  )
}

function LetterSkeleton05F({ plan }: { plan: Plan05F }) {
  const widths = [40, 94, 100, 97, 100, 62, 100, 90, 100, 74, 58]
  return (
    <div className="absolute inset-0">
      <div className="mb-4 flex items-center gap-2.5 text-[12px] text-[var(--tide)]">
        <WaveLoader05 />
        正在依据品牌语气 {tone.version} 生成 {plan.platforms} 个平台 × {plan.versions} 版
      </div>
      <div className="space-y-[13px]">
        {widths.map((w, i) => (
          <div
            key={i}
            className={`c05-shimmer rounded-[4px] bg-[#dcebe7] ${i === 1 ? 'h-6' : 'h-[13px]'}`}
            style={{ width: `${w}%` }}
          />
        ))}
      </div>
    </div>
  )
}

/** Tide postmark cancelling the stamp: wave lines run into a dated ring. */
function Postmark05F() {
  return (
    <svg
      className="pointer-events-none absolute -left-[50px] top-[16px]"
      width="80"
      height="44"
      viewBox="0 0 80 44"
      aria-hidden="true"
    >
      <g fill="none" stroke="#0E6E6A" strokeOpacity=".5" strokeWidth="1.2" strokeLinecap="round">
        <circle cx="58" cy="22" r="19" />
        <circle cx="58" cy="22" r="15.5" strokeDasharray="1.4 2.6" />
        <path d="M0 15q4.5-4 9 0t9 0t9 0t9 0" />
        <path d="M0 22q4.5-4 9 0t9 0t9 0t9 0" />
        <path d="M0 29q4.5-4 9 0t9 0t9 0t9 0" />
      </g>
      <text
        x="58"
        y="20.5"
        textAnchor="middle"
        fontSize="7.5"
        fontWeight="700"
        fill="#0E6E6A"
        fillOpacity=".8"
        style={{ fontFamily: 'var(--font-sans-sc)' }}
      >
        双11
      </text>
      <text x="58" y="30" textAnchor="middle" fontSize="6.5" fill="#0E6E6A" fillOpacity=".8" style={{ fontFamily: 'var(--font-mono)' }}>
        10·31
      </text>
    </svg>
  )
}

/** Restrained tide seal: abyss-teal disc, 06's star in sand, one wave. */
function Seal05F() {
  return (
    <svg width="42" height="42" viewBox="0 0 44 44" aria-hidden="true" className="-rotate-[8deg]">
      <circle cx="22" cy="22" r="20" fill="#0E6E6A" />
      <circle cx="22" cy="22" r="16.5" fill="none" stroke="#F8FBFA" strokeOpacity=".45" strokeDasharray="1.6 2.4" />
      <path transform="translate(14 10) scale(0.667)" d={STAR06} fill="#F2C46D" />
      <path d="M12 31q2.5-2.2 5 0t5 0t5 0t5 0" fill="none" stroke="#F8FBFA" strokeOpacity=".75" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  )
}

/** One platform's adapted version: title, preview, tags, then the editing strip. */
function Satellite05F({
  c,
  i,
  gen,
  plan,
  ed,
  current,
}: {
  c: Channel05F
  i: number
  gen: GenDemo
  plan: Plan05F
  ed: Editor05F
  current: boolean
}) {
  const [x, y] = slot(i, orbit05F.length)
  // The current platform previews the live editor once it differs from the original P01 sample.
  const draft = current && !ed.annotated ? { title: ed.title, body: textOf(ed.paragraphs).join(''), tags: ed.tags.slice(0, 2) } : c.draft
  const busy = gen.phase === 'generating'
  const reveal = gen.runId > 0 && !busy
  return (
    <article
      aria-label={`${c.name} · ${c.kind}`}
      className="c05f-sat absolute z-[3] px-3 pb-2.5 pt-3"
      data-current={current}
      style={{ left: x, top: y, width: SAT_W, transform: 'translate(-50%, -50%)' }}
    >
      <header className="flex items-center gap-2">
        <span className="c05f-planet" data-current={current}>
          <Icon name={c.icon} size={13} />
        </span>
        <h3 className="min-w-0 flex-1 truncate text-[13px] font-medium leading-[18px]">{c.name}</h3>
        {busy ? (
          <WaveLoader05 className="text-[var(--crest)]" />
        ) : (
          <span className="c05f-done" title="已生成">
            <Icon name="check" size={10} stroke={2.6} />
          </span>
        )}
      </header>
      <div className="mt-1 text-[10.5px] leading-[14px] text-[var(--faint)]">
        {c.kind} · {c.limit}
      </div>
      <div className="relative mt-2">
        <div
          className={busy ? 'invisible' : reveal ? 'c05-rise' : undefined}
          style={reveal ? { animationDelay: `${300 + i * 140}ms` } : undefined}
        >
          <div className="serif truncate text-[12.5px] font-bold leading-[18px]">{draft?.title ?? `${c.name} · ${c.kind}`}</div>
          <p className="serif mt-0.5 line-clamp-2 text-[11px] leading-[17px] text-[#3a504e]">
            {draft?.body ?? '起笔后在此生成本平台版本。'}
          </p>
          <div className="mt-1 flex gap-1.5 overflow-hidden whitespace-nowrap text-[10.5px] leading-[15px] text-[var(--tide)]">
            {(draft?.tags ?? []).map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
        {busy && (
          <div className="absolute inset-0 space-y-[7px] pt-[3px]" aria-hidden="true">
            {[74, 100, 88, 46].map((w, k) => (
              <div
                key={k}
                className={`c05-shimmer rounded-[3px] bg-[#dcebe7] ${k === 0 ? 'h-[12px]' : 'h-[9px]'}`}
                style={{ width: `${w}%` }}
              />
            ))}
          </div>
        )}
      </div>
      <footer className="mt-2.5 flex items-center gap-1 border-t border-dashed border-[var(--line)] pt-2">
        {plan.letters.map((v, k) => (
          <span key={v} role={serviceMode05F ? "button" : undefined} onClick={()=>{ if(serviceMode05F && !busy) void selectGenerated05F(c.name,k) }} className="c05f-ver" data-on={serviceMode05F ? current && ed.generationVersion===v : k === 0}>
            {v}
          </span>
        ))}
        <span className="c05f-mini ml-auto" title="重新生成">
          <Icon name="refresh" size={12} />
        </span>
        <span className="c05f-edit" data-on={current}>
          <Icon name="pen" size={11} />
          {current ? '编辑中' : '编辑'}
        </span>
      </footer>
    </article>
  )
}

function Toast05F({ total }: { total: number }) {
  return (
    <div
      role="status"
      className="c05-toast flex items-center gap-2 whitespace-nowrap rounded-full bg-[var(--abyss)] py-2 pl-2.5 pr-4 text-[12.5px] text-white shadow-lg"
    >
      <span className="flex size-5 items-center justify-center rounded-full bg-[var(--crest)]">
        <Icon name="check" size={12} stroke={2.6} />
      </span>
      已生成 {total} 篇 · 可保存到作品库
    </div>
  )
}

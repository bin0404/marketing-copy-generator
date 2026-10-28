import type { ReactNode } from 'react'
import { candidateById, candidates, detailTabs, type Candidate, type CandidateId, type DetailTab } from '../candidates/registry'
import { views, type CandidateViews } from '../candidates/views'
import CandidateBoard from './CandidateBoard'
import TopBar from './TopBar'
import { routeHref } from './router'
import { displayWeight, onColor, paletteExtremes, themeVars } from './theme'

const captions: Record<DetailTab, string> = {
  workbench: '点击「生成」按钮可预览完整的生成流程；流程为本地模拟，不调用模型或付费 API。',
  analytics: '2026 年 10 月数据截至 10/22 16:00，10/23–31 为预测；所有图表由同一组日数据推导。',
  motion: '自动循环播放；关闭动效后，每个演示停在完整的静态终态。',
  storyboard: '生成流程的五个关键帧，以及「减少动态效果」时的替代方案。',
}

const fontSamples: Record<string, string> = {
  思源宋体: '潮水退去，文字浮现',
  思源黑体: '生成文案与配图',
  '思源黑体 Light': '每篇内容都是一封信',
  站酷小薇: '把桂花秋天泡进水里',
  'JetBrains Mono': 'REVENUE +18.2%',
  'Bodoni Moda Italic': 'No. 92 — p. 06',
  'Doto 点阵': '104,750',
  Unbounded: 'LUNAR 92',
  Manrope: 'DELIVERED · 8',
}

export default function CandidatePage({ id, tab }: { id: CandidateId; tab: DetailTab }) {
  const c = candidateById[id]
  const v = views[id]
  const i = candidates.findIndex((x) => x.id === id)
  const prev = candidates[(i + candidates.length - 1) % candidates.length]
  const next = candidates[(i + 1) % candidates.length]
  const label = detailTabs.find((t) => t.id === tab)?.label
  return (
    <div className="min-h-screen" style={themeVars(c.page)}>
      <TopBar route={{ name: 'candidate', id, tab }} />
      <main className="mx-auto max-w-[1600px] px-8 pb-24">
        <Hero c={c} v={v} />

        <nav aria-label="方案页面" className="pg-glass sticky top-14 z-30 mt-12 border-b border-[var(--pg-line)]">
          <div className="flex items-center gap-1 overflow-x-auto">
            {detailTabs.map((t, n) => {
              const on = t.id === tab
              return (
                <a
                  key={t.id}
                  href={routeHref({ name: 'candidate', id, tab: t.id })}
                  aria-current={on ? 'page' : undefined}
                  className="pg-focus relative flex h-[52px] shrink-0 items-center gap-2 px-4 text-[14px] text-[var(--pg-sub)] transition-colors hover:text-[var(--pg-ink)] aria-[current=page]:text-[var(--pg-ink)]"
                >
                  <span className="font-mono text-[11px]">{String(n + 1).padStart(2, '0')}</span>
                  {t.label}
                  {on && <span aria-hidden="true" className="absolute inset-x-3 -bottom-px h-[2px] rounded-full bg-[var(--pg-accent)]" />}
                </a>
              )
            })}
          </div>
        </nav>

        <section aria-label={`${c.name} · ${label}`} className="mt-8">
          <CandidateBoard key={`${id}-${tab}`} id={id} view={tab} />
          <p className="mt-4 text-[13px] text-[var(--pg-sub)]">{captions[tab]}</p>
        </section>

        <Specs c={c} v={v} />

        <nav aria-label="切换方案" className="mt-24 grid gap-4 border-t border-[var(--pg-line)] pt-8 md:grid-cols-2">
          <Neighbour c={prev} tab={tab} dir="prev" />
          <Neighbour c={next} tab={tab} dir="next" />
        </nav>
      </main>
    </div>
  )
}

function Hero({ c, v }: { c: Candidate; v?: CandidateViews }) {
  return (
    <section className="grid gap-8 pt-12 lg:grid-cols-[440px_minmax(0,1fr)]">
      <div className="relative flex min-h-[260px] items-center justify-center overflow-hidden rounded-[24px] border border-[var(--pg-line)] bg-[var(--pg-panel)] px-8">
        <span className="absolute left-5 top-4 font-mono text-[11px] tracking-[0.2em] text-[var(--pg-sub)]">LOGO · LOOP</span>
        {v && <v.Logo size={68} animated onDark={c.page.dark} />}
      </div>
      <div className="flex flex-col justify-center">
        <div className="font-mono text-[12px] tracking-[0.22em] text-[var(--pg-sub)]">
          CANDIDATE {c.id} · {c.en.toUpperCase()}
        </div>
        <h1 className="pg-display mt-3 text-[64px] leading-[1.08]" style={{ fontWeight: displayWeight[c.id] }}>
          {c.name}
        </h1>
        <p className="mt-4 text-[21px] leading-[1.6]">{c.tagline}</p>
        <p className="mt-3 max-w-[760px] text-[15px] leading-[1.9] text-[var(--pg-sub)]">{c.concept}</p>
        <ul aria-label="关键词" className="mt-5 flex flex-wrap gap-2">
          {c.keywords.map((k) => (
            <li key={k} className="rounded-full border border-[var(--pg-line)] px-3 py-1 text-[12.5px] text-[var(--pg-sub)]">
              {k}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function Spec({ n, title, en, lead, children }: { n: string; title: string; en: string; lead?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`spec-${n}`} className="grid gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
      <div>
        <div className="font-mono text-[11.5px] tracking-[0.2em] text-[var(--pg-sub)]">
          {n} · {en}
        </div>
        <h2 id={`spec-${n}`} className="pg-display mt-2 text-[30px] leading-tight">
          {title}
        </h2>
        {lead && <p className="mt-3 text-[14px] leading-[1.85] text-[var(--pg-sub)]">{lead}</p>}
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  )
}

const card = 'rounded-[20px] border border-[var(--pg-line)] bg-[var(--pg-panel)]'

function Specs({ c, v }: { c: Candidate; v?: CandidateViews }) {
  const { darkest } = paletteExtremes(c.palette)
  const grounds = [
    { label: '浅色底组合', bg: '#F6F4EF', ink: '#1C1B19', dark: false },
    { label: '深色底组合', bg: darkest, ink: '#FFFFFF', dark: true },
  ]
  return (
    <div className="mt-24 space-y-20">
      <Spec n="01" title="标志" en="LOGO" lead={c.logo}>
        <div className="grid gap-4 md:grid-cols-2">
          <figure className={`${card} flex flex-col items-center justify-center gap-6 p-8`}>
            {v && <v.Logo variant="mark" size={112} tile />}
            <div className="flex items-end gap-5">
              {[48, 32, 16].map((s) => (
                <div key={s} className="flex flex-col items-center gap-2">
                  {v && <v.Logo variant="mark" size={s} tile />}
                  <span className="font-mono text-[10.5px] text-[var(--pg-sub)]">{s}</span>
                </div>
              ))}
            </div>
            <figcaption className="text-[12.5px] text-[var(--pg-sub)]">应用图标 · 小尺寸</figcaption>
          </figure>
          <div className="grid gap-4">
            <figure className="flex flex-col items-center justify-center gap-4 rounded-[20px] border border-[var(--pg-line)] p-8">
              {v && <v.Logo variant="mark" size={84} tile={false} onDark={c.page.dark} />}
              <figcaption className="text-[12.5px] text-[var(--pg-sub)]">无底标志</figcaption>
            </figure>
            {grounds.map((g) => (
              <figure
                key={g.label}
                className="flex items-center justify-between gap-4 rounded-[20px] px-8 py-7"
                style={{ background: g.bg, color: g.ink, boxShadow: 'inset 0 0 0 1px rgba(127,127,127,.18)' }}
              >
                {v && <v.Logo size={40} onDark={g.dark} />}
                <figcaption className="text-[12.5px] opacity-60">{g.label}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </Spec>

      <Spec n="02" title="色彩" en="PALETTE">
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
          {c.palette.map((s) => (
            <li key={s.hex} className={`${card} overflow-hidden`}>
              <div className="flex h-[128px] items-end p-4 font-mono text-[12px]" style={{ background: s.hex, color: onColor(s.hex) }}>
                {s.hex}
              </div>
              <div className="px-4 py-3">
                <div className="text-[14px] font-medium">{s.name}</div>
                <div className="mt-0.5 text-[12px] text-[var(--pg-sub)]">{s.role}</div>
              </div>
            </li>
          ))}
        </ul>
      </Spec>

      <Spec n="03" title="字体" en="TYPE">
        <ul className="grid gap-4 lg:grid-cols-3">
          {c.fonts.map((f) => (
            <li key={f.name} className={`${card} p-6`}>
              <div
                className="flex h-[88px] items-center overflow-hidden whitespace-nowrap text-[38px] leading-none"
                style={{
                  fontFamily: f.css,
                  fontStyle: f.name.includes('Italic') ? 'italic' : undefined,
                  fontWeight: f.name.includes('Light') ? 300 : f.name.startsWith('Doto') ? 800 : undefined,
                }}
              >
                {fontSamples[f.name] ?? '桂花乌龙冷泡茶'}
              </div>
              <div className="mt-4 flex items-baseline justify-between gap-3 border-t border-[var(--pg-line)] pt-4">
                <span className="text-[14px] font-medium">{f.name}</span>
                <span className="text-[12px] text-[var(--pg-sub)]">{f.role}</span>
              </div>
            </li>
          ))}
        </ul>
      </Spec>

      <Spec n="04" title="布局与动效" en="LAYOUT · MOTION">
        <div className="grid gap-4 lg:grid-cols-2">
          <div className={`${card} p-7`}>
            <h3 className="text-[15px] font-semibold">布局</h3>
            <p className="mt-3 text-[14px] leading-[1.9] text-[var(--pg-sub)]">{c.layout}</p>
          </div>
          <div className={`${card} p-7`}>
            <h3 className="text-[15px] font-semibold">动效原则</h3>
            <p className="mt-3 text-[14px] leading-[1.9] text-[var(--pg-sub)]">{c.motion.principle}</p>
            <dl className="mt-5 grid grid-cols-2 gap-3">
              {c.motion.tokens.map((t) => (
                <div key={t.label} className="rounded-[12px] border border-[var(--pg-line)] px-4 py-3">
                  <dt className="text-[12px] text-[var(--pg-sub)]">{t.label}</dt>
                  <dd className="mt-1 font-mono text-[12.5px]">{t.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Spec>

      <Spec n="05" title="设计理由" en="RATIONALE">
        <ol className="grid gap-4 md:grid-cols-2">
          {c.rationale.map((r, n) => (
            <li key={r.title} className={`${card} p-7`}>
              <span className="font-mono text-[12px] text-[var(--pg-accent)]">{String(n + 1).padStart(2, '0')}</span>
              <h3 className="mt-2 text-[17px] font-semibold">{r.title}</h3>
              <p className="mt-2 text-[14px] leading-[1.85] text-[var(--pg-sub)]">{r.body}</p>
            </li>
          ))}
        </ol>
      </Spec>

      <Spec n="06" title="适用与取舍" en="FIT · TRADE-OFF">
        <div className="grid gap-4 md:grid-cols-2">
          <div className={`${card} p-7`} style={{ boxShadow: 'inset 3px 0 0 var(--pg-accent)' }}>
            <h3 className="text-[15px] font-semibold">最适合</h3>
            <p className="mt-2 text-[14px] leading-[1.85] text-[var(--pg-sub)]">{c.fit}</p>
          </div>
          <div className={`${card} p-7`}>
            <h3 className="text-[15px] font-semibold">取舍</h3>
            <p className="mt-2 text-[14px] leading-[1.85] text-[var(--pg-sub)]">{c.tradeoff}</p>
          </div>
        </div>
      </Spec>
    </div>
  )
}

function Neighbour({ c, tab, dir }: { c: Candidate; tab: DetailTab; dir: 'prev' | 'next' }) {
  return (
    <a
      href={routeHref({ name: 'candidate', id: c.id, tab })}
      className={`pg-focus ${card} block p-7 transition-colors hover:border-[var(--pg-accent)] ${dir === 'next' ? 'md:text-right' : ''}`}
    >
      <div className="font-mono text-[11.5px] tracking-[0.16em] text-[var(--pg-sub)]">
        {dir === 'prev' ? `← 上一套 · ${c.id}` : `下一套 · ${c.id} →`}
      </div>
      <div className="mt-2 text-[26px] leading-tight" style={{ fontFamily: c.page.display, fontWeight: displayWeight[c.id] }}>
        {c.name}
      </div>
      <div className="mt-1 text-[13px] text-[var(--pg-sub)]">{c.tagline}</div>
    </a>
  )
}

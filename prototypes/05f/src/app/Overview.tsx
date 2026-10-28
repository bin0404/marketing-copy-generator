import { useState } from 'react'
import { brand, month, product, todayNote } from '../shared/content'
import { candidates, type Candidate } from '../candidates/registry'
import { views } from '../candidates/views'
import CandidateBoard from './CandidateBoard'
import TopBar from './TopBar'
import { routeHref } from './router'
import { displayWeight, neutralPage, themeVars } from './theme'

const boardViews = [
  { id: 'workbench', label: '创作工作台' },
  { id: 'analytics', label: '营销分析' },
  { id: 'motion', label: '动效预览' },
] as const
type BoardView = (typeof boardViews)[number]['id']

export default function Overview() {
  const [view, setView] = useState<BoardView>('workbench')
  return (
    <div className="min-h-screen" style={themeVars(neutralPage)}>
      <TopBar route={{ name: 'overview' }} />
      <main className="mx-auto max-w-[1600px] px-8 pb-24">
        <Intro />

        <section aria-labelledby="board-title" className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="board-title" className="font-serif-sc text-[28px] font-bold">
                四宫格总览
              </h2>
              <p className="mt-1.5 text-[14px] text-[var(--pg-sub)]">
                在同一视图下并排比较四套方案；点击任一画板进入完整方案。
              </p>
            </div>
            <div role="group" aria-label="展板视图" className="flex rounded-full border border-[var(--pg-line)] bg-[var(--pg-panel)] p-1">
              {boardViews.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  aria-pressed={view === b.id}
                  onClick={() => setView(b.id)}
                  className="pg-focus h-9 rounded-full px-4 text-[13px] text-[var(--pg-sub)] transition-colors hover:text-[var(--pg-ink)] aria-pressed:bg-[var(--pg-ink)] aria-pressed:text-[var(--pg-bg)]"
                >
                  {b.label}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-6 grid gap-6 xl:grid-cols-2">
            {candidates.map((c) => (
              <Quadrant key={c.id} c={c} view={view} />
            ))}
          </div>
        </section>

        <Compare />
        <Notes />
      </main>
    </div>
  )
}

function Intro() {
  const basis = [
    ['示例商品', `${product.name} · ${product.spec}`, brand.shop],
    ['示例数据', `${month.label} · 截至 10/22`, `${todayNote}；10/23–31 为预测`],
    ['每套包含', 'Logo · 创作工作台 · 营销分析', '动效预览 · 关键帧分镜 · 设计说明'],
  ]
  return (
    <section className="grid items-end gap-10 pt-14 lg:grid-cols-[minmax(0,1fr)_440px]">
      <div>
        <div className="font-mono text-[11.5px] tracking-[0.22em] text-[var(--pg-sub)]">
          YUNBI STUDIO AI · V2.0 · CANDIDATES 05–08
        </div>
        <h1 className="mt-4 font-serif-sc text-[52px] font-black leading-[1.18] tracking-[-0.01em]">
          四套自由创意，
          <br />
          同一份内容。
        </h1>
        <p className="mt-5 max-w-[660px] text-[16px] leading-[1.85] text-[var(--pg-sub)]">
          四套方案使用同一示例商品与同一组销售数据，只比较视觉语言：布局、色彩、字体、标志与动效。
          每套都从一个完整的隐喻出发，而不是在同一版式上换色。
        </p>
        <div className="mt-7 flex flex-wrap gap-2.5">
          {candidates.map((c) => (
            <a
              key={c.id}
              href={routeHref({ name: 'candidate', id: c.id, tab: 'workbench' })}
              className="pg-focus flex h-10 items-center gap-2.5 rounded-full border border-[var(--pg-line)] bg-[var(--pg-panel)] pl-2 pr-4 text-[13.5px] transition-colors hover:border-[var(--pg-ink)]"
            >
              <span
                aria-hidden="true"
                className="flex size-7 items-center justify-center rounded-full font-mono text-[11px] font-bold"
                style={{ background: c.page.bg, color: c.page.accent, boxShadow: `inset 0 0 0 1px ${c.page.line}` }}
              >
                {c.id}
              </span>
              {c.name}
              <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--pg-sub)]">{c.en}</span>
            </a>
          ))}
        </div>
      </div>
      <dl className="rounded-[20px] border border-[var(--pg-line)] bg-[var(--pg-panel)] p-6">
        <div className="mb-4 font-mono text-[11px] tracking-[0.2em] text-[var(--pg-sub)]">共同基准 · SHARED BRIEF</div>
        {basis.map(([k, v, note]) => (
          <div key={k} className="grid grid-cols-[76px_1fr] gap-4 border-t border-[var(--pg-line)] py-3.5 first-of-type:border-t-0 first-of-type:pt-0">
            <dt className="pt-0.5 text-[12.5px] text-[var(--pg-sub)]">{k}</dt>
            <dd>
              <div className="text-[14.5px] font-medium">{v}</div>
              <div className="mt-0.5 text-[12.5px] text-[var(--pg-sub)]">{note}</div>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

function Quadrant({ c, view }: { c: Candidate; view: BoardView }) {
  const v = views[c.id]
  const p = c.page
  const label = boardViews.find((b) => b.id === view)?.label
  return (
    <article className="flex flex-col rounded-[24px] p-6" style={{ ...themeVars(p), boxShadow: `inset 0 0 0 1px ${p.line}` }}>
      <header className="flex items-start justify-between gap-6">
        <div className="min-w-0">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-mono text-[12px] tracking-[0.18em] text-[var(--pg-sub)]">{c.id}</span>
            <h3 className="pg-display text-[30px] leading-none" style={{ fontWeight: displayWeight[c.id] }}>
              {c.name}
            </h3>
            <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-[var(--pg-sub)]">{c.en}</span>
          </div>
          <p className="mt-3 text-[14px] leading-relaxed text-[var(--pg-sub)]">{c.tagline}</p>
        </div>
        {v && (
          <div className="shrink-0 pt-0.5">
            <v.Logo size={34} onDark={p.dark} />
          </div>
        )}
      </header>

      <div className="pg-preview relative mt-5">
        <div inert>
          <CandidateBoard id={c.id} view={view} />
        </div>
        <a
          href={routeHref({ name: 'candidate', id: c.id, tab: view })}
          aria-label={`打开 ${c.id} ${c.name} · ${label}`}
          className="pg-focus pg-preview-link absolute inset-0 flex items-end justify-center rounded-[14px] pb-6"
        >
          <span className="pg-preview-cta rounded-full bg-[var(--pg-accent)] px-4 py-2 text-[13px] font-medium text-[var(--pg-on-accent)] shadow-[0_10px_30px_-10px_rgba(0,0,0,.5)]">
            进入方案 · {label}
          </span>
        </a>
      </div>

      <footer className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
        <ul aria-label="色板" className="flex">
          {c.palette.map((s) => (
            <li
              key={s.hex}
              title={`${s.name} ${s.hex}`}
              className="-ml-1.5 size-6 rounded-full first:ml-0"
              style={{ background: s.hex, boxShadow: `0 0 0 2px ${p.bg}` }}
            >
              <span className="sr-only">
                {s.name} {s.hex}
              </span>
            </li>
          ))}
        </ul>
        <ul aria-label="关键词" className="flex flex-wrap gap-1.5">
          {c.keywords.map((k) => (
            <li key={k} className="rounded-full border border-[var(--pg-line)] px-2.5 py-1 text-[12px] text-[var(--pg-sub)]">
              {k}
            </li>
          ))}
        </ul>
        <a
          href={routeHref({ name: 'candidate', id: c.id, tab: 'workbench' })}
          className="pg-focus ml-auto rounded-full text-[13px] font-medium text-[var(--pg-ink)] underline decoration-[var(--pg-accent)] decoration-2 underline-offset-[6px]"
        >
          查看完整方案
        </a>
      </footer>
    </article>
  )
}

function Compare() {
  return (
    <section aria-labelledby="compare-title" className="mt-20">
      <h2 id="compare-title" className="font-serif-sc text-[28px] font-bold">
        选型速览
      </h2>
      <p className="mt-1.5 text-[14px] text-[var(--pg-sub)]">四套方案的差异集中在布局结构、信息密度与情绪温度上，可按业务场景挑选。</p>
      <div className="mt-6 overflow-x-auto rounded-[20px] border border-[var(--pg-line)] bg-[var(--pg-panel)]">
        <table className="w-full min-w-[980px] border-collapse text-left text-[13.5px] leading-[1.7]">
          <thead>
            <tr className="text-[12px] text-[var(--pg-sub)]">
              <th scope="col" className="w-[220px] px-6 py-4 font-medium">方案</th>
              <th scope="col" className="px-6 py-4 font-medium">布局</th>
              <th scope="col" className="px-6 py-4 font-medium">最适合</th>
              <th scope="col" className="px-6 py-4 font-medium">取舍</th>
            </tr>
          </thead>
          <tbody>
            {candidates.map((c) => (
              <tr key={c.id} className="border-t border-[var(--pg-line)] align-top">
                <th scope="row" className="px-6 py-5 font-normal">
                  <div className="flex items-center gap-3">
                    <span
                      aria-hidden="true"
                      className="flex size-9 shrink-0 items-center justify-center rounded-[10px] font-mono text-[12px] font-bold"
                      style={{ background: c.page.bg, color: c.page.accent, boxShadow: `inset 0 0 0 1px ${c.page.line}` }}
                    >
                      {c.id}
                    </span>
                    <div>
                      <div className="text-[15px] font-semibold">{c.name}</div>
                      <div className="text-[12px] text-[var(--pg-sub)]">{c.keywords.slice(0, 2).join(' · ')}</div>
                    </div>
                  </div>
                </th>
                <td className="px-6 py-5">{c.layout}</td>
                <td className="px-6 py-5">{c.fit}</td>
                <td className="px-6 py-5 text-[var(--pg-sub)]">{c.tradeoff}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function Notes() {
  const notes = [
    ['范围', '本轮新增候选 05–08。原始 D 款「安静书桌」与 01–04 方案保持不变，不在本页展示。'],
    ['数据', '所有页面均为模拟数据；生成按钮只演示界面状态，不调用模型、网络或付费 API。'],
    ['动效', '默认跟随系统「减少动态效果」设置，可在右上角关闭；关闭后每个画面停在完整的静态终态。'],
  ]
  return (
    <section aria-label="说明" className="mt-16 grid gap-4 border-t border-[var(--pg-line)] pt-8 md:grid-cols-3">
      {notes.map(([k, v]) => (
        <p key={k} className="text-[13px] leading-[1.8] text-[var(--pg-sub)]">
          <span className="mr-2 font-medium text-[var(--pg-ink)]">{k}</span>
          {v}
        </p>
      ))}
    </section>
  )
}

import { candidateById, candidates } from '../candidates/registry'
import MotionToggle from './MotionToggle'
import { routeHref, type Route } from './router'

const link =
  'pg-focus flex h-9 items-center gap-2 rounded-full px-3.5 text-[13px] text-[var(--pg-sub)] transition-colors hover:text-[var(--pg-ink)] aria-[current=page]:bg-[var(--pg-ink)] aria-[current=page]:text-[var(--pg-bg)]'

export default function TopBar({ route }: { route: Route }) {
  const current = route.name === 'candidate' ? route.id : null
  const tab = route.name === 'candidate' ? route.tab : 'workbench'
  return (
    <header className="pg-glass sticky top-0 z-40 border-b border-[var(--pg-line)]">
      <div className="mx-auto flex h-14 max-w-[1600px] items-center gap-6 px-8">
        <a href="#/" className="pg-focus flex shrink-0 items-baseline gap-2.5 rounded-md">
          <span className="text-[15px] font-bold tracking-[0.02em]">云笔工坊AI</span>
          <span className="font-mono text-[11px] tracking-[0.14em] text-[var(--pg-sub)]">V2.0 · 视觉候选</span>
        </a>
        <nav aria-label="方案导航" className="flex min-w-0 items-center gap-1 overflow-x-auto">
          <a href="#/" aria-current={route.name === 'overview' ? 'page' : undefined} className={link}>
            总览
          </a>
          {candidates.map((c) => (
            <a
              key={c.id}
              href={routeHref({ name: 'candidate', id: c.id, tab })}
              aria-current={current === c.id ? 'page' : undefined}
              className={`${link} shrink-0`}
            >
              <span
                aria-hidden="true"
                className="size-2 rounded-full shadow-[0_0_0_1px_rgba(0,0,0,.12)]"
                style={{ background: c.page.accent }}
              />
              <span className="font-mono text-[11.5px]">{c.id}</span>
              {c.name}
            </a>
          ))}
          <span aria-hidden="true" className="mx-1 h-4 w-px shrink-0 bg-[var(--pg-line)]" />
          <a
            href={routeHref({ name: 'fusion' })}
            aria-current={route.name === 'fusion' ? 'page' : undefined}
            className={`${link} shrink-0`}
          >
            <span
              aria-hidden="true"
              className="size-2 rounded-full shadow-[0_0_0_1px_rgba(0,0,0,.12)]"
              style={{
                background: `linear-gradient(135deg, ${candidateById['05'].page.accent} 50%, ${candidateById['06'].page.accent} 50%)`,
              }}
            />
            <span className="font-mono text-[11.5px]">05F</span>
            融合版
          </a>
        </nav>
        <div className="ml-auto shrink-0">
          <MotionToggle />
        </div>
      </div>
    </header>
  )
}

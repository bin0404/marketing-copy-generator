import { Fragment, type ReactNode } from 'react'
import Icon from '../../shared/Icon'
import { brand, navItems, project, tone, user, type NavId } from '../../shared/content'
import { Sprout07 } from './Logo07'
import './c07.css'

const creditSegs = 10
const creditsOn = Math.round((user.credits.left / user.credits.total) * creditSegs)

/**
 * Console shell: icon rail, a status bar on top and a mono status line along the bottom.
 * A new `bloomKey` replays the sprout's leaves once (generation finished).
 */
export default function Shell07({
  active,
  crumbs,
  actions,
  status,
  bloomKey = 0,
  children,
}: {
  active: NavId
  crumbs: string[]
  actions?: ReactNode
  status?: ReactNode
  bloomKey?: number
  children: ReactNode
}) {
  return (
    <div className="c07 flex h-[900px] w-[1440px] overflow-hidden">
      <aside className="c07-rail flex w-[60px] shrink-0 flex-col items-center">
        <div className="flex h-[48px] w-full items-center justify-center border-b border-[var(--line)]">
          <Sprout07 key={bloomKey} size={30} tile bloom={bloomKey > 0} />
        </div>
        <nav className="mt-3 flex flex-col items-center gap-1.5">
          {navItems.map((n) => (
            <span key={n.id} className="c07-rail-item" data-on={n.id === active} title={n.label}>
              <Icon name={n.icon} size={18} />
              {n.short}
            </span>
          ))}
        </nav>
        <div className="mt-auto flex flex-col items-center gap-1.5 pb-3">
          <span className="c07-rail-item">
            <Icon name="help" size={18} />
            帮助
          </span>
          <span className="c07-rail-item">
            <Icon name="settings" size={18} />
            设置
          </span>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="c07-bar flex h-[48px] shrink-0 items-center gap-5 px-4">
          <div className="mono flex items-center gap-2 text-[12px] text-[var(--sub)]">
            {crumbs.map((c, i) => (
              <Fragment key={c}>
                {i > 0 && <span className="text-[var(--faint)]">/</span>}
                <span className={i === crumbs.length - 1 ? 'text-[var(--ink)]' : undefined}>{c}</span>
              </Fragment>
            ))}
          </div>
          <div className="flex items-center gap-4 text-[12px] text-[var(--sub)]">
            <span className="flex items-center gap-2">
              <span className="c07-led c07-breathe" />
              模型在线
            </span>
            <span className="flex items-center gap-2">
              <span className="c07-led" data-tone="moss" />
              品牌语气 {tone.version} 已同步
            </span>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {actions}
            <span className="mx-2 h-5 w-px bg-[var(--line-2)]" />
            <div className="flex items-center gap-2.5" title="本月剩余积分">
              <span className="text-[12px] text-[var(--sub)]">积分</span>
              <span className="mono text-[12px] text-[var(--ink)]">
                {user.credits.left.toLocaleString('en-US')}
                <span className="text-[var(--faint)]"> / {user.credits.total.toLocaleString('en-US')}</span>
              </span>
              <span className="c07-meter w-[60px]" style={{ gridTemplateColumns: `repeat(${creditSegs}, minmax(0, 1fr))` }}>
                {Array.from({ length: creditSegs }, (_, i) => (
                  <i key={i} data-on={i < creditsOn} />
                ))}
              </span>
            </div>
            <span className="c07-icon-btn relative ml-1">
              <Icon name="bell" size={17} />
              <span className="c07-led absolute right-[6px] top-[6px]" data-tone="amber" />
            </span>
            <span className="c07-avatar ml-1" title={`${user.name} · ${user.role}`}>
              {user.initial}
            </span>
          </div>
        </header>

        <main className="relative min-h-0 flex-1">{children}</main>

        <footer className="c07-status flex h-[26px] shrink-0 items-center gap-5 px-4">
          {status ?? (
            <>
              <span className="flex items-center gap-2 text-[var(--sub)]">
                <span className="c07-led" />
                SYS OK
              </span>
              <span>{brand.shop}</span>
              <span>
                {user.plan} · {user.planUntil}
              </span>
              <span className="ml-auto">
                草稿 {project.drafts} · 收藏 {project.favorites}
              </span>
              <span className="text-[var(--sub)]">{project.savedAt} 已保存</span>
            </>
          )}
        </footer>
      </div>
    </div>
  )
}

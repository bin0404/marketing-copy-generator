import { Fragment, type ReactNode } from 'react'
import Icon from '../../shared/Icon'
import { navItems, user, type NavId } from '../../shared/content'
import Logo08 from './Logo08'
import { C08 } from './theme08'
import './c08.css'

const creditShare = user.credits.left / user.credits.total

/** Remaining credits as a waxing moon ring. */
function CreditRing08() {
  const r = 7.5
  const c = 2 * Math.PI * r
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" className="-rotate-90">
      <circle cx="10" cy="10" r={r} fill="none" stroke={C08.line2} strokeWidth="2" />
      <circle cx="10" cy="10" r={r} fill="none" stroke={C08.gold} strokeWidth="2" strokeLinecap="round" strokeDasharray={`${c * creditShare} ${c}`} />
    </svg>
  )
}

/**
 * Night-sky shell: a top bar with the lockup and navigation, then a slim route bar for
 * breadcrumbs, live status and page actions. The canvas below keeps the full width.
 */
export default function Shell08({
  active,
  crumbs,
  actions,
  status,
  children,
}: {
  active: NavId
  crumbs: string[]
  actions?: ReactNode
  status?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="c08 c08-sky flex h-[900px] w-[1440px] flex-col overflow-hidden">
      <header className="c08-top flex h-[56px] shrink-0 items-center pl-6 pr-5">
        <Logo08 size={30} tile onDark />
        <nav className="ml-10 flex h-full items-center">
          {navItems.map((n) => (
            <span key={n.id} className="c08-nav" data-on={n.id === active}>
              <Icon name={n.icon} size={16} />
              {n.label}
            </span>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-4">
          <div className="flex items-center gap-2.5" title="本月剩余积分">
            <CreditRing08 />
            <span className="text-[12px] text-[var(--sub)]">积分</span>
            <span className="unb text-[12px]">
              {user.credits.left.toLocaleString('en-US')}
              <span className="text-[var(--faint)]"> / {user.credits.total.toLocaleString('en-US')}</span>
            </span>
          </div>
          <span className="h-5 w-px bg-[var(--line-2)]" />
          <span className="c08-icon-btn relative">
            <Icon name="bell" size={16} />
            <span className="c08-dot absolute right-[7px] top-[7px]" />
          </span>
          <span className="c08-avatar" title={`${user.name} · ${user.role}`}>
            {user.initial}
          </span>
        </div>
      </header>

      <div className="c08-sub flex h-[44px] shrink-0 items-center gap-5 px-6">
        <div className="flex items-center gap-2 text-[12.5px] text-[var(--sub)]">
          {crumbs.map((c, i) => (
            <Fragment key={c}>
              {i > 0 && <span className="text-[var(--faint)]">/</span>}
              <span className={i === crumbs.length - 1 ? 'text-[var(--ink)]' : undefined}>{c}</span>
            </Fragment>
          ))}
        </div>
        {status}
        <div className="ml-auto flex items-center gap-2">{actions}</div>
      </div>

      <main className="relative min-h-0 flex-1">{children}</main>
    </div>
  )
}

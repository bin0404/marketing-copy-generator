import { Fragment, type ReactNode } from 'react'
import Icon from '../../shared/Icon'
import { navItems, user, type NavId } from '../../shared/content'
import Logo06, { Ring06, Star4 } from './Logo06'
import './c06.css'

/** Desk shell: a paper top bar over a kraft desk. The active nav item is circled by hand. */
export default function Shell06({
  active,
  crumbs,
  actions,
  children,
}: {
  active: NavId
  crumbs: string[]
  actions?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="c06 c06-desk flex h-[900px] w-[1440px] flex-col overflow-hidden">
      <header className="c06-bar relative z-10 flex h-[60px] shrink-0 items-center px-7">
        <Logo06 size={30} />
        <nav className="ml-8 flex items-center gap-1">
          {navItems.map((n) => {
            const on = n.id === active
            return (
              <span key={n.id} className="c06-nav" data-on={on}>
                <Icon name={n.icon} size={16} />
                {n.label}
                {on && <Ring06 width={1.8} />}
              </span>
            )
          })}
        </nav>
        <div className="ml-5 flex items-center gap-2 text-[12.5px] text-[var(--mute)]">
          <span className="mr-2 h-5 w-px bg-[var(--line)]" />
          {crumbs.map((c, i) => (
            <Fragment key={c}>
              {i > 0 && <span className="text-[var(--faint)]">/</span>}
              <span className={i === crumbs.length - 1 ? 'text-[var(--char)]' : undefined}>{c}</span>
            </Fragment>
          ))}
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          {actions}
          <span className="mx-2 h-6 w-px bg-[var(--line)]" />
          <span className="c06-icon-btn">
            <Icon name="search" size={17} />
          </span>
          <span className="c06-icon-btn">
            <Icon name="bell" size={17} />
            <span className="absolute right-[7px] top-[6px] size-[8px] rounded-full border-2 border-[#f8f2e8] bg-[var(--coral)]" />
          </span>
          <span className="c06-plan ml-1">
            <Star4 size={10} />
            {user.plan}
          </span>
          <span className="c06-avatar ml-2" title={`${user.name} · ${user.role}`}>
            {user.initial}
          </span>
        </div>
      </header>
      <div className="relative min-h-0 flex-1">{children}</div>
    </div>
  )
}

import { Fragment, type ReactNode } from 'react'
import Icon from '../../shared/Icon'
import { navItems, user, type NavId } from '../../shared/content'
import Logo05 from './Logo05'
import './c05.css'

export default function Shell05({
  active,
  crumbs,
  status,
  actions,
  children,
}: {
  active: NavId
  crumbs: string[]
  status?: ReactNode
  actions?: ReactNode
  children: ReactNode
}) {
  return (
    <div className="c05 flex h-[900px] w-[1440px] overflow-hidden bg-[var(--foam)]">
      <nav className="flex w-[68px] shrink-0 flex-col items-center bg-[var(--abyss)] pb-5 pt-4">
        <Logo05 variant="mark" size={38} onDark />
        <div className="mt-7 flex w-full flex-col items-center gap-1.5">
          {navItems.map((n) => {
            const on = n.id === active
            return (
              <div
                key={n.id}
                className={`relative flex h-[54px] w-[54px] flex-col items-center justify-center gap-1 rounded-[10px] ${
                  on ? 'bg-[rgba(47,179,163,.18)] text-white' : 'text-[#86a9a5]'
                }`}
              >
                {on && <span className="absolute -left-[7px] top-[13px] h-7 w-[3px] rounded-r bg-[var(--crest)]" />}
                <Icon name={n.icon} size={19} />
                <span className="text-[10.5px] leading-none">{n.short}</span>
              </div>
            )
          })}
        </div>
        <div className="mt-auto flex flex-col items-center gap-5 text-[#86a9a5]">
          <Icon name="help" size={19} />
          <Icon name="settings" size={19} />
        </div>
      </nav>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-[56px] shrink-0 items-center gap-4 border-b border-[var(--line)] bg-[var(--paper)] pl-6 pr-5">
          <div className="flex items-center gap-2 text-[13px]">
            {crumbs.map((c, i) => (
              <Fragment key={c}>
                {i > 0 && <Icon name="chevronRight" size={13} className="text-[var(--faint)]" />}
                <span className={i === crumbs.length - 1 ? 'font-medium text-[var(--ink)]' : 'text-[var(--mute)]'}>
                  {c}
                </span>
              </Fragment>
            ))}
          </div>
          {status}
          <div className="ml-auto flex items-center gap-1.5">
            {actions}
            <div className="mx-2 h-6 w-px bg-[var(--line)]" />
            <span className="c05-icon-btn">
              <Icon name="search" size={17} />
            </span>
            <span className="c05-icon-btn">
              <Icon name="bell" size={17} />
              <span className="absolute right-[7px] top-[7px] size-[7px] rounded-full border-2 border-[var(--paper)] bg-[#e0795a]" />
            </span>
            <span className="c05-plan ml-1">
              <Icon name="crown" size={12} stroke={2} />
              {user.plan}
            </span>
            <span className="c05-avatar ml-2">{user.initial}</span>
          </div>
        </header>
        <div className="min-h-0 flex-1">{children}</div>
      </div>
    </div>
  )
}

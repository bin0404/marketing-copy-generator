import { Fragment, type ReactNode } from 'react'
import Icon from '../../shared/Icon'
import { navItems, type NavId } from '../../shared/content'
import { tierMeta05F } from './account05f'
import {useDemoAccount05F,demoName05F} from './demoAccount05f'
import Logo05F from './Logo05F'
// 05's tokens and component classes, read as-is (the reused 05 parts load this sheet anyway).
import '../c05/c05.css'
import './c05f.css'
// P05 classes plus the shared 动态背景 / 动物装饰 / 植物装饰 preference hooks used on every 05F page.
import './account05f.css'

// Rail entries with a built fusion page; the rest stay static, as in the confirmed design.
const railHref: Partial<Record<NavId, string>> = {
  create: '#/fusion',
  library: '#/fusion/library',
  analytics: '#/fusion/analytics',
  brand: '#/fusion/brand',
  account: '#/fusion/account',
}

/**
 * 05's shell with the header lifted to full width, so 06's complete lockup sits on light
 * paper. Its dark tile is centred over 05's abyss rail (both on x = 34).
 */
export default function Shell05F({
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
  // P05's simulated account; the default (付费会员 林知夏) renders exactly as before.
  const { tier, profile, demoTier } = useDemoAccount05F()
  return (
    <div className="c05 c05f flex h-[900px] w-[1440px] flex-col overflow-hidden bg-[var(--foam)]">
      <header className="flex h-[56px] shrink-0 items-center gap-4 border-b border-[var(--line)] bg-[var(--paper)] pl-[19px] pr-5">
        <Logo05F size={30} motion="hover" />
        <span className="ml-1 h-6 w-px bg-[var(--line)]" />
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
          {tier === 'guest' ? (
            <a href="#/fusion/account" className="p05-signin ml-1">
              演示账户
            </a>
          ) : (
            <span className={`c05-plan ml-1${tier === 'free' ? ' p05-plan-free' : ''}`}>
              {tier === 'member' && <Icon name="crown" size={12} stroke={2} />}
              {demoName05F(demoTier)} · 演示
            </span>
          )}
          <a href="#/fusion/account" aria-label="我的账户" className={`c05-avatar ml-2${tier === 'guest' ? ' p05-avatar-guest' : ''}`}>
            {tier === 'guest' ? <Icon name="user" size={16} /> : profile.nickname.slice(0, 1)}
          </a>
        </div>
      </header>
      <div className="flex min-h-0 flex-1">
        <nav aria-label="主导航" className="flex w-[68px] shrink-0 flex-col items-center bg-[var(--abyss)] pb-5 pt-3">
          <div className="flex w-full flex-col items-center gap-1.5">
            {navItems.map((n) => {
              const on = n.id === active
              const href = railHref[n.id]
              const cls = `relative flex h-[54px] w-[54px] flex-col items-center justify-center gap-1 rounded-[10px] ${
                on ? 'bg-[rgba(47,179,163,.18)] text-white' : 'text-[#86a9a5]'
              }`
              const body = (
                <>
                  {on && <span className="absolute -left-[7px] top-[13px] h-7 w-[3px] rounded-r bg-[var(--crest)]" />}
                  <Icon name={n.icon} size={19} />
                  <span className="text-[10.5px] leading-none">{n.short}</span>
                </>
              )
              return href ? (
                <a
                  key={n.id}
                  href={href}
                  aria-label={n.label}
                  aria-current={on ? 'page' : undefined}
                  className={`${cls} ${on ? '' : 'transition-colors hover:bg-[rgba(47,179,163,.1)] hover:text-white'}`}
                >
                  {body}
                </a>
              ) : (
                <div key={n.id} className={cls}>
                  {body}
                </div>
              )
            })}
          </div>
          <div className="mt-auto flex flex-col items-center gap-5 text-[#86a9a5]">
            <a href="#/fusion/account/help" aria-label="使用帮助" title="使用帮助" className="p05-rail-link">
              <Icon name="help" size={19} />
            </a>
            <a href="#/fusion/account/prefs" aria-label="系统偏好" title="系统偏好" className="p05-rail-link">
              <Icon name="settings" size={19} />
            </a>
          </div>
        </nav>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </div>
  )
}

import { useMemo, useSyncExternalStore } from 'react'
import { candidates, detailTabs, type CandidateId, type DetailTab } from '../candidates/registry'

/** P05 我的账户 sections, addressable as `#/fusion/account/<section>` so a refresh keeps the tab. */
export const accountSections = ['profile', 'plan', 'prefs', 'help'] as const
export type AccountSection = (typeof accountSections)[number]

export type Route =
  | { name: 'overview' }
  | { name: 'fusion' }
  | { name: 'analytics' }
  | { name: 'brand' }
  | { name: 'library' }
  | { name: 'account'; section: AccountSection }
  | { name: 'motion' }
  | { name: 'studio' }
  | { name: 'plans' }
  | { name: 'login' }
  | { name: 'candidate'; id: CandidateId; tab: DetailTab }

const ids = candidates.map((c) => c.id) as string[]
const tabs = detailTabs.map((t) => t.id) as string[]

/**
 * `#/` → overview, `#/c/06/analytics` → candidate 06 on its analytics tab, `#/fusion` → the 05 × 08 × 06 fusion,
 * `#/fusion/analytics` → the fusion's P02 营销分析, `#/fusion/brand` → its P03 品牌中心, `#/fusion/library` → its P04 作品库,
 * `#/fusion/account[/plan|prefs|help]` → its P05 我的账户, `#/fusion/motion` → the 05F 动效实验室 (isolated prototype).
 * `#/fusion/studio` → the P01 创作输入 prototype and `#/fusion/plans` → the P05 会员方案 wireframe (both isolated).
 */
export function parseHash(hash: string): Route {
  const [kind, id, tab] = hash.split('?')[0].replace(/^#\/?/, '').split('/')
  if (kind === 'c' && ids.includes(id)) {
    return { name: 'candidate', id: id as CandidateId, tab: tabs.includes(tab) ? (tab as DetailTab) : 'workbench' }
  }
  if (kind === 'fusion') {
    if (id === 'analytics') return { name: 'analytics' }
    if (id === 'brand') return { name: 'brand' }
    if (id === 'library') return { name: 'library' }
    if (id === 'motion') return { name: 'motion' }
    if (id === 'studio') return { name: 'studio' }
    if (id === 'login') return { name: 'login' }
    if (id === 'plans') return { name: 'plans' }
    if (id === 'account') {
      return { name: 'account', section: (accountSections as readonly string[]).includes(tab) ? (tab as AccountSection) : 'profile' }
    }
    return { name: 'fusion' }
  }
  return { name: 'overview' }
}

export function routeHref(route: Route) {
  if (route.name === 'candidate') return `#/c/${route.id}/${route.tab}`
  if (route.name === 'analytics') return '#/fusion/analytics'
  if (route.name === 'brand') return '#/fusion/brand'
  if (route.name === 'library') return '#/fusion/library'
  if (route.name === 'motion') return '#/fusion/motion'
  if (route.name === 'studio') return '#/fusion/studio'
  if (route.name === 'login') return '#/fusion/login'
  if (route.name === 'plans') return '#/fusion/plans'
  if (route.name === 'account') return route.section === 'profile' ? '#/fusion/account' : `#/fusion/account/${route.section}`
  return route.name === 'fusion' ? '#/fusion' : '#/'
}

function subscribe(onChange: () => void) {
  window.addEventListener('hashchange', onChange)
  return () => window.removeEventListener('hashchange', onChange)
}

/** Lightweight hash routing — overview, candidate pages and the fusion page. */
export function useRoute(): Route {
  const hash = useSyncExternalStore(
    subscribe,
    () => window.location.hash,
    () => '',
  )
  return useMemo(() => parseHash(hash), [hash])
}

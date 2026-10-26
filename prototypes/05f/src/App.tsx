import { useEffect } from 'react'
import { candidateById } from './candidates/registry'
import AccountPage05F from './candidates/c05f/AccountPage05F'
import AnalyticsPage05F from './candidates/c05f/AnalyticsPage05F'
import BrandPage05F from './candidates/c05f/BrandPage05F'
import FusionPage05F from './candidates/c05f/FusionPage05F'
import LibraryPage05F from './candidates/c05f/LibraryPage05F'
import MotionLab05F from './candidates/c05f/lab/MotionLab05F'
import PlansPage05F from './candidates/c05f/plans/PlansPage05F'
import { wirePage05F } from './candidates/c05f/plans/plans05f'
import StudioPage05F from './candidates/c05f/studio/StudioPage05F'
import { MotionProvider } from './shared/motion'
import CandidatePage from './app/CandidatePage'
import Overview from './app/Overview'
import { useRoute } from './app/router'
import { neutralPage } from './app/theme'
import './app/app.css'

export default function App() {
  const route = useRoute()
  const candidate = route.name === 'candidate' ? candidateById[route.id] : null
  // The fusion page is built on 05, so it borrows 05's page theme.
  const fusion =
    route.name === 'fusion' ||
    route.name === 'analytics' ||
    route.name === 'brand' ||
    route.name === 'library' ||
    route.name === 'account' ||
    route.name === 'login' ||
    route.name === 'motion' ||
    route.name === 'studio' ||
    route.name === 'plans'
      ? candidateById['05']
      : null
  const fusionSub = {
    analytics: ' · 营销分析',
    brand: ' · 品牌中心',
    library: ' · 作品库',
    account: ' · 我的账户',
    login: ' · 演示登录',
    motion: ' · 动效实验室',
    studio: ' · 创作输入原型',
    plans: ' · 会员方案线框',
  } as Record<string, string>
  const title = candidate
    ? `${candidate.id} ${candidate.name} · 云笔工坊AI V2.0`
    : fusion
      ? `${fusion.name} · 融合版${fusionSub[route.name] ?? ''} · 云笔工坊AI V2.0`
      : '云笔工坊AI V2.0 · 视觉候选方案 05–08'
  // The plans wireframe is deliberately grayscale, so it skips 05's page colour.
  const pageBg = route.name === 'plans' ? wirePage05F.bg : ((candidate ?? fusion)?.page.bg ?? neutralPage.bg)

  useEffect(() => {
    document.documentElement.lang = 'zh-CN'
  }, [])

  // A new page (not a tab switch) starts at the top.
  useEffect(() => {
    window.scrollTo(0, 0)
    document.title = title
    document.body.style.background = pageBg
  }, [title, pageBg])

  return (
    <MotionProvider>
      {route.name === 'candidate' ? (
        <CandidatePage id={route.id} tab={route.tab} />
      ) : route.name === 'fusion' ? (
        <FusionPage05F />
      ) : route.name === 'analytics' ? (
        <AnalyticsPage05F />
      ) : route.name === 'brand' ? (
        <BrandPage05F />
      ) : route.name === 'library' ? (
        <LibraryPage05F />
      ) : route.name === 'login' ? (
        <AccountPage05F section="profile" login />
      ) : route.name === 'account' ? (
        <AccountPage05F section={route.section} />
      ) : route.name === 'motion' ? (
        <MotionLab05F />
      ) : route.name === 'studio' ? (
        <StudioPage05F />
      ) : route.name === 'plans' ? (
        <PlansPage05F />
      ) : (
        <Overview />
      )}
    </MotionProvider>
  )
}

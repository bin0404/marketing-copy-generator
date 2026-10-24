import { serviceMode05F } from '../../shared/service05f'
import Artboard from '../../shared/Artboard'
import TopBar from '../../app/TopBar'
import { themeVars } from '../../app/theme'
import { candidateById } from '../registry'
import Analytics05F from './Analytics05F'
import Logo05F from './Logo05F'

/** #/fusion/analytics — P02 营销分析 on the confirmed 05F shell and page theme. */
export default function AnalyticsPage05F() {
  const base = candidateById['05']
  return (
    <div className="min-h-screen" style={themeVars(base.page)}>
      {/* P02 belongs to the fusion candidate, so the outer bar keeps 05F highlighted. */}
      <TopBar route={{ name: 'fusion' }} />
      <main className="mx-auto max-w-[1600px] px-8 pb-24">
        <header className="flex flex-wrap items-end justify-between gap-6 pt-10">
          <div>
            <p className="font-mono text-[11.5px] tracking-[0.14em] text-[var(--pg-sub)]">FUSION · 05F · P02</p>
            <h1 className="mt-2 text-[32px] font-bold leading-tight" style={{ fontFamily: 'var(--pg-display)' }}>
              {base.name} · 营销分析
            </h1>
            <p className="mt-2 max-w-[680px] text-[14px] leading-relaxed text-[var(--pg-sub)]">
              沿用融合版的字体、配色、标志与导航外壳，改为宽屏数据工作台：筛选、指标卡、四个分析视图与销售明细共用同一份筛选数据。
            </p>
          </div>
          <nav aria-label="融合版页面" className="flex gap-2">
            {[
              { href: '#/fusion', id: 'P01', label: '创作工作台', on: false },
              { href: '#/fusion/analytics', id: 'P02', label: '营销分析', on: true },
              { href: '#/fusion/brand', id: 'P03', label: '品牌中心', on: false },
              { href: '#/fusion/library', id: 'P04', label: '作品库', on: false },
              { href: '#/fusion/account', id: 'P05', label: '我的账户', on: false },
            ].map((l) => (
              <a
                key={l.id}
                href={l.href}
                aria-current={l.on ? 'page' : undefined}
                className="pg-focus flex items-center gap-2 rounded-full border border-[var(--pg-line)] bg-[var(--pg-panel)] py-1.5 pl-3 pr-3.5 text-[12.5px] transition-colors hover:border-[var(--pg-ink)] aria-[current=page]:border-[var(--pg-ink)] aria-[current=page]:bg-[var(--pg-ink)] aria-[current=page]:text-[var(--pg-bg)]"
              >
                <span className="font-mono text-[11px] opacity-70">{l.id}</span>
                <span className="font-medium">{l.label}</span>
              </a>
            ))}
          </nav>
        </header>
        <section aria-label="融合版 · 营销分析" className="mt-8">
          <Artboard
            tone="light"
            url="yunbi.studio/analytics"
            title="云笔工坊AI · 营销分析"
            favicon={<Logo05F variant="mark" size={16} motion="none" />}
          >
            <Analytics05F />
          </Artboard>
          <p className="mt-4 text-[13px] text-[var(--pg-sub)]">
            {serviceMode05F ? '登录后的销售记录和目录保存到服务端；营销方案经服务端鉴权与计量。Mock 仅验证链路，不代表真实模型效果。' : '页面中的销售数据均为模拟数据；录入、文件导入与 AI 营销建议都在浏览器本地模拟，不连接数据库、模型或付费 API。'}
          </p>
        </section>
      </main>
    </div>
  )
}

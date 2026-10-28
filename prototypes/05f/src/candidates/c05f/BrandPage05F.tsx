import { serviceMode05F } from '../../shared/service05f'
import Artboard from '../../shared/Artboard'
import TopBar from '../../app/TopBar'
import { themeVars } from '../../app/theme'
import { candidateById } from '../registry'
import Brand05F from './Brand05F.tsx'
import Logo05F from './Logo05F'

export const fusionPages05F = [
  { href: '#/fusion', id: 'P01', label: '创作工作台' },
  { href: '#/fusion/analytics', id: 'P02', label: '营销分析' },
  { href: '#/fusion/brand', id: 'P03', label: '品牌中心' },
  { href: '#/fusion/library', id: 'P04', label: '作品库' },
  { href: '#/fusion/account', id: 'P05', label: '我的账户' },
]

/** #/fusion/brand — P03 品牌中心 on the confirmed 05F shell and page theme. */
export default function BrandPage05F() {
  const base = candidateById['05']
  return (
    <div className="min-h-screen" style={themeVars(base.page)}>
      <TopBar route={{ name: 'fusion' }} />
      <main className="mx-auto max-w-[1600px] px-8 pb-24">
        <header className="flex flex-wrap items-end justify-between gap-6 pt-10">
          <div>
            <p className="font-mono text-[11.5px] tracking-[0.14em] text-[var(--pg-sub)]">FUSION · 05F · P03</p>
            <h1 className="mt-2 text-[32px] font-bold leading-tight" style={{ fontFamily: 'var(--pg-display)' }}>
              {base.name} · 品牌中心
            </h1>
            <p className="mt-2 max-w-[680px] text-[14px] leading-relaxed text-[var(--pg-sub)]">
              沿用融合版外壳：左侧品牌列表，中间档案、参考文案、风格规则与版本记录，右侧风格画像与「用于创作」入口。
            </p>
          </div>
          <nav aria-label="融合版页面" className="flex gap-2">
            {fusionPages05F.map((l) => {
              const on = l.id === 'P03'
              return (
                <a
                  key={l.id}
                  href={l.href}
                  aria-current={on ? 'page' : undefined}
                  className="pg-focus flex items-center gap-2 rounded-full border border-[var(--pg-line)] bg-[var(--pg-panel)] py-1.5 pl-3 pr-3.5 text-[12.5px] transition-colors hover:border-[var(--pg-ink)] aria-[current=page]:border-[var(--pg-ink)] aria-[current=page]:bg-[var(--pg-ink)] aria-[current=page]:text-[var(--pg-bg)]"
                >
                  <span className="font-mono text-[11px] opacity-70">{l.id}</span>
                  <span className="font-medium">{l.label}</span>
                </a>
              )
            })}
          </nav>
        </header>
        <section aria-label="融合版 · 品牌中心" className="mt-8">
          <Artboard tone="light" url="yunbi.studio/brand" title="云笔工坊AI · 品牌中心" favicon={<Logo05F variant="mark" size={16} motion="none" />}>
            <Brand05F />
          </Artboard>
          <p className="mt-4 text-[13px] text-[var(--pg-sub)]">
            {serviceMode05F ? '登录后的品牌档案和版本保存到服务端；访客仅临时保存。TXT / Markdown 在浏览器读取，Word / PDF 解析与品牌语气分析仍为本地规则模拟。' : '品牌档案、参考文案与风格版本均为模拟数据；TXT / Markdown 在浏览器本地读取，Word / PDF 解析与 AI 语气分析为本地规则模拟，不连接 DeepSeek、腾讯混元或数据库。'}
          </p>
        </section>
      </main>
    </div>
  )
}

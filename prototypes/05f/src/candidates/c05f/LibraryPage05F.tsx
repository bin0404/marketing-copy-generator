import { serviceMode05F } from '../../shared/service05f'
import Artboard from '../../shared/Artboard'
import TopBar from '../../app/TopBar'
import { themeVars } from '../../app/theme'
import { candidateById } from '../registry'
import { fusionPages05F } from './BrandPage05F'
import Library05F from './Library05F.tsx'
import Logo05F from './Logo05F'

/** #/fusion/library — P04 作品库 on the confirmed 05F shell and page theme. */
export default function LibraryPage05F() {
  const base = candidateById['05']
  return (
    <div className="min-h-screen" style={themeVars(base.page)}>
      <TopBar route={{ name: 'fusion' }} />
      <main className="mx-auto max-w-[1600px] px-8 pb-24">
        <header className="flex flex-wrap items-end justify-between gap-6 pt-10">
          <div>
            <p className="font-mono text-[11.5px] tracking-[0.14em] text-[var(--pg-sub)]">FUSION · 05F · P04</p>
            <h1 className="mt-2 text-[32px] font-bold leading-tight" style={{ fontFamily: 'var(--pg-display)' }}>
              {base.name} · 作品库
            </h1>
            <p className="mt-2 max-w-[680px] text-[14px] leading-relaxed text-[var(--pg-sub)]">
              沿用融合版外壳：历史作品、暂存内容与收藏分开管理；版本可查看、恢复到创作工作台继续编辑，标题、正文与图片可分别暂存后重新组合。
            </p>
          </div>
          <nav aria-label="融合版页面" className="flex gap-2">
            {fusionPages05F.map((l) => (
              <a
                key={l.id}
                href={l.href}
                aria-current={l.id === 'P04' ? 'page' : undefined}
                className="pg-focus flex items-center gap-2 rounded-full border border-[var(--pg-line)] bg-[var(--pg-panel)] py-1.5 pl-3 pr-3.5 text-[12.5px] transition-colors hover:border-[var(--pg-ink)] aria-[current=page]:border-[var(--pg-ink)] aria-[current=page]:bg-[var(--pg-ink)] aria-[current=page]:text-[var(--pg-bg)]"
              >
                <span className="font-mono text-[11px] opacity-70">{l.id}</span>
                <span className="font-medium">{l.label}</span>
              </a>
            ))}
          </nav>
        </header>
        <section aria-label="融合版 · 作品库" className="mt-8">
          <Artboard tone="light" url="yunbi.studio/library" title="云笔工坊AI · 作品库" favicon={<Logo05F variant="mark" size={16} motion="none" />}>
            <Library05F />
          </Artboard>
          <p className="mt-4 text-[13px] text-[var(--pg-sub)]">
            {serviceMode05F ? '登录后的作品、版本、收藏与暂存保存到服务端；访客草稿仅在当前标签页保存，登录不会自动合并。复制与原件下载在浏览器完成；ZIP 打包仍为原型演示。' : '作品、版本、收藏与暂存均为模拟数据，仅保存在本浏览器标签页（sessionStorage）：刷新后仍在，关闭标签页或「重置示例数据」即清除，不是永久保存。复制、TXT 与 PNG 导出在浏览器本地完成；ZIP 打包为原型演示，不连接数据库或任何模型接口。'}
          </p>
        </section>
      </main>
    </div>
  )
}

import { serviceMode05F } from '../../shared/service05f'
import Artboard from '../../shared/Artboard'
import TopBar from '../../app/TopBar'
import { themeVars } from '../../app/theme'
import { candidateById, type CandidateId } from '../registry'
import BrandBriefCard05F from './BrandBriefCard05F'
import BriefCard05F from './BriefCard05F'
import Logo05F from './Logo05F'
import Workbench05F from './Workbench05F'

const sources: { id: CandidateId; role: string }[] = [
  { id: '05', role: '主体：版式、字体、配色与左右两栏' },
  { id: '08', role: '母稿信纸与平台轨道' },
  { id: '06', role: '品牌标志与起笔按钮' },
]

/** #/fusion — the 05 × 08 × 06 candidate on 05's page theme, the workbench as the single focus. */
export default function FusionPage05F() {
  const base = candidateById['05']
  return (
    <div className="min-h-screen" style={themeVars(base.page)}>
      <TopBar route={{ name: 'fusion' }} />
      <main className="mx-auto max-w-[1600px] px-8 pb-24">
        <header className="flex flex-wrap items-end justify-between gap-6 pt-10">
          <div>
            <p className="font-mono text-[11.5px] tracking-[0.14em] text-[var(--pg-sub)]">FUSION · 05 × 08 × 06</p>
            <h1 className="mt-2 text-[32px] font-bold leading-tight" style={{ fontFamily: 'var(--pg-display)' }}>
              {base.name} · 融合版
            </h1>
            <p className="mt-2 max-w-[640px] text-[14px] leading-relaxed text-[var(--pg-sub)]">
              以 05 为主体，融入 08 的母稿信纸与平台轨道、06 的品牌标志与起笔按钮。
            </p>
          </div>
          <ul aria-label="融合来源" className="flex flex-wrap gap-2">
            {sources.map((s) => (
              <li
                key={s.id}
                className="flex items-center gap-2 rounded-full border border-[var(--pg-line)] bg-[var(--pg-panel)] py-1.5 pl-2.5 pr-3.5 text-[12.5px]"
              >
                <span aria-hidden="true" className="size-2 rounded-full" style={{ background: candidateById[s.id].page.accent }} />
                <span className="font-mono text-[11px] text-[var(--pg-sub)]">{s.id}</span>
                <span className="font-medium">{candidateById[s.id].name}</span>
                <span className="text-[var(--pg-sub)]">{s.role}</span>
              </li>
            ))}
          </ul>
        </header>
        <BriefCard05F />
        <BrandBriefCard05F />
        <section aria-label="融合版 · 创作工作台" className="mt-8">
          <Artboard
            tone="light"
            url="yunbi.studio/create"
            title="云笔工坊AI · 创作工作台"
            favicon={<Logo05F variant="mark" size={16} motion="none" />}
          >
            <Workbench05F />
          </Artboard>
          <p className="mt-4 text-[13px] text-[var(--pg-sub)]">
            {serviceMode05F ? '服务模式：生成由服务端鉴权与计量；未配置供应商时拒绝调用。Mock 结果明确标注。评分、改写工具与示例素材仍为原型展示。' : '点击「起笔·生成」可预览完整的生成流程；流程为本地模拟，不调用模型或付费 API。'}
          </p>
        </section>
      </main>
    </div>
  )
}

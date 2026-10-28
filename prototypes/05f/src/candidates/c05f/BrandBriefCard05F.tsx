import Icon from '../../shared/Icon'
import { useBrandStore05F, brandActions05F } from './brandStore05f'

/**
 * The brand + style version handed over by P03's 「用于创作」. Like the P02 card it sits on the
 * P01 page above the artboard, so the confirmed workbench (and its static 品牌语气 panel) is untouched.
 */
export default function BrandBriefCard05F() {
  const { brief } = useBrandStore05F()
  if (!brief) return null
  return (
    <section aria-label="创作使用的品牌风格" className="mt-4 flex items-start gap-4 rounded-[16px] border border-[var(--pg-line)] bg-[var(--pg-panel)] px-5 py-4">
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-[10px] text-[18px] font-semibold text-white"
        style={{ background: brief.color, fontFamily: 'var(--pg-display)' }}
      >
        {brief.name.slice(0, 1)}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[15px] font-semibold">创作使用的品牌风格</h2>
          <span className="rounded-[5px] border border-[#efd9a3] bg-[#fbf1d8] px-1.5 text-[11px] leading-[19px] text-[#7a5410]">本地模拟</span>
          <span className="text-[13px] font-medium">{brief.name}</span>
          <span className="rounded-[5px] bg-[rgba(47,179,163,.14)] px-1.5 font-mono text-[11.5px] font-semibold leading-[19px] text-[#0E6E6A]">{brief.version}</span>
          <span className="font-mono text-[11.5px] text-[var(--pg-sub)]">
            {brief.kind} · {brief.versionDate.replace(/-/g, '/')} 确认 · {brief.pieces > 0 ? `学习自 ${brief.pieces} 篇` : '人工编写规则'}
          </span>
        </div>
        <div className="mt-2 flex flex-wrap items-center gap-1.5 text-[12.5px]">
          {brief.traits.map((t) => (
            <span key={t.label} className="rounded-[5px] bg-[rgba(47,179,163,.14)] px-2 leading-[22px] text-[#0E6E6A]">
              {t.label} <b className="font-mono">{t.value}</b>
            </span>
          ))}
          <span className="mx-1 h-3.5 w-px bg-[var(--pg-line)]" aria-hidden="true" />
          {brief.words.map((w) => (
            <span key={w} className="rounded-[5px] border border-[var(--pg-line)] px-2 leading-[20px]">
              {w}
            </span>
          ))}
          <span className="ml-1 text-[var(--pg-sub)]">
            {brief.rules} 条表达规则 · {brief.bans} 条禁用表达
          </span>
        </div>
        <p className="mt-2 text-[12px] text-[var(--pg-sub)]">
          {brief.linkedAt} 选用 · 作为 DeepSeek 生成文案的品牌依据，与自然语言需求、商品资料及营销分析共同处理，不覆盖这些输入；之后在品牌中心发布的新版本不会自动替换这里的 {brief.version}。原型中仅作参考展示，不会自动改写下方工作台中的文案。
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <a
          href="#/fusion/brand"
          className="pg-focus flex h-8 items-center gap-1.5 rounded-full border border-[var(--pg-line)] px-3 text-[12.5px] transition-colors hover:border-[var(--pg-ink)]"
        >
          <Icon name="arrowLeft" size={14} />
          返回品牌中心
        </a>
        <button
          type="button"
          onClick={async () => (await brandActions05F.setBrief(null))}
          className="pg-focus flex h-8 items-center rounded-full px-3 text-[12.5px] text-[var(--pg-sub)] transition-colors hover:text-[var(--pg-ink)]"
        >
          移除
        </button>
      </div>
    </section>
  )
}

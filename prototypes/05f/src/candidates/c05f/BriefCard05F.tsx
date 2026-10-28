import Icon from '../../shared/Icon'
import { fmtInt } from '../../shared/content'
import { pct, yuan } from './sales05f'
import { salesActions05F, useSalesStore05F } from './salesStore05f'

/**
 * The marketing summary handed over by P02's 「用于创作」. It sits on the P01 page above the
 * artboard, so the confirmed workbench itself is untouched; renders nothing without a brief.
 */
export default function BriefCard05F() {
  const { brief } = useSalesStore05F()
  if (!brief) return null
  return (
    <section
      aria-label="来自营销分析的创作参考"
      className="mt-6 flex items-start gap-4 rounded-[16px] border border-[var(--pg-line)] bg-[var(--pg-panel)] px-5 py-4"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-[10px] bg-[#062B2F] text-[#5FD0BF]">
        <Icon name="lineChart" size={19} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-[15px] font-semibold">来自营销分析的创作参考</h2>
          <span className="rounded-[5px] border border-[#efd9a3] bg-[#fbf1d8] px-1.5 text-[11px] leading-[19px] text-[#7a5410]">模拟数据</span>
          <span className="font-mono text-[11.5px] text-[var(--pg-sub)]">{brief.scope}</span>
        </div>
        <p className="mt-1 text-[13px] text-[var(--pg-sub)]">
          销售额 <b className="font-mono text-[var(--pg-ink)]">{yuan(brief.totals.amount)}</b> · 销量{' '}
          <b className="font-mono text-[var(--pg-ink)]">{fmtInt(brief.totals.qty)}</b> 件 · 订单{' '}
          <b className="font-mono text-[var(--pg-ink)]">{fmtInt(brief.totals.orders)}</b> 单 · 「{brief.top.name}」贡献{' '}
          <b className="font-mono text-[var(--pg-ink)]">{pct(brief.top.share)}</b>
        </p>
        {brief.strategies.length > 0 && (
          <ul className="mt-2.5 grid grid-cols-2 gap-2">
            {brief.strategies.map((st) => (
              <li key={st.label} className="rounded-[10px] border border-[var(--pg-line)] px-3 py-2">
                <div className="flex items-center gap-2 text-[13px]">
                  <span className="rounded-[4px] bg-[rgba(47,179,163,.14)] px-1.5 text-[11px] font-medium leading-[18px] text-[#0E6E6A]">{st.label}</span>
                  <span className="truncate font-medium">{st.title}</span>
                </div>
                <p className="mt-1 truncate text-[12px] text-[var(--pg-sub)]">依据：{st.fact}</p>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-[12px] text-[var(--pg-sub)]">
          {brief.caveat} · 生成于 {brief.createdAt} · 仅作为 DeepSeek 生成文案的补充依据，与自然语言需求、商品资料及其他输入共同处理，不覆盖这些输入；原型中仅作参考展示，不会自动改写下方工作台中的文案。
        </p>
      </div>
      <div className="flex shrink-0 items-center gap-1.5">
        <a
          href="#/fusion/analytics"
          className="pg-focus flex h-8 items-center gap-1.5 rounded-full border border-[var(--pg-line)] px-3 text-[12.5px] transition-colors hover:border-[var(--pg-ink)]"
        >
          <Icon name="arrowLeft" size={14} />
          返回营销分析
        </a>
        <button
          type="button"
          onClick={async () => (await salesActions05F.setBrief(null))}
          className="pg-focus flex h-8 items-center rounded-full px-3 text-[12.5px] text-[var(--pg-sub)] transition-colors hover:text-[var(--pg-ink)]"
        >
          移除
        </button>
      </div>
    </section>
  )
}

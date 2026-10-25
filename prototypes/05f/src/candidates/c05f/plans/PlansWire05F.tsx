import { useState } from 'react'
import { notes05W, perMonth05W, rows05W, tiers05W, yearSaving05W, type Billing05W, type Tier05W, type TierId05W } from './plans05f'
import './plans05f.css'

/** Numbered annotation marker; the numbers match the 线框批注 list below the table. */
function Mark({ n }: { n: number }) {
  return (
    <span className="w-mark" aria-label={`批注 ${n}`}>
      {n}
    </span>
  )
}

/** Crossed box: the wireframe convention for an image / icon placeholder. */
function Placeholder({ size }: { size: number }) {
  return (
    <span className="w-ph" style={{ width: size, height: size }} aria-hidden="true">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <line x1="0" y1="0" x2={size} y2={size} />
        <line x1={size} y1="0" x2="0" y2={size} />
      </svg>
    </span>
  )
}

function Price({ tier, billing }: { tier: Tier05W; billing: Billing05W }) {
  const p = tier.price
  if (!p) {
    return (
      <div className="w-price">
        <div>
          <span className="w-amount">¥0</span>
        </div>
        <p className="w-price-sub">{tier.freeNote}</p>
      </div>
    )
  }
  return billing === 'month' ? (
    <div className="w-price">
      <div>
        <span className="w-amount">¥{p.month}</span>
        <span className="w-per"> / 月</span>
      </div>
      <p className="w-price-sub">或年付 ¥{p.year} / 年</p>
    </div>
  ) : (
    <div className="w-price">
      <div>
        <span className="w-amount">¥{p.year}</span>
        <span className="w-per"> / 年</span>
      </div>
      <p className="w-price-sub">
        折合 ¥{perMonth05W(p)} / 月 · 较月付省 ¥{yearSaving05W(p)}
      </p>
    </div>
  )
}

const nextStep: Record<TierId05W, string> = {
  guest: '直接进入创作',
  free: '注册流程',
  pro: '支付确认',
  biz: '支付确认',
}

/**
 * #/fusion/plans — 1440 × 900 low-fidelity board for the P05 four-tier membership. Grayscale only,
 * no transitions or animation; the billing switch and plan pick are the only interactions.
 */
export default function PlansWire05F() {
  const [billing, setBilling] = useState<Billing05W>('month')
  const [picked, setPicked] = useState<TierId05W | null>(null)
  const pickedTier = tiers05W.find((t) => t.id === picked) ?? null
  const pickedPrice = pickedTier?.price ? (billing === 'month' ? `按月付 ¥${pickedTier.price.month} / 月` : `按年付 ¥${pickedTier.price.year} / 年`) : '免费'

  return (
    <div className="c05f-wire">
      <div className="w-browser" aria-hidden="true">
        <span className="w-dots">
          <i />
          <i />
          <i />
        </span>
        <span className="w-url">yunbi.studio/account/plans</span>
        <span className="w-size">线框 · 1440 × 900</span>
      </div>
      <div className="w-app">
        <header className="w-top">
          <Placeholder size={30} />
          <span className="w-logo-text">LOGO</span>
          <span className="w-sep" aria-hidden="true" />
          <nav aria-label="面包屑" className="w-crumbs">
            <a href="#/fusion/account">我的账户</a>
            <span aria-hidden="true">›</span>
            <span aria-current="page">会员方案</span>
          </nav>
          <span className="w-top-right" aria-hidden="true">
            <span className="w-bar" style={{ width: 120 }} />
            <span className="w-avatar" />
          </span>
        </header>
        <div className="w-body">
          <nav className="w-rail" aria-label="主导航（线框）">
            {['创作', '作品', '分析', '品牌'].map((l) => (
              <span key={l} className="w-rail-item">
                <i aria-hidden="true" />
                {l}
              </span>
            ))}
            <a href="#/fusion/account" className="w-rail-item" aria-current="page">
              <i aria-hidden="true" />
              账户
            </a>
          </nav>
          <main className="w-main">
            <div className="w-title-row">
              <div>
                <a href="#/fusion/account/plan" className="w-back">
                  ‹ 返回我的账户
                </a>
                <h1 className="w-h1">会员方案</h1>
                <p className="w-sub">四档方案 · 额度按 文案「篇」 / 配图「张」 / 营销方案「份」计</p>
              </div>
              <div className="w-billing-wrap">
                <div className="w-billing" role="group" aria-label="计费周期">
                  <button type="button" aria-pressed={billing === 'month'} onClick={() => setBilling('month')}>
                    按月付
                  </button>
                  <button type="button" aria-pressed={billing === 'year'} onClick={() => setBilling('year')}>
                    按年付
                  </button>
                </div>
                <Mark n={1} />
              </div>
            </div>

            <table className="w-table">
              <caption className="sr-only">四档会员方案对比</caption>
              <colgroup>
                <col style={{ width: 168 }} />
                {tiers05W.map((t) => (
                  <col key={t.id} />
                ))}
              </colgroup>
              <thead>
                <tr>
                  <th scope="col" className="w-label-head">
                    <span className="w-slot w-slot-name">方案</span>
                    <span className="w-slot w-slot-price">
                      价格 <Mark n={2} />
                    </span>
                    <span className="w-slot w-slot-cta">
                      开通 <Mark n={5} />
                    </span>
                  </th>
                  {tiers05W.map((t) => (
                    <th key={t.id} scope="col" className="w-tier" data-picked={picked === t.id || undefined}>
                      <span className="w-slot w-slot-name">
                        <Placeholder size={28} />
                        <span className="min-w-0">
                          <span className="w-tier-name">{t.name}</span>
                          <span className="w-tier-who">{t.who}</span>
                        </span>
                      </span>
                      <span className="w-slot w-slot-price">
                        <Price tier={t} billing={billing} />
                      </span>
                      <span className="w-slot w-slot-cta">
                        <button
                          type="button"
                          className={t.price ? 'w-btn w-btn-solid' : 'w-btn'}
                          aria-pressed={picked === t.id}
                          onClick={() => setPicked(t.id)}
                        >
                          {t.cta}
                        </button>
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows05W.map((r) => (
                  <tr key={r.id}>
                    <th scope="row" className="w-row-label">
                      {r.label}
                      {r.note && <Mark n={r.note} />}
                    </th>
                    {tiers05W.map((t) => {
                      const c = r.cells[t.id]
                      return (
                        <td key={t.id} className="w-cell" data-kind={c.kind} data-picked={picked === t.id || undefined}>
                          {c.text}
                        </td>
                      )
                    })}
                  </tr>
                ))}
              </tbody>
            </table>

            <p className="w-picked" aria-live="polite">
              {pickedTier ? (
                <>
                  已选：<b>{pickedTier.name}</b> · {pickedPrice} → 下一步：{nextStep[pickedTier.id]}（不在本线框范围）
                  <button type="button" className="w-link" onClick={() => setPicked(null)}>
                    取消选择
                  </button>
                </>
              ) : (
                '点击任一方案按钮，查看选择后的状态与下一步去向'
              )}
            </p>

            <section className="w-notes" aria-labelledby="w-notes-h">
              <div className="w-notes-head">
                <h2 id="w-notes-h">线框批注</h2>
                <span>实心按钮 = 付费主操作 · 描边按钮 = 免费操作 · 斜纹 = 待定 · 叉框 = 图标 / 图片占位</span>
              </div>
              <ol className="w-notes-list">
                {notes05W.map((n) => (
                  <li key={n.n}>
                    <Mark n={n.n} />
                    <div>
                      <b>{n.title}</b>
                      <p>{n.text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          </main>
        </div>
      </div>
    </div>
  )
}

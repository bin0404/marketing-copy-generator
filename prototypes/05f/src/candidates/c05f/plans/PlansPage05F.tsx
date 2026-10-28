import TopBar from '../../../app/TopBar'
import { themeVars } from '../../../app/theme'
import Artboard from '../../../shared/Artboard'
import PrototypeNav05F from '../studio/PrototypeNav05F'
import PlansWire05F from './PlansWire05F'
import { wirePage05F } from './plans05f'

/** #/fusion/plans — isolated grayscale wireframe for P05 会员方案; #/fusion/account keeps its confirmed design and data. */
export default function PlansPage05F() {
  return (
    <div className="min-h-screen" style={themeVars(wirePage05F)}>
      <TopBar route={{ name: 'plans' }} />
      <main className="mx-auto max-w-[1600px] px-8 pb-24">
        <header className="flex flex-wrap items-end justify-between gap-6 pt-10">
          <div>
            <p className="font-mono text-[11.5px] tracking-[0.14em] text-[var(--pg-sub)]">FUSION · 05F · P05 · WIREFRAME</p>
            <h1 className="mt-2 text-[32px] font-bold leading-tight">会员方案 · 低保真线框</h1>
            <p className="mt-2 max-w-[720px] text-[14px] leading-relaxed text-[var(--pg-sub)]">
              灰度线框，只确认四档方案的结构、价格与额度：访客、注册免费、个人专业版、商家进阶版。不含配色、动效与视觉细节；独立路由，现有「我的账户」页面与数据保持不变。
            </p>
          </div>
          <PrototypeNav05F current="#/fusion/plans" />
        </header>
        <section aria-label="会员方案线框" className="mt-8">
          <Artboard frame={false}>
            <PlansWire05F />
          </Artboard>
          <p className="mt-4 text-[13px] text-[var(--pg-sub)]">
            四档价格与额度保持已批准规则。选择方案仅记录本地演示选择，需在本页点击「确认模拟开通（无需付款）」；未实际付款。月付与年付只改变价格展示，服务端真实权益不随演示变化。
          </p>
        </section>
      </main>
    </div>
  )
}

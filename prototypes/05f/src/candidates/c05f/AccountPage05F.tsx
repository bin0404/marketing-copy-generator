import { serviceMode05F } from '../../shared/service05f'
import Artboard from '../../shared/Artboard'
import TopBar from '../../app/TopBar'
import type { AccountSection } from '../../app/router'
import { themeVars } from '../../app/theme'
import { candidateById } from '../registry'
import Account05F from './Account05F.tsx'
import { fusionPages05F } from './BrandPage05F'
import Logo05F from './Logo05F'

/** #/fusion/account[/plan|prefs|help] — P05 我的账户 on the confirmed 05F shell and page theme. */
export default function AccountPage05F({ section,login=false }: { section: AccountSection;login?:boolean }) {
  const base = candidateById['05']
  return (
    <div className="min-h-screen" style={themeVars(base.page)}>
      <TopBar route={{ name: 'fusion' }} />
      <main className="mx-auto max-w-[1600px] px-8 pb-24">
        <header className="flex flex-wrap items-end justify-between gap-6 pt-10">
          <div>
            <p className="font-mono text-[11.5px] tracking-[0.14em] text-[var(--pg-sub)]">FUSION · 05F · P05</p>
            <h1 className="mt-2 text-[32px] font-bold leading-tight" style={{ fontFamily: 'var(--pg-display)' }}>
              {base.name} · {login?'演示登录':'我的账户'}
            </h1>
            <p className="mt-2 max-w-[680px] text-[14px] leading-relaxed text-[var(--pg-sub)]">
              沿用融合版外壳：登录、登出、付费仅切换本地演示身份，未实际付款。保留四档会员权益展示、P01–P05 提示音与动态效果偏好和使用帮助。
            </p>
          </div>
          <nav aria-label="融合版页面" className="flex gap-2">
            {fusionPages05F.map((l) => (
              <a
                key={l.id}
                href={l.href}
                aria-current={l.id === 'P05' ? 'page' : undefined}
                className="pg-focus flex items-center gap-2 rounded-full border border-[var(--pg-line)] bg-[var(--pg-panel)] py-1.5 pl-3 pr-3.5 text-[12.5px] transition-colors hover:border-[var(--pg-ink)] aria-[current=page]:border-[var(--pg-ink)] aria-[current=page]:bg-[var(--pg-ink)] aria-[current=page]:text-[var(--pg-bg)]"
              >
                <span className="font-mono text-[11px] opacity-70">{l.id}</span>
                <span className="font-medium">{l.label}</span>
              </a>
            ))}
          </nav>
        </header>
        <section aria-label="融合版 · 我的账户" className="mt-8">
          <Artboard tone="light" url="yunbi.studio/account" title="云笔工坊AI · 我的账户" favicon={<Logo05F variant="mark" size={16} motion="none" />}>
            <Account05F section={section} login={login} />
          </Artboard>
          <p className="mt-4 text-[13px] text-[var(--pg-sub)]">
            演示身份仅在本浏览器 localStorage 保存，切页与刷新保留；不创建真实账户、不改变服务端会话或额度、不跨设备同步。正式注册、认证与支付延期，历史资料和接口保留。四档价格与权益不变，月付/年付仅用于展示。
          </p>
        </section>
      </main>
    </div>
  )
}

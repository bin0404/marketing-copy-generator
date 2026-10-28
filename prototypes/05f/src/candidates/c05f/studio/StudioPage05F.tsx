import { serviceMode05F } from '../../../shared/service05f'
import TopBar from '../../../app/TopBar'
import { themeVars } from '../../../app/theme'
import Artboard from '../../../shared/Artboard'
import { useMotion } from '../../../shared/motion'
import { candidateById } from '../../registry'
import Logo05F from '../Logo05F'
import PrototypeNav05F from './PrototypeNav05F'
import Studio05F from './Studio05F.tsx'

/** #/fusion/studio — isolated review route for the new P01 creation input; #/fusion stays as confirmed. */
export default function StudioPage05F() {
  const base = candidateById['05']
  const motion = useMotion()
  const state = motion.enabled ? '动效已开启' : motion.userChoice ? '动效已关闭' : '动效已关闭 · 跟随系统「减少动态效果」'
  return (
    <div className="min-h-screen" style={themeVars(base.page)}>
      <TopBar route={{ name: 'studio' }} />
      <main className="mx-auto max-w-[1600px] px-8 pb-24">
        <header className="flex flex-wrap items-end justify-between gap-6 pt-10">
          <div>
            <p className="font-mono text-[11.5px] tracking-[0.14em] text-[var(--pg-sub)]">FUSION · 05F · P01 · {serviceMode05F?'SERVICE':'PROTOTYPE'}</p>
            <h1 className="mt-2 text-[32px] font-bold leading-tight" style={{ fontFamily: 'var(--pg-display)' }}>
              {base.name} · {serviceMode05F?'创作工作台':'创作输入原型'}
            </h1>
            <p className="mt-2 max-w-[720px] text-[14px] leading-relaxed text-[var(--pg-sub)]">
              高保真交互预览：把创作输入写成一份「母稿」。商品素材在左，整份需求在中间读成一句可点选修改的话，品牌、营销数据、平台与版本在右侧汇成本次起笔。独立路由，现有 P01 保持不变。
            </p>
          </div>
          <PrototypeNav05F current="#/fusion/studio" />
        </header>
        <section aria-label="创作输入原型" className="mt-8">
          <Artboard tone="light" url="yunbi.studio/create/new" title="云笔工坊AI · 新建创作" favicon={<Logo05F variant="mark" size={16} motion="none" />}>
            <Studio05F />
          </Artboard>
          <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-[var(--pg-sub)]">
            <span>
              {state}。动效只使用位移与透明度，不遮挡输入、不延迟状态更新；关闭后所有元素直接停在终帧。
            </span>
            <button
              type="button"
              onClick={motion.toggle}
              className="pg-focus rounded-full border border-[var(--pg-line)] bg-[var(--pg-panel)] px-3 py-1 text-[12.5px] text-[var(--pg-ink)] transition-colors hover:border-[var(--pg-ink)]"
            >
              {motion.enabled ? '关闭动效' : '开启动效'}
            </button>
            {motion.userChoice && (
              <button type="button" onClick={motion.followSystem} className="pg-focus text-[12.5px] underline underline-offset-4 hover:text-[var(--pg-ink)]">
                跟随系统设置
              </button>
            )}
          </div>
          <p className="mt-2 text-[13px] text-[var(--pg-sub)]">
            {serviceMode05F?'「起笔·生成」或 ⌘/Ctrl + Enter 提交服务端任务；实际交付后才显示成功。此阶段使用免费 Mock 服务验证，品牌和营销摘要仅使用当前账户明确关联的数据。':'「起笔·生成」或 ⌘/Ctrl + Enter 预览生成流程；必填项缺失时会提示对应输入。生成为本地模拟，不调用模型或付费 API，品牌与营销数据读取 P02 / P03 的原型数据。'}
          </p>
        </section>
      </main>
    </div>
  )
}

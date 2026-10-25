import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import Icon from '../../../shared/Icon'
import ProductArt from '../../../shared/ProductArt'
import { product } from '../../../shared/content'
import { useGenerationDemo } from '../../../shared/motion'
import { art05 } from '../../c05/theme05'
import { currentOf, nowHM, topTraits } from '../brand05f'
import { useBrandStore05F } from '../brandStore05f'
import { plan05F } from '../channels05f'
import Shell05F from '../Shell05F'
import { BatchMatrix, BrandLink, DataLink, Launch, type LastRun05S } from './StudioLinks05F'
import { ChipField, Field, FactList, ImageFrames, LetterNote, Palette, SectionHead, Sentence, cssVars } from './StudioParts05F'
import { LIMITS05S, checks05S, initialBrief05S, themeSuggestions05S, type Brief05S, type Check05S, type Token05S } from './studio05f'
import './studio05f.css'

/**
 * #/fusion/studio — the P01 creation input re-imagined as a 母稿 (manuscript) on the confirmed 05F
 * shell: material on the left, the brief read back as one editable sentence in the middle, and
 * associations + 起笔 on the right. Local state only; generation reuses the shared mock timeline.
 */
export default function Studio05F() {
  const brandStore = useBrandStore05F()
  const defaults = () => {
    const linked = brandStore.brief
    const bd = (linked && brandStore.brands.find((x) => x.id === linked.brandId)) || brandStore.brands[0] || null
    const versionId = bd ? ((linked && bd.versions.find((v) => v.label === linked.version)?.id) ?? bd.currentId) : null
    return initialBrief05S({ brandId: bd?.id ?? null, versionId })
  }
  const [b, setB] = useState<Brief05S>(defaults)
  const patch = (p: Partial<Brief05S>) => setB((x) => ({ ...x, ...p }))
  const [editing, setEditing] = useState<Token05S>('audience')
  const [nudge, setNudge] = useState(0)
  const [last, setLast] = useState<LastRun05S | null>(null)
  const pending = useRef<Omit<LastRun05S, 'at'> | null>(null)
  const frameRef = useRef<HTMLButtonElement>(null)
  const gen = useGenerationDemo({ generating: 2600, reveal: 900, done: 1500 })

  const plan = plan05F(b.versions, b.platforms.length)
  const checks = checks05S(b)
  const ready = checks.every((c) => c.ok)
  const sig = JSON.stringify(b)
  const miss = (id: Check05S['id']) => nudge > 0 && !checks.find((c) => c.id === id)?.ok

  const bd = brandStore.brands.find((x) => x.id === b.brandId) ?? null
  const version = bd ? (bd.versions.find((v) => v.id === b.versionId) ?? currentOf(bd)) : null
  const brandTraits = version ? topTraits(version.style).map((t) => t.label) : []

  const run = () => {
    if (gen.busy) return
    if (!ready) {
      setNudge((n) => n + 1)
      return
    }
    pending.current = { total: plan.total, images: b.images, sig }
    gen.run()
  }
  // runId advances when the mock run lands; record what was generated at that moment.
  useEffect(() => {
    if (gen.runId && pending.current) setLast({ ...pending.current, at: nowHM() })
  }, [gen.runId])

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      run()
    }
  }
  const reset = () => {
    setB(defaults())
    setNudge(0)
    setEditing('audience')
  }
  const stale = !!last && last.sig !== sig
  const togglePlatform = (id: string) =>
    setB((x) => ({ ...x, platforms: x.platforms.includes(id) ? x.platforms.filter((p) => p !== id) : [...x.platforms, id] }))

  return (
    <Shell05F
      active="create"
      crumbs={['创作工作台', '新建创作']}
      status={
        <span className="ml-2 inline-flex h-[22px] items-center gap-1.5 rounded-full border border-[var(--line)] px-2.5 text-[11.5px] text-[var(--mute)]">
          <span className="size-1.5 rounded-full bg-[var(--crest)]" aria-hidden="true" />
          原型 · 本地模拟
        </span>
      }
      actions={
        <>
          <button type="button" className="c05-ghost" onClick={reset}>
            <Icon name="undo" size={15} />
            恢复示例
          </button>
          <a href="#/fusion" className="c05-outline">
            现有工作台
          </a>
        </>
      }
    >
      <div className="c05f-studio" data-phase={gen.phase} onKeyDown={onKey}>
        <section className="st-col st-rise" style={cssVars({ '--d': 0 })} aria-label="商品与主题">
          <SectionHead no="01" title="商品与主题" note="写什么" />
          <div className="st-card st-product">
            <div className="st-product-art">
              <ProductArt scene="box" p={art05} label={`商品图：${product.name}`} />
            </div>
            <Field label="商品名称" htmlFor="st-name" missing={miss('name')} nudge={nudge} className="min-w-0 flex-1">
              <input
                id="st-name"
                className="st-input st-input-title"
                value={b.name}
                maxLength={30}
                placeholder="例如：桂花乌龙冷泡茶礼盒"
                onChange={(e) => patch({ name: e.target.value })}
              />
            </Field>
          </div>
          <Field label="主题" htmlFor="st-theme" hint="本次创作的主线" missing={miss('theme')} nudge={nudge}>
            <input id="st-theme" className="st-input" value={b.theme} maxLength={30} placeholder="例如：双11预售 · 秋日冷泡" onChange={(e) => patch({ theme: e.target.value })} />
          </Field>
          <div className="st-suggest" role="group" aria-label="主题建议">
            {themeSuggestions05S.map((t) => (
              <button key={t} type="button" className="st-mini" aria-pressed={b.theme === t} onClick={() => patch({ theme: t })}>
                {t}
              </button>
            ))}
          </div>
          <Field label="关键词" htmlFor="st-kw" hint={`${b.keywords.length}/${LIMITS05S.keywords} · 回车添加`}>
            <ChipField id="st-kw" values={b.keywords} max={LIMITS05S.keywords} placeholder="添加关键词" onChange={(keywords) => patch({ keywords })} />
          </Field>
          <Field label="标签" htmlFor="st-tag" hint={`${b.tags.length}/${LIMITS05S.tags} · 自动补 #`}>
            <ChipField id="st-tag" values={b.tags} max={LIMITS05S.tags} prefix="#" placeholder="添加标签" onChange={(tags) => patch({ tags })} />
          </Field>
          <SectionHead no="02" title="商品事实" note="只引用这里的信息，不编造价格与功效" />
          <FactList facts={b.facts} missing={miss('facts')} nudge={nudge} onChange={(facts) => patch({ facts })} />
        </section>

        <section className="st-letter st-rise" style={cssVars({ '--d': 1 })} aria-label="母稿 · 创作说明">
          <i className="st-sweep" aria-hidden="true" />
          <header className="st-letter-head">
            <span className="st-nib" aria-hidden="true">
              <Icon name="pen" size={15} />
            </span>
            <h2 className="st-letter-title">母稿 · 创作说明</h2>
            {last && !gen.busy && (
              <span key={gen.runId} className="st-stamp" data-stale={stale || undefined}>
                {stale ? `已修改 · 上次 ${last.at}` : `已起笔 · ${last.at}`}
              </span>
            )}
            <span className="st-letter-meta">点选下划线处即可修改</span>
          </header>
          <Sentence b={b} active={editing} onPick={setEditing} onImages={() => frameRef.current?.focus()} />
          <Palette field={editing} b={b} patch={patch} brandTraits={brandTraits} />
          <LetterNote value={b.extra} onChange={(extra) => patch({ extra })} />
          <ImageFrames value={b.images} onChange={(images) => patch({ images })} frameRef={frameRef} />
        </section>

        <section className="st-col st-rise" style={cssVars({ '--d': 2 })} aria-label="关联与起笔">
          <SectionHead no="03" title="关联与起笔" note="用什么写 · 写多少" />
          <BrandLink brandId={b.brandId} versionId={b.versionId} onChange={(brandId, versionId) => patch({ brandId, versionId })} />
          <DataLink on={b.useData} onToggle={() => patch({ useData: !b.useData })} />
          <BatchMatrix
            platforms={b.platforms}
            versions={b.versions}
            images={b.images}
            plan={plan}
            missing={miss('platforms')}
            nudge={nudge}
            onTogglePlatform={togglePlatform}
            onVersions={(versions) => patch({ versions })}
          />
          <Launch checks={checks} gen={gen} plan={plan} last={last} dirty={stale} onRun={run} />
        </section>
      </div>
    </Shell05F>
  )
}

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
import {demoIdentity05F} from '../demoAccount05f'
import {demoCatalog05F} from '../../../shared/demoIdentity05f'
import {runDemo05F,useDemoRevision05F,demoRevision05F,demoExecutor05F} from '../demoExecutionUI05f'
import type {Job05F} from '../generationService05f'
import { serviceMode05F } from '../../../shared/service05f'
import { creationDraft05F } from '../generationService05f'
import { useSalesStore05F } from '../salesStore05f'
import { useStudioAccount05F, useStudioDraft05F, useStudioEstimate05F, useStudioGeneration05F } from './studioService05f'
import { ImageSettings05F, StudioResults05F, beijing05F } from './StudioServicePanels05F'
import { channels05F } from '../channels05f'
import './studio05f.css'
import './studioService05f.css'

/**
 * #/fusion/studio — the P01 creation input re-imagined as a 母稿 (manuscript) on the confirmed 05F
 * shell: material on the left, the brief read back as one editable sentence in the middle, and
 * associations + 起笔 on the right. Local state only; generation reuses the shared mock timeline.
 */
export default function Studio05F() {
  const demoRevision=useDemoRevision05F(),mockLock=useRef(false)
  const [mockResult,setMockResult]=useState<{copy?:Job05F;image?:Job05F}>({})
  useEffect(()=>{setMockResult({})},[demoRevision])
  const brandStore = useBrandStore05F()
  const defaults = () => {
    const linked = brandStore.brief
    const bd = (linked && brandStore.brands.find((x) => x.id === linked.brandId)) || brandStore.brands[0] || null
    const versionId = bd ? ((linked && bd.versions.find((v) => v.label === linked.version)?.id) ?? bd.currentId) : null
    return initialBrief05S({ brandId: bd?.id ?? null, versionId })
  }
  const [local, setB] = useState<Brief05S>(defaults)
  const service = useStudioDraft05F(), account=useStudioAccount05F(), task=useStudioGeneration05F()
  const sales=useSalesStore05F(), root=useRef<HTMLDivElement>(null)
  const b=serviceMode05F?service.b:local
  const patch = (p: Partial<Brief05S>) => serviceMode05F?service.patch(p):setB(x=>({...x,...p}))
  const estimate=useStudioEstimate05F(b.platforms,b.versions,b.images,task.state.runId)
  const [validation,setValidation]=useState('')
  useEffect(()=>{setValidation('')},[account?.user.id])
  const [editing, setEditing] = useState<Token05S>('audience')
  const [nudge, setNudge] = useState(0)
  const [last, setLast] = useState<LastRun05S | null>(null)
  const pending = useRef<Omit<LastRun05S, 'at'> | null>(null)
  useEffect(()=>{pending.current=null;setLast(null)},[demoRevision])
  const frameRef = useRef<HTMLButtonElement>(null)
  const demo = useGenerationDemo({ generating: 2600, reveal: 900, done: 1500 })

  const gen=serviceMode05F?task.gen:demo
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
    if(serviceMode05F){
      setValidation('')
      if(task.state.status==='unknown'){void task.run({platforms:[],versions:1});return}
      const invalid=Array.from(root.current?.querySelectorAll<HTMLInputElement>('input,textarea,select')??[]).find(x=>!x.checkValidity())
      if(invalid){invalid.reportValidity();invalid.focus();setValidation(invalid.validationMessage);return}
      if(service.snapshot.issues.length){setValidation(service.snapshot.issues.map(x=>`${x.field}：${x.message}`).join('；'));return}
      if(!ready||!('value' in estimate)||!estimate.value?.allowed){setNudge(n=>n+1);setValidation('请补齐必填项，并等待当前账户额度预估通过');return}
      if(b.useData&&!sales.brief){setValidation('请先在 P02 确认本账户营销摘要；不会提交示例数据');return}
      void task.run({platforms:b.platforms.map(id=>channels05F.find(c=>c.id===id)?.name??id),versions:b.versions,brand:creationDraft05F.value.brand,marketing:b.useData?sales.brief:undefined})
      return
    }
    if (!ready) {
      setNudge((n) => n + 1)
      return
    }
    if(mockLock.current)return;mockLock.current=true
    const revision=demoRevision05F();setValidation('');setMockResult({})
    void (async()=>{
      try {
        // Preflight both gates before consuming copy when requested images are forbidden.
        const limits=demoCatalog05F[demoIdentity05F.get().tier],used=demoExecutor05F.usage()
        if(b.images&&!limits.image)throw Error('当前演示身份无图片权限，请先确认模拟开通')
        if(used.copy+plan.total>limits.copy||used.image+b.images>limits.image)throw Error('本地 Mock 演示额度不足；未提交')
        const copy=await runDemo05F('copy',plan.total,b.extra||b.theme)
        if(revision===demoRevision05F())setMockResult({copy})
        const image=b.images?await runDemo05F('image',b.images):undefined
        if(revision!==demoRevision05F())return
        setMockResult({copy,image});pending.current={total:plan.total,images:b.images,sig};gen.run()
      } catch(e){setValidation((e as Error).message)}finally{mockLock.current=false}
    })()
  }
  // runId advances when the mock run lands; record what was generated at that moment.
  useEffect(() => {
    if (!serviceMode05F && gen.runId && pending.current) setLast({ ...pending.current, at: nowHM() })
  }, [gen.runId])

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      run()
    }
  }
  const reset = () => {
    if(serviceMode05F)return
    setB(defaults())
    setNudge(0)
    setEditing('audience')
  }
  const stale = !!last && last.sig !== sig
  const togglePlatform = (id: string) => patch({platforms:b.platforms.includes(id)?b.platforms.filter(p=>p!==id):[...b.platforms,id]})

  return (
    <Shell05F
      active="create"
      crumbs={['创作工作台', '新建创作']}
      status={
        <span className="ml-2 inline-flex h-[22px] items-center gap-1.5 rounded-full border border-[var(--line)] px-2.5 text-[11.5px] text-[var(--mute)]">
          <span className="size-1.5 rounded-full bg-[var(--crest)]" aria-hidden="true" />
          {serviceMode05F?`服务模式 · ${account?`${account.user.nickname}（${account.user.tier}）`:'未连接'}`:'原型 · 本地模拟'}
        </span>
      }
      actions={
        <>
          {!serviceMode05F && <button type="button" className="c05-ghost" onClick={reset}>
            <Icon name="undo" size={15} />
            恢复示例
          </button>}
          <a href="#/fusion" className="c05-outline">
            现有工作台
          </a>
        </>
      }
    >
      <div key={serviceMode05F?creationDraft05F.epoch():0} ref={root} data-service={serviceMode05F||undefined} className="c05f-studio" data-phase={gen.phase} onKeyDown={onKey}>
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
                placeholder="例如：桂花乌龙冷泡茶礼盒"
                onChange={(e) => patch({ name: e.target.value })}
              />
            </Field>
          </div>
          <Field label="主题" htmlFor="st-theme" hint="本次创作的主线" missing={miss('theme')} nudge={nudge}>
            <input id="st-theme" className="st-input" value={b.theme} placeholder="例如：双11预售 · 秋日冷泡" onChange={(e) => patch({ theme: e.target.value })} />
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
          {serviceMode05F&&<Field label="独立写作风格" htmlFor="st-writing-style"><input id="st-writing-style" className="st-input" value={service.snapshot.value.writingStyle??''} onChange={e=>creationDraft05F.update('writingStyle',e.target.value)}/></Field>}
          <LetterNote value={b.extra} onChange={(extra) => patch({ extra })} />
          <ImageFrames value={b.images} onChange={(images) => patch({ images })} frameRef={frameRef} />
          {!serviceMode05F&&<StudioResults05F mock copy={mockResult.copy} image={mockResult.image}/>}
          {serviceMode05F&&<><ImageSettings05F value={service.snapshot.value}/><StudioResults05F copy={task.state.copy} image={task.state.image}/></>}
        </section>

        <section className="st-col st-rise" style={cssVars({ '--d': 2 })} aria-label="关联与起笔">
          <SectionHead no="03" title="关联与起笔" note="用什么写 · 写多少" />
          <BrandLink brandId={b.brandId} versionId={b.versionId} onChange={(brandId, versionId) => patch({ brandId, versionId })} />
          <DataLink service={serviceMode05F} on={b.useData} onToggle={() => patch({ useData: !b.useData })} />
          <BatchMatrix
            platforms={b.platforms}
            versions={b.versions}
            images={b.images}
            plan={plan}
            missing={miss('platforms')}
            nudge={nudge}
            onTogglePlatform={togglePlatform}
            service={serviceMode05F}
            onVersions={(versions) => patch({ versions })}
          />
          {serviceMode05F&&<section className="st-card st-link" aria-label="额度预估">
            <h3>当前账户额度预估</h3>
            {'value' in estimate&&estimate.value?<>{(['copy','image'] as const).map(kind=>{const g=estimate.value.gates[kind];return <p key={kind}>{kind==='copy'?'文案':'图片'}：剩余 {g.remaining} · 预计消耗 {g.required} · 预计剩余 {g.remainingAfterEstimate}<br/>北京时间 {beijing05F(g.resetAt)} 重置{!g.enough?' · 额度不足或无权益':''}</p>})}</>:<p role="status">{'error' in estimate?estimate.error:'正在读取预估…'}</p>}
            <p className="st-muted">额度 ≠ 人民币消费；预估 ≠ 预占或保证，以服务端最终许可与实际交付为准。</p>
            {service.snapshot.issues.map((x,i)=><p role="alert" key={`${x.field}:${i}`}>{x.field}：{x.message}</p>)}
            {validation&&<p role="alert">{validation}</p>}
          </section>}
          <Launch checks={checks} gen={{...gen,busy:gen.busy||(serviceMode05F&&!account)}} plan={serviceMode05F&&gen.phase==='done'?{...plan,total:task.state.copy?.delivered??0}:plan} last={serviceMode05F?null:last} dirty={stale} onRun={run} status={serviceMode05F?task.state.message:undefined} />
          {serviceMode05F&&task.state.status==='unknown'&&<p role="status">再次起笔只恢复原任务；期间请保留原输入。刷新也不会自动重发。</p>}
          {serviceMode05F&&<details><summary>完整创作字段与平台附加要求</summary>
            {([['specification','商品规格'],['wordCount','既有文字篇幅要求'],['contentKind','内容类型'],['imageStyle','图片风格']] as const).map(([key,label])=><Field key={key} label={label} htmlFor={`st-${key}`}><input id={`st-${key}`} className="st-input" value={service.snapshot.value[key]??''} onChange={e=>creationDraft05F.update(key,e.target.value)}/></Field>)}
            <Field label="商品卖点" htmlFor="st-selling-points"><ChipField id="st-selling-points" max={100} values={service.snapshot.value.sellingPoints??[]} placeholder="回车添加卖点" onChange={v=>creationDraft05F.update('sellingPoints',v)}/></Field>
            {(service.snapshot.value.toneTraits??[]).map((trait,i)=><label key={i}>{trait.label}语气强度<input type="number" aria-label={`${trait.label}语气强度`} value={trait.value} onChange={e=>creationDraft05F.update('toneTraits',service.snapshot.value.toneTraits!.map((t,j)=>j===i?{...t,value:Number(e.target.value)}:t))}/></label>)}
            <Field label="营销场景" htmlFor="st-campaign"><input id="st-campaign" className="st-input" value={service.snapshot.value.campaign??''} onChange={e=>creationDraft05F.update('campaign',e.target.value)}/></Field>
            {b.platforms.map(id=>{const name=channels05F.find(c=>c.id===id)?.name??id,r=service.snapshot.value.platformRequirements?.find(x=>x.platform===name);return <div key={id}>{(['kind','length'] as const).map(field=><label key={field}>{name}{field==='kind'?'内容类型':'附加长度要求'}<input className="st-input" aria-label={`${name}${field==='kind'?'内容类型':'附加长度要求'}`} value={r?.[field]??''} onChange={e=>creationDraft05F.update('platformRequirements',[...(service.snapshot.value.platformRequirements??[]).filter(x=>x.platform!==name),{platform:name,kind:r?.kind??'',length:r?.length??'',[field]:e.target.value}])}/></label>)}</div>})}
            <Field label="其他平台（逗号分隔，最多共 8 个）" htmlFor="st-other-platforms"><input id="st-other-platforms" className="st-input" value={b.platforms.filter(id=>!channels05F.some(c=>c.id===id)).join(',')} onChange={e=>patch({platforms:[...b.platforms.filter(id=>channels05F.some(c=>c.id===id)),...(e.target.value===''?[]:e.target.value.split(','))]})}/></Field>
          </details>}
        </section>
      </div>
    </Shell05F>
  )
}

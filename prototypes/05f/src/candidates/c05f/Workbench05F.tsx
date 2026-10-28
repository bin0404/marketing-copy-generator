import type { CreationSelection05F } from '../../shared/creationInput05f'
import { storageNotice } from '../../shared/storage'
import {runDemo05F} from './demoExecutionUI05f'
import { serviceMode05F } from '../../shared/service05f'
import { useServiceGeneration05F, generationDraft05F, creationDraft05F, useCreationEpoch05F, generateImages05F, uploadReference05F, selectGenerated05F } from './generationService05f'
import { useBrandStore05F } from './brandStore05f'
import { useSalesStore05F } from './salesStore05f'
import { useStorageNotices } from '../../shared/useStorageNotices'
import { Fragment, useEffect, useRef, useState } from 'react'
import Icon from '../../shared/Icon'
import ProductArt from '../../shared/ProductArt'
import { useGenerationDemo, type GenDemo } from '../../shared/motion'
import { brandScore, copy, editActions, imageGen, product, request, tone } from '../../shared/content'
import { Label05, TideGauge05, WaveLoader05 } from '../c05/Workbench05'
import { art05 } from '../c05/theme05'
import EditCopy05F from './EditCopy05F'
import Generate05F from './Generate05F'
import Orbit05F from './Orbit05F'
import Shell05F from './Shell05F'
import { channels05F, orbit05F, plan05F, versionRange05F, type Plan05F } from './channels05f'
import { exportText05, nextVer, short05, when05, type Editor05F, type ExportPiece05F, type LibImage05F, type Work05F, type WorkVersion05F } from './library05f'
import { libraryActions05F, useLibrary05F, workOf05F } from './libraryStore05f'
import { Art05F, ExportDialog05F, HistoryDialog05F, LibToast05F, copyText05, useGuard05F, useToast05F } from './LibraryParts05F'

const savedHM = (ed: Editor05F) => when05(ed.savedAt ?? '').replace('今天 ', '')

/**
 * 潮汐字场 · 融合版 workbench: 05's brief and assistant columns around 08's master letter
 * and platform orbit, with 06's lockup and print-block 起笔 button.
 * The letter, history, favourite, export and save state read the shared P04 library store.
 */
export default function Workbench05F() {
  const creationEpoch = useCreationEpoch05F()
  const [versions, setVersions] = useState(versionRange05F.initial)
  const [, refreshChannels] = useState(0)
  const brandState = useBrandStore05F(), salesState = useSalesStore05F()
  const linkedBrand = brandState.brands.find(b => b.id === brandState.brief?.brandId)
  const linkedVersion = linkedBrand?.versions.find(v => v.label === brandState.brief?.version)
  const plan = plan05F(versions)
  const lib = useLibrary05F()
  const { editor } = lib
  const selection: CreationSelection05F = {
    platforms: orbit05F.map(c => c.name), versions,
    platformRequirements: orbit05F.map(c => ({platform:c.name,kind:c.kind,length:c.limit})),
    brand: linkedBrand && linkedVersion ? {brandId:linkedBrand.id,revisionId:linkedVersion.id} : null,
    marketing: salesState.brief, campaign: editor.campaign, contentKind: editor.kind,
  }
  const gen = useServiceGeneration05F(selection)
  useEffect(() => { if(serviceMode05F) setVersions(versionRange05F.initial) }, [creationEpoch])
  const work = workOf05F(lib.works, editor.workId)
  const [dialog, setDialog] = useState<'history' | 'export' | 'edit' | null>(null)
  const { toast, notify, clear } = useToast05F()
  useStorageNotices((message) => notify(message, 'warn'))
  const { guard, dialog: guardDialog } = useGuard05F()

  // A finished run is new content that is not in the library yet; the run timeline itself is untouched.
  useEffect(() => {
    if (!serviceMode05F && gen.runId > 0) libraryActions05F.markGenerated(plan.total)
  }, [gen.runId]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (lib.notice?.to !== 'create') return
    notify(lib.notice.text, lib.notice.tone)
    libraryActions05F.clearNotice()
  }, [lib.notice, notify])

  const piece: ExportPiece05F = {
    workId: editor.workId ?? 'draft',
    versionId: editor.versionId ?? 'draft',
    title: editor.title,
    paragraphs: editor.paragraphs,
    tags: editor.tags,
    images: editor.images,
    platform: editor.platform,
    kind: editor.kind,
    label: editor.dirty ? '未保存草稿' : (editor.baseLabel ?? '草稿'),
  }
  const save = async () => {
    const r = (await libraryActions05F.saveEditor())
    if (r) notify(r.created ? '已保存为新作品 v1 · 可在作品库「历史作品」中查看' : `已保存到作品库 · ${r.version.label}`)
    return r
  }
  const favorite = async () => {
    if (!work) return notify('请先保存到作品库，再收藏', 'warn')
    const on = (await libraryActions05F.toggleFavorite(work.id))
    if (on === null) return
    notify(on ? '已收藏 · 可在作品库「我的收藏」中查看' : '已取消收藏')
  }
  const copyAll = async () => {
    const ok = await copyText05(exportText05(piece))
    notify(ok ? '已复制全文（标题、正文与标签）' : '复制失败：浏览器未允许访问剪贴板，请在「导出」中手动复制', ok ? 'ok' : 'warn')
  }
  const toLibrary = () => {
    libraryActions05F.focus(editor.workId)
    window.location.hash = '#/fusion/library'
  }
  const applyEdit = async (title: string, lines: string[]) => {
    const changed = (await libraryActions05F.editEditor(title, lines))
    if (changed === null) return
    setDialog(null)
    if (!changed) return notify('内容没有变化')
    const own = work?.role === 'owner'
    notify(`已修改，尚未保存 · 保存到作品库后${own ? `追加为 ${nextVer(work)}，${editor.baseLabel} 保持原样` : '成为新作品 v1'}`)
  }
  const restore = (w: Work05F, v: WorkVersion05F) => {
    setDialog(null)
    guard(`「${short05(v.title, 10)}」${v.label}`, '恢复', async (saved) => {
      if (!(await libraryActions05F.restore(w.id, v.id))) return
      // Saving first into this same work appends a version, so v is no longer its current version.
      const isCurrent = v.id === w.currentId && saved?.work.id !== w.id
      notify(`已恢复 ${v.label} 到工作台${isCurrent ? '' : ' · 保存后生成新版本，旧版本保留'}${saved ? ` · 原内容已存为 ${saved.version.label}` : ''}`)
    })
  }

  return (
    <Shell05F
      active="create"
      crumbs={['创作工作台', editor.campaign, `${editor.platform}${editor.kind}`]}
      status={
        <span className={`c05-status ${editor.dirty ? 'p04-dirty' : ''}`}>
          <span className="c05-dot" />
          {editor.dirty ? '未保存到作品库' : `已存入作品库 ${editor.baseLabel} · ${savedHM(editor)}`}
        </span>
      }
      actions={
        <>
          <button type="button" className="c05-ghost p04-hbtn" onClick={() => setDialog('history')}>
            <Icon name="history" size={15} />
            历史版本
          </button>
          <button
            type="button"
            className="c05-ghost p04-hbtn p04-fav"
            data-on={!!work?.favorite}
            aria-pressed={!!work?.favorite}
            title={work ? undefined : '保存到作品库后可收藏'}
            onClick={favorite}
          >
            <Icon name="star" size={15} />
            {work?.favorite ? '已收藏' : '收藏'}
          </button>
          <button type="button" className="c05-outline p04-obtn ml-1" onClick={() => setDialog('export')}>
            <Icon name="download" size={15} />
            导出
          </button>
        </>
      }
    >
      <div className="relative flex h-full">
        <Brief05F key={serviceMode05F ? creationEpoch : undefined} gen={gen} plan={plan} onVersions={v => { setVersions(v); refreshChannels(n => n+1) }} />
        <section className="relative flex min-w-0 flex-1 flex-col bg-[var(--paper)]">
          <DeskBar05F plan={plan} ed={editor} busy={gen.busy} onEdit={() => setDialog('edit')} />
          <Orbit05F gen={gen} plan={plan} />
          <StatusBar05F gen={gen} plan={plan} ed={editor} onCopy={copyAll} onSave={save} onView={toLibrary} />
          <LibToast05F toast={toast} onClose={clear} className="bottom-[54px] left-1/2 w-[540px] -translate-x-1/2" />
        </section>
        <Assist05F selection={selection} gen={gen} images={editor.images} notify={notify} onDownload={() => setDialog('export')} />
        <div className="p02-root">
          {dialog === 'history' && (
            <HistoryDialog05F
              onClose={() => setDialog(null)}
              onSave={async () => {
                if (await save()) setDialog(null)
              }}
              onRestore={restore}
            />
          )}
          {dialog === 'export' && <ExportDialog05F piece={piece} notify={notify} onClose={() => setDialog(null)} />}
          {dialog === 'edit' && <EditCopy05F ed={editor} work={work} onClose={() => setDialog(null)} onApply={applyEdit} />}
          {guardDialog}
        </div>
      </div>
    </Shell05F>
  )
}

function Brief05F({ gen, plan, onVersions }: { gen: GenDemo; plan: Plan05F; onVersions: (v: number) => void }) {
  const creationEpoch = useCreationEpoch05F()
  const initialPrompt = useRef(generationDraft05F.prompt)
  const [promptEmpty, setPromptEmpty] = useState(!initialPrompt.current.trim())
  const { min, max } = versionRange05F
  const [uploaded, setUploaded] = useState<string|null>(null)
  const upload = () => {
    if (!serviceMode05F) return
    const input = document.createElement('input'); input.type='file'; input.accept='image/png,image/jpeg'
    input.onchange=async () => { if(!input.files?.[0]) return; try { setUploaded(await uploadReference05F(input.files[0])) } catch(e) { storageNotice(e instanceof Error?e.message:'上传失败') } }; input.click()
  }
  return (
    <aside className="flex w-[296px] shrink-0 flex-col border-r border-[var(--line)] bg-[var(--foam)]">
      <div className="flex items-baseline justify-between px-5 pb-2.5 pt-[18px]">
        <h2 className="serif text-[17px] font-semibold">需求与素材</h2>
        <span className="c05-meta">01 / INPUT</span>
      </div>
      <div className="flex flex-1 flex-col gap-4 px-5">
        <section>
          <Label05 text="自然语言需求" meta={`${request.text.length} / ${request.limit}`} />
          <div className="c05-card px-3.5 py-3 text-[13px] leading-[1.8]">
            {serviceMode05F ? <span contentEditable suppressContentEditableWarning role="textbox" aria-label="自然语言需求" aria-multiline="true" style={promptEmpty ? {display:'inline-block',minWidth:'1ch'} : undefined} onPaste={e => {
              // Insert plain text through the native editor to preserve selection/undo without pasted block markup.
              e.preventDefault()
              document.execCommand('insertText', false, e.clipboardData.getData('text/plain'))
            }} onInput={e => {
              const prompt=e.currentTarget.innerText
              creationDraft05F.setPrompt(prompt, creationEpoch)
              setPromptEmpty(!prompt.trim())
            }}>{initialPrompt.current.split('\n').map((line,i) => <Fragment key={i}>{i > 0 && <br />}{line}</Fragment>)}</span> : request.text}
            <span className="c05-caret" />
            <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
              {tone.tags.map((t) => (
                <span key={t} className="c05-tag">
                  {t}
                </span>
              ))}
              <span className="c05-tag-ghost">
                <Icon name="plus" size={11} />
                语气
              </span>
              <span className="c05-meta ml-auto">{request.length}</span>
            </div>
          </div>
        </section>

        <section>
          <Label05 text="商品与产品图" meta="已关联商品" />
          <div className="flex gap-3">
            <div className="size-[74px] shrink-0 overflow-hidden rounded-[8px] border border-[var(--line)]">
              {serviceMode05F && uploaded ? <img src={uploaded} alt="已上传商品原图" className="size-full object-contain" /> : <ProductArt scene="box" p={art05} label={`商品原图：${product.name}`} />}
            </div>
            <div onClick={upload} role={serviceMode05F ? "button" : undefined} tabIndex={serviceMode05F ? 0 : undefined} onKeyDown={e => { if(e.key==='Enter') upload() }} className="flex flex-1 flex-col justify-center gap-1.5 rounded-[8px] border border-dashed border-[#a9cbc4] bg-white/50 px-3">
              <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--tide)]">
                <Icon name="upload" size={14} />
                上传 / 替换产品图
              </div>
              <div className="text-[11px] leading-[1.5] text-[var(--faint)]">
                {product.image} · {product.imageSize}
                <br />
                支持 JPG / PNG，最大 10MB
              </div>
            </div>
          </div>
          <div className="mt-2.5 text-[13px] font-medium">
            {product.name} <span className="font-normal text-[var(--mute)]">· {product.spec}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {product.points.map((p) => (
              <span key={p} className="c05-chip">
                {p}
              </span>
            ))}
          </div>
        </section>

        <section>
          <Label05 text="品牌语气" meta={`已学习 ${tone.learned} 篇 · ${tone.version}`} />
          <div className="c05-card space-y-2.5 px-3.5 py-3">
            {tone.traits.map((t) => (
              <div key={t.label} className="flex items-center gap-3 text-[12px]">
                <span className="w-[42px] text-[var(--mute)]">{t.label}</span>
                <div className="relative h-[6px] flex-1 overflow-hidden rounded-full bg-[var(--line-2)]">
                  <div className="absolute inset-y-0 left-0 rounded-full bg-[var(--crest)]" style={{ width: `${t.value}%` }} />
                </div>
                <span className="mono w-6 text-right text-[11px] text-[var(--mute)]">{t.value}</span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <Label05 text="发布平台 · 批量生成" meta={`${plan.platforms} × ${plan.versions} = ${plan.total} 篇`} />
          <div className="grid grid-cols-3 gap-1.5">
            {channels05F.map((c) => (
              <span key={c.id} role={serviceMode05F ? "checkbox" : undefined} aria-checked={serviceMode05F ? c.on : undefined} tabIndex={serviceMode05F ? 0 : undefined} onClick={() => { if (!gen.busy) { c.on = !c.on; orbit05F.splice(0, orbit05F.length, ...channels05F.filter(x => x.on)); onVersions(plan.versions) } }} className="c05-plat c05f-plat" data-on={c.on}>
                {c.on && <Icon name="check" size={12} stroke={2.4} />}
                {c.name}
              </span>
            ))}
          </div>
          <div className="mt-2 flex h-[38px] items-center justify-between rounded-[8px] border border-[var(--line)] bg-white pl-3 pr-1.5">
            <span className="text-[12.5px] text-[var(--mute)]">每个平台生成</span>
            <div className="flex items-center gap-2">
              <div className="c05f-stepper" role="group" aria-label="每个平台的版本数">
                <button
                  type="button"
                  aria-label="减少一个版本"
                  disabled={gen.busy || plan.versions <= min}
                  onClick={() => onVersions(plan.versions - 1)}
                >
                  <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M5 12h14" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
                  </svg>
                </button>
                <output aria-live="polite">{plan.versions}</output>
                <button
                  type="button"
                  aria-label="增加一个版本"
                  disabled={gen.busy || plan.versions >= max}
                  onClick={() => onVersions(plan.versions + 1)}
                >
                  <Icon name="plus" size={12} stroke={2.2} />
                </button>
              </div>
              <span className="pr-1.5 text-[12.5px] text-[var(--mute)]">版</span>
            </div>
          </div>
        </section>
      </div>
      <div className="border-t border-[var(--line)] px-5 pb-5 pt-[18px]">
        <Generate05F gen={gen} plan={plan} />
      </div>
    </aside>
  )
}

/** Editing bar above the paper, so no control ever floats over the letter's text. */
function DeskBar05F({ plan, ed, busy, onEdit }: { plan: Plan05F; ed: Editor05F; busy: boolean; onEdit: () => void }) {
  const lead = orbit05F.find((c) => c.name === ed.platform) ?? channels05F[0]
  const picked = ed.paragraphs.flat().find((s) => s.mark === 'select')?.t ?? ''
  return (
    <div className="flex h-[48px] shrink-0 items-center gap-3 border-b border-[var(--line)] px-5">
      <span className="c05-meta">母稿</span>
      <span className="flex items-center gap-1.5 text-[13px] font-medium">
        <Icon name={lead.icon} size={14} className="text-[var(--tide)]" />
        {lead.name} · {lead.kind}
      </span>
      <span className="flex gap-1" aria-label="版本">
        {plan.letters.map((v) => (
          <span key={v} role={serviceMode05F ? 'button' : undefined} tabIndex={serviceMode05F ? 0 : undefined} onClick={() => { if(serviceMode05F && !busy) void selectGenerated05F(ed.platform,plan.letters.indexOf(v)) }} onKeyDown={e=>{ if(e.key==='Enter') e.currentTarget.click() }} className="c05f-ver" data-on={v === (serviceMode05F ? ed.generationVersion : copy.version)}>
            {v}
          </span>
        ))}
      </span>
      <span className="h-5 w-px bg-[var(--line)]" />
      <span className="whitespace-nowrap text-[12px] text-[var(--mute)]">
        已选 <span className="mono text-[var(--ink)]">{picked.length}</span> 字
      </span>
      <div className="c05-toolbar c05f-bar">
        <button type="button" className="it p04-edit-it" disabled={busy} title="编辑标题与正文" onClick={onEdit}>
          <Icon name="pen" size={13} />
          编辑
        </button>
        <span className="mx-0.5 h-4 w-px bg-white/15" />
        <span className="it text-[#8fe0d3]">
          <Icon name="sparkles" size={14} />
          AI
        </span>
        <span className="mx-0.5 h-4 w-px bg-white/15" />
        {editActions.map((a, i) => (
          <span key={a.id} className="it" data-on={i === 2}>
            {a.label}
            {i === 2 && <Icon name="chevronDown" size={11} />}
          </span>
        ))}
      </div>
      <div className="ml-auto flex items-center text-[var(--mute)]">
        <span className="c05-icon-btn" title="撤销">
          <Icon name="undo" size={15} />
        </span>
        <span className="c05-icon-btn" title="重做">
          <Icon name="redo" size={15} />
        </span>
      </div>
    </div>
  )
}

function StatusBar05F({
  gen,
  plan,
  ed,
  onCopy,
  onSave,
  onView,
}: {
  gen: GenDemo
  plan: Plan05F
  ed: Editor05F
  onCopy: () => void
  onSave: () => void
  onView: () => void
}) {
  const busy = gen.phase === 'generating'
  return (
    <div className="flex h-[42px] shrink-0 items-center gap-5 border-t border-[var(--line)] px-5 text-[12px] text-[var(--mute)]">
      <span className="flex items-center gap-1.5">
        <span className="c05-dot" />
        AI 生成 · 品牌语气 {tone.version}
      </span>
      <span className="flex items-center gap-1.5">
        <span className="c05-badge !size-[15px] !text-[9px]">{copy.notes.length}</span>
        条修改建议
      </span>
      <span className="flex items-center gap-1.5">
        {busy ? <WaveLoader05 className="text-[var(--crest)]" /> : <Icon name="send" size={13} className="text-[var(--tide)]" />}
        {busy ? '投递中' : '已投递'}
        <span className="mono text-[var(--ink)]">
          {busy ? 0 : plan.platforms}/{plan.platforms}
        </span>
        平台
      </span>
      <span className="ml-auto flex items-center gap-5">
        <button type="button" className="p04-sbtn" onClick={onCopy}>
          <Icon name="copy" size={14} />
          复制全文
        </button>
        {ed.dirty ? (
          <button type="button" className="p04-sbtn" data-tone="save" title={ed.reason} onClick={onSave}>
            <Icon name="save" size={14} />
            保存到作品库
          </button>
        ) : (
          <button type="button" className="p04-sbtn" title="在作品库中查看" onClick={onView}>
            <Icon name="save" size={14} />
            已存入作品库 · {ed.baseLabel} · {savedHM(ed)}
          </button>
        )}
      </span>
    </div>
  )
}

function Assist05F({
  selection,
  gen,
  images,
  notify,
  onDownload,
}: {
  gen: GenDemo
  images: LibImage05F[]
  notify: (t: string, tone?: 'ok' | 'warn') => void
  onDownload: () => void
  selection: CreationSelection05F
}) {
  return (
    <aside className="flex w-[288px] shrink-0 flex-col border-l border-[var(--line)] bg-[var(--foam)]">
      <div className="flex items-baseline justify-between px-5 pb-2.5 pt-[18px]">
        <h2 className="serif text-[17px] font-semibold">AI 助手</h2>
        <span className="c05-meta">03 / ASSIST</span>
      </div>
      <div className="flex flex-1 flex-col gap-3.5 px-5">
        <Score05F runId={gen.runId} />
        <Images05F selection={selection} gen={gen} images={images} notify={notify} onDownload={onDownload} />
        <Notes05F gen={gen} />
      </div>
    </aside>
  )
}

function Score05F({ runId }: { runId: number }) {
  return (
    <div className="c05-card p-4">
      <div className="flex items-center gap-3.5">
        <TideGauge05 value={brandScore.total} runId={runId} size={76} />
        <div>
          <div className="text-[12px] text-[var(--mute)]">品牌一致性</div>
          <div className="flex items-baseline gap-1">
            <span className="serif text-[40px] font-bold leading-none text-[var(--tide)]">{brandScore.total}</span>
            <span className="mono text-[12px] text-[var(--faint)]">/ 100</span>
          </div>
          <div className="mt-1.5 text-[11.5px] text-[var(--mute)]">高于近 30 天均值 6 分</div>
        </div>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-[var(--line-2)] pt-3">
        {brandScore.items.map((it) => (
          <div key={it.label}>
            <div className="flex items-baseline justify-between text-[11.5px]">
              <span className="text-[var(--mute)]">{it.label}</span>
              <span className="mono text-[var(--ink)]">{it.display}</span>
            </div>
            <div className="mt-1 h-[3px] overflow-hidden rounded-full bg-[var(--line-2)]">
              <div className="h-full rounded-full bg-[var(--tide)]" style={{ width: `${it.value}%` }} />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Images05F({
  selection,
  gen,
  images,
  notify,
  onDownload,
}: {
  gen: GenDemo
  images: LibImage05F[]
  notify: (t: string, tone?: 'ok' | 'warn') => void
  onDownload: () => void
  selection: CreationSelection05F
}) {
  const { editor: imageEditor } = useLibrary05F()
  const [imageBusy,setImageBusy] = useState(false)
  const loading = gen.phase === 'generating'
  return (
    <div className="c05-card p-4">
      <div className="flex items-baseline justify-between gap-2">
        <span className="shrink-0 text-[13px] font-medium">AI 配图</span>
        <span className="truncate text-[11px] text-[var(--faint)]">{imageGen.style}</span>
      </div>
      <div className="mt-2.5 flex gap-1">
        {imageGen.sizes.map((s) => (
          <span key={s.id} className="c05-size" data-on={s.id === imageGen.selected}>
            {s.label}
          </span>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-[11.5px] text-[var(--mute)]">
        <Icon name="ratio" size={14} className="text-[var(--faint)]" />
        尺寸
        <span className="c05-num">{imageGen.custom.w}</span>×<span className="c05-num">{imageGen.custom.h}</span>
        px
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2">
        {images.length === 0 && (
          <div className="p04-slot col-span-3 flex h-[96px] flex-col items-center justify-center gap-1 text-center">
            <Icon name="image" size={16} />
            当前内容没有配图
            <span className="text-[10.5px]">可在作品库暂存图片后组合</span>
          </div>
        )}
        {images.slice(0, 3).map((r, i) => (
          <figure
            key={`${r.id}-${i}`}
            className={`relative aspect-[3/4] overflow-hidden rounded-[6px] ${
              i === 0 ? 'outline-2 outline-offset-2 outline-[var(--tide)]' : ''
            } ${gen.runId && !loading ? 'c05-rise' : ''}`}
            style={gen.runId ? { animationDelay: `${500 + i * 120}ms` } : undefined}
          >
            {loading ? (
              <div className="c05-shimmer h-full bg-[#dcebe7]" />
            ) : (
              <Art05F im={r} label={`AI 配图：${r.label}`} />
            )}
            <figcaption className="absolute bottom-1 left-1 rounded-[4px] bg-[rgba(6,43,47,.72)] px-1.5 py-[1px] text-[10px] text-white">
              {r.label}
              {i === 2 && images.length > 3 && ` +${images.length - 3}`}
            </figcaption>
          </figure>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          className="c05-field p04-fieldbtn flex-1 justify-center gap-1.5 text-[var(--mute)]"
          disabled={gen.busy || imageBusy}
          onClick={async () => { if (!serviceMode05F) { if(imageBusy)return;setImageBusy(true);try { const job=await runDemo05F('image',3);await libraryActions05F.acceptGenerated(imageEditor.title,imageEditor.paragraphs.map(p=>p.map(s=>s.t).join('')),imageEditor.tags,job.outputs.map((x,i)=>({id:x.assetId,url:x.url,scene:'box' as const,label:'免费 Mock 配图 '+(i+1),ratio:'3:4'})));notify('已交付 3 张免费 Mock 固定图片；未调用真实模型','ok') } catch(e){notify((e as Error).message,'warn')}finally{setImageBusy(false)}return; } if(imageBusy)return; setImageBusy(true); try { await generateImages05F(imageEditor,selection) } catch (e) { notify(e instanceof Error ? e.message : '图片生成失败', 'warn') } finally { setImageBusy(false) } }}
        >
          <Icon name="refresh" size={14} />
          重新生成
        </button>
        <button type="button" className="c05-field p04-fieldbtn flex-1 justify-center gap-1.5 text-[var(--mute)]" disabled={!images.length} onClick={onDownload}>
          <Icon name="download" size={14} />
          {images.length ? `下载 ${images.length} 张` : '暂无配图'}
        </button>
      </div>
    </div>
  )
}

function Notes05F({ gen }: { gen: GenDemo }) {
  return (
    <div>
      <Label05 text="修改建议" meta={String(copy.notes.length).padStart(2, '0')} />
      <div className="space-y-2">
        {copy.notes.map((n, i) => (
          <div
            key={n.title}
            className={`c05-card flex gap-2.5 p-3 ${gen.runId && gen.phase !== 'generating' ? 'c05-slide' : ''}`}
            style={gen.runId ? { animationDelay: `${900 + i * 140}ms` } : undefined}
          >
            <span className="c05-badge mt-[1px]">{i + 1}</span>
            <div className="flex-1">
              <div className="text-[12.5px] font-medium">{n.title}</div>
              <div className="mt-0.5 text-[11.5px] leading-[1.6] text-[var(--mute)]">{n.text}</div>
            </div>
            <span className="self-start whitespace-nowrap text-[11.5px] font-medium text-[var(--tide)]">采纳</span>
          </div>
        ))}
      </div>
    </div>
  )
}

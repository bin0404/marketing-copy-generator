import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import Icon from '../../shared/Icon'
import ProductArt from '../../shared/ProductArt'
import { art05 } from '../c05/theme05'
import { Modal05F } from './Dialogs05F'
import {
  charsOf,
  exportText05,
  meta05,
  originLabel,
  short05,
  textOf,
  when05,
  type Editor05F,
  type ExportPiece05F,
  type LibImage05F,
  type Work05F,
  type WorkVersion05F,
} from './library05f'
import { libraryActions05F, useLibrary05F, workOf05F } from './libraryStore05f'
import { safeExportName05, checkedAsset05 } from './export05f'
import { accountRevision05F, onIdentityBoundary05F } from '../../shared/service05f'
import { demoIdentity05F } from './demoAccount05f'
import { prepareZip05 } from './zip05f'
import './analytics05f.css'
import './library05f.css'

/* ---------------- small pieces ---------------- */

export function PlatformBadge05F({ platform, kind }: { platform: string; kind?: string }) {
  const m = meta05(platform)
  return (
    <span className="p04-badge" style={{ '--pc': m.color } as CSSProperties}>
      <Icon name={m.icon} size={11} stroke={2} />
      {m.short}
      {kind && <span className="font-normal opacity-75">· {kind}</span>}
    </span>
  )
}

/** A library image. The live SVG is tagged so PNG export can rasterise exactly what is on screen. */
export function Art05F({ im, label }: { im: LibImage05F; label?: string }) {
  if (im.assetId && im.url === `/api/05f/assets/${im.assetId}`) return <img src={im.url} alt={label ?? im.label} className="size-full object-contain" />
  if (im.expired) {
    return (
      <div className="p04-expired" role="img" aria-label={`${im.label}：图片已过期`}>
        <Icon name="image" size={15} />
        <span>已过期</span>
      </div>
    )
  }
  return (
    <div data-p04-art={im.id} className="size-full">
      <ProductArt scene={im.scene} p={art05} label={label ?? im.label} />
    </div>
  )
}

export function Empty05F({ icon, title, text, children }: { icon: Parameters<typeof Icon>[0]['name']; title: string; text: ReactNode; children?: ReactNode }) {
  return (
    <div className="p04-empty">
      <span className="p04-empty-ic">
        <Icon name={icon} size={20} />
      </span>
      <div className="serif text-[15px] font-semibold">{title}</div>
      <p className="max-w-[340px] text-[12px] leading-[1.7] text-[var(--mute)]">{text}</p>
      {children && <div className="mt-1 flex gap-2">{children}</div>}
    </div>
  )
}

/* ---------------- real browser actions ---------------- */

export async function copyText05(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    /* clipboard blocked (permissions / iframe): try the legacy path */
  }
  try {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.position = 'fixed'
    ta.style.opacity = '0'
    document.body.appendChild(ta)
    ta.select()
    const ok = document.execCommand('copy')
    ta.remove()
    return ok
  } catch {
    return false
  }
}

function saveBlob05(name: string, blob: Blob) {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = name
  document.body.appendChild(a)
  a.click()
  a.remove()
  window.setTimeout(() => URL.revokeObjectURL(url), 4000)
}

export function downloadTxt05(name: string, text: string) {
  try {
    // BOM so Windows Notepad opens the Chinese text as UTF-8.
    saveBlob05(name, new Blob(['\ufeff', text], { type: 'text/plain;charset=utf-8' }))
    return true
  } catch {
    return false
  }
}

/** Prepare the actual image bytes; individual and ZIP downloads share this path. */
export async function prepareArt05(im: LibImage05F, revision:number, sourceSvg?: SVGElement | null, signal?:AbortSignal):Promise<{blob:Blob;ext:'png'|'jpg';width:number;height:number}> {
  if (signal?.aborted) throw Error('cancelled')
  if (im.expired) throw Error('expired')
  if (im.url && !im.assetId) throw Error('missing')
  if (im.assetId && (!/^[-\w]{1,120}$/.test(im.assetId) || im.url !== `/api/05f/assets/${im.assetId}`)) throw Error('failed')
  if (im.assetId) return checkedAsset05(im.url!, revision, signal)
  const svg = sourceSvg === undefined ? document.querySelector(`[data-p04-art="${CSS.escape(im.id)}"] svg`) : sourceSvg
  if (!svg) throw Error('missing')
  const W=1080,H=1440,clone=svg.cloneNode(true) as SVGSVGElement
  clone.removeAttribute('style');clone.setAttribute('xmlns','http://www.w3.org/2000/svg');clone.setAttribute('width',String(W));clone.setAttribute('height',String(H))
  const src=`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`
  const img=new Image()
  await new Promise<void>((resolve,reject)=>{img.onload=()=>resolve();img.onerror=()=>reject(Error('corrupt'));img.src=src})
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const ctx=canvas.getContext('2d');if(!ctx)throw Error('failed')
  ctx.drawImage(img,0,0,W,H);const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,'image/png'))
  if(!blob)throw Error('failed');if(blob.size>10*1024*1024)throw Error('unsupported')
  if(signal?.aborted)throw Error('cancelled');if(accountRevision05F()!==revision)throw Error('account')
  return {blob,ext:'png',width:W,height:H}
}
export async function downloadArt05(im: LibImage05F, name: (ext:'png'|'jpg')=>string, revision:number, sourceSvg?: SVGElement | null, onInfo?: (text:string)=>void): Promise<'ok' | 'expired' | 'fail' | 'unauthorized' | 'missing' | 'unsupported' | 'corrupt' | 'account' | 'timeout'> {
 try { const result=await prepareArt05(im,revision,sourceSvg);if(accountRevision05F()!==revision)throw Error('account');saveBlob05(name(result.ext),result.blob);onInfo?.(`${result.ext.toUpperCase()} ${result.width}×${result.height}`);return 'ok' }
 catch(error){const code=error instanceof Error ? (error.name==='TimeoutError'||error.name==='AbortError'?'timeout':error.message):'';return (['expired','unauthorized','missing','unsupported','corrupt','account','timeout'] as const).find(x=>x===code)??'fail'}
}

/* ---------------- toast ---------------- */

export type Toast05 = { id: number; text: string; tone: 'ok' | 'warn' }
let toastSeq = 0
export function useToast05F() {
  const [toast, setToast] = useState<Toast05 | null>(null)
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(t)
  }, [toast])
  const notify = useCallback((text: string, tone: Toast05['tone'] = 'ok') => setToast({ id: ++toastSeq, text, tone }), [])
  const clear = useCallback(() => setToast(null), [])
  return { toast, notify, clear }
}

export function LibToast05F({ toast, onClose, className }: { toast: Toast05 | null; onClose: () => void; className: string }) {
  if (!toast) return null
  return (
    <div
      key={toast.id}
      role="status"
      className={`p02-toast absolute z-40 flex items-center gap-2.5 rounded-[10px] bg-[var(--abyss)] px-4 py-2.5 text-[12.5px] text-white shadow-[0_18px_40px_-18px_rgba(6,43,47,.9)] ${className}`}
    >
      <span className={`flex size-5 shrink-0 items-center justify-center rounded-full ${toast.tone === 'ok' ? 'bg-[var(--crest)]' : 'bg-[var(--sand)] text-[var(--abyss)]'}`}>
        <Icon name={toast.tone === 'ok' ? 'check' : 'info'} size={12} stroke={2.6} />
      </span>
      <span className="flex-1">{toast.text}</span>
      <button type="button" aria-label="关闭提示" className="cursor-pointer text-[#86a9a5] hover:text-white" onClick={onClose}>
        <Icon name="x" size={14} />
      </button>
    </div>
  )
}

/* ---------------- export ---------------- */

type Msg = { tone: 'ok' | 'warn' | 'err'; text: string }
function RowMsg({ m }: { m?: Msg }) {
  if (!m) return null
  return (
    <p className="p04-msg" data-tone={m.tone} role="status">
      <Icon name={m.tone === 'ok' ? 'check' : 'info'} size={13} stroke={2.2} className="mt-[2px] shrink-0" />
      {m.text}
    </p>
  )
}

export function ExportDialog05F({ piece, onClose, notify, allowZip=false }: { piece: ExportPiece05F; onClose: () => void; notify: (t: string, tone?: 'ok' | 'warn') => void; allowZip?:boolean }) {
  const [msg, setMsg] = useState<Record<string, Msg>>({})
  const [manual, setManual] = useState(false)
  const [zipBusy,setZipBusy]=useState(false)
  const zipController=useRef<AbortController|null>(null)
  useEffect(()=>{const cancel=()=>zipController.current?.abort();const off=onIdentityBoundary05F(cancel), offDemo=demoIdentity05F.subscribe(cancel);return ()=>{cancel();off();offDemo()}},[])
  const [openedRevision] = useState(accountRevision05F)
  const [openedDemoIdentity] = useState(demoIdentity05F.get)
  const text = exportText05(piece)
  const name = (ext:'txt'|'png'|'jpg', suffix='') => safeExportName05(piece.title,piece.label,piece.workId,piece.versionId,suffix,ext)
  const put = (k: string, m: Msg) => setMsg((s) => ({ ...s, [k]: m }))
  const live = piece.images.filter((im) => !im.expired)

  const copy = async () => {
    const ok = await copyText05(text)
    if (ok) {
      put('copy', { tone: 'ok', text: `已复制 ${text.length} 个字符（标题、正文、标签）` })
      notify('已复制全文到剪贴板')
    } else {
      setManual(true)
      put('copy', { tone: 'err', text: '复制失败：浏览器未允许访问剪贴板。已在下方展开全文，可手动全选复制。' })
      notify('复制失败，请手动复制', 'warn')
    }
  }
  const txt = () => {
    if (openedRevision !== accountRevision05F()) { put('txt', { tone: 'err', text: '账户已切换，请重新打开作品后导出。' }); return }
    const ok = downloadTxt05(name('txt'), text)
    put('txt', ok ? { tone: 'ok', text: `已开始下载 ${name('txt')}（UTF-8）` } : { tone: 'err', text: '下载失败：浏览器阻止了文件下载。' })
    notify(ok ? 'TXT 已开始下载' : 'TXT 下载失败', ok ? 'ok' : 'warn')
  }
  const png = async (list: { im: LibImage05F; index: number }[]) => {
    let ok = 0
    let expired = 0
    let fail = 0
    const reasons = new Set<string>()
    const info: string[] = []
    const revision = openedRevision
    if (revision !== accountRevision05F()) { put('png', { tone: 'err', text: '账户已切换，请重新打开作品后导出。' }); return }
    for (const { im, index: i } of list) {
      const r = await downloadArt05(im, ext => name(ext, `__${String(i+1).padStart(2,'0')}`), revision, document.querySelector<SVGElement>(`[data-export-index="${i}"] svg`), details => info.push(details))
      if (r === 'ok') ok++
      else if (r === 'expired') expired++
      else { fail++; reasons.add(({unauthorized:'无权限',missing:'资源不存在或已失效',unsupported:'格式或尺寸不支持',corrupt:'图片内容损坏或格式不匹配',account:'账户已切换',timeout:'读取超时',fail:'读取或下载请求失败'} as Record<string,string>)[r] ?? '导出失败') }
    }
    const parts = [ok && `已发起 ${ok} 张图片下载（${info.join("；")}）`, expired && `${expired} 张已过期无法下载`, fail && `${fail} 张导出失败：${[...reasons].join('、')}`].filter(Boolean).join('，')
    put('png', { tone: fail ? 'err' : expired ? 'warn' : 'ok', text: parts || '没有可下载的图片' })
    notify(ok ? `已发起 ${ok} 张图片下载` : '图片未能导出，请查看原因', ok && !expired && !fail ? 'ok' : 'warn')
  }
  const zip = async () => {
    if(!allowZip){put('zip',{tone:'warn',text:'请在作品库中选择已保存版本后打包。'});return}
    if(zipController.current){zipController.current.abort();return}
    if(openedRevision!==accountRevision05F() || openedDemoIdentity!==demoIdentity05F.get()){put('zip',{tone:'err',text:'账户已切换，请重新打开作品后导出。'});return}
    const controller=new AbortController();zipController.current=controller;setZipBusy(true)
    const timer=window.setTimeout(()=>controller.abort(),30000)
    try {
      put('zip',{tone:'warn',text:'正在准备完整压缩包，可点击取消。'})
      const blob=await prepareZip05(piece,async(im,i,signal)=>{
        const imageSignal=AbortSignal.any([signal,AbortSignal.timeout(10000)])
        const item=prepareArt05(im,openedRevision,document.querySelector<SVGElement>(`[data-export-index="${i}"] svg`),imageSignal)
        return await Promise.race([item,new Promise<never>((_,reject)=>{imageSignal.addEventListener('abort',()=>reject(Error(signal.aborted?'cancelled':'timeout')),{once:true})})])
      },controller.signal)
      if(controller.signal.aborted || openedRevision!==accountRevision05F() || openedDemoIdentity!==demoIdentity05F.get())throw Error('cancelled')
      saveBlob05(safeExportName05(piece.title,piece.label,piece.workId,piece.versionId,'','zip'),blob)
      put('zip',{tone:'ok',text:'完整 ZIP 已准备并发起下载；是否保存由浏览器决定。'});notify('已发起 ZIP 下载')
    } catch(error) {
      const reason=error instanceof Error?error.message:'failed'
      const messages:Record<string,string>={expired:'图片已过期',unauthorized:'图片无权限',missing:'图片不存在',corrupt:'图片损坏',unsupported:'图片格式或尺寸不支持',timeout:'图片读取超时',cancelled:'已取消、超时或账户已切换',text_limit:'文案超过 1 MiB',total_limit:'文件合计超过 32 MiB',too_many_images:'图片超过 9 张',image_limit:'图片超过 10 MiB'}
      put('zip',{tone:'err',text:`压缩包未生成：${messages[reason]??'读取或打包失败'}。`});notify('ZIP 未生成，请查看原因','warn')
    } finally {window.clearTimeout(timer);if(zipController.current===controller)zipController.current=null;setZipBusy(false)}
  }


  return (
    <Modal05F
      title="导出作品"
      width={600}
      onClose={onClose}
      meta={<span className="c05-meta">{piece.label}</span>}
      footer={
        <>
          <span className="flex items-center gap-1.5 text-[11.5px] text-[var(--faint)]">
            <Icon name="info" size={13} />
            复制、TXT 与 PNG 均在浏览器本地完成，不上传任何内容
          </span>
          <button type="button" className="p02-btn ml-auto" onClick={onClose}>
            完成
          </button>
        </>
      }
    >
      <div className="mb-3.5 flex items-center gap-2.5">
        <PlatformBadge05F platform={piece.platform} kind={piece.kind} />
        <span className="serif min-w-0 flex-1 truncate text-[15px] font-semibold">{piece.title}</span>
        <span className="c05-meta">
          {charsOf(piece.paragraphs)} 字 · {piece.images.length} 图
        </span>
      </div>
      <div className="space-y-2.5">
        <div className="p04-opt">
          <span className="p04-opt-ic">
            <Icon name="copy" size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[13px] font-medium">
              复制全文 <span className="p04-pill" data-tone="real">真实可用</span>
            </div>
            <div className="mt-0.5 text-[11.5px] text-[var(--mute)]">标题、{piece.paragraphs.length} 段正文与标签，纯文本</div>
            <RowMsg m={msg.copy} />
            {manual && <textarea className="p04-text mt-2" readOnly value={text} aria-label="全文（手动复制）" onFocus={(e) => e.currentTarget.select()} />}
          </div>
          <button type="button" className="p04-act self-start" onClick={copy}>
            <Icon name="copy" size={13} />
            复制
          </button>
        </div>
        <div className="p04-opt">
          <span className="p04-opt-ic">
            <Icon name="fileText" size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[13px] font-medium">
              下载 TXT <span className="p04-pill" data-tone="real">真实可用</span>
            </div>
            <div className="mono mt-0.5 truncate text-[11px] text-[var(--mute)]">{name('txt')}</div>
            <RowMsg m={msg.txt} />
          </div>
          <button type="button" className="p04-act self-start" onClick={txt}>
            <Icon name="download" size={13} />
            下载
          </button>
        </div>
        <div className="p04-opt">
          <span className="p04-opt-ic">
            <Icon name="image" size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[13px] font-medium">
              下载图片 <span className="p04-pill" data-tone="real">真实可用</span>
            </div>
            <div className="mt-0.5 text-[11.5px] text-[var(--mute)]">
              {piece.images.length ? `${live.length} 张可下载 · 原型 PNG / 服务原图` : '该版本没有配图'}
            </div>
            {piece.images.length > 0 && (
              <div className="mt-2 flex gap-2">
                {piece.images.map((im, index) => (
                  <button
                    key={`${im.id}-${index}`}
                    data-export-index={index}
                    type="button"
                    className="group relative h-[72px] w-[54px] overflow-hidden rounded-[6px] border border-[var(--line)]"
                    title={im.expired ? '图片已过期，无法下载' : `下载「${im.label}」`}
                    aria-label={im.expired ? `${im.label}：已过期，无法下载` : `下载 ${im.label}`}
                    onClick={() => png([{ im, index }])}
                  >
                    <Art05F im={im} />
                    {!im.expired && (
                      <span className="absolute inset-0 flex items-center justify-center bg-[rgba(6,43,47,.5)] text-white opacity-0 transition-opacity group-hover:opacity-100">
                        <Icon name="download" size={15} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}
            <RowMsg m={msg.png} />
          </div>
          <button type="button" className="p04-act self-start" disabled={!piece.images.length} onClick={() => png(piece.images.map((im, index) => ({ im, index })))}>
            <Icon name="download" size={13} />
            全部
          </button>
        </div>
        <div className="p04-opt border-dashed bg-[var(--paper)]">
          <span className="p04-opt-ic bg-[#fbf1d8] text-[#7a5410]">
            <Icon name="layers" size={16} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[13px] font-medium">
              打包 ZIP <span className="p04-pill" data-tone="proto">{allowZip ? '真实可用' : '原型演示 · 不生成文件'}</span>
            </div>
            <div className="mt-0.5 text-[11.5px] text-[var(--mute)]">TXT、全部配图与清单打包为一个压缩包</div>
            <RowMsg m={msg.zip} />
          </div>
          <button type="button" className="p04-act self-start" onClick={zip}>
            {zipBusy ? '取消' : allowZip ? '打包下载' : '演示'}
          </button>
        </div>
      </div>
    </Modal05F>
  )
}

/* ---------------- delete ---------------- */

export function DeleteWorkDialog05F({ work, onClose, onConfirm }: { work: Work05F; onClose: () => void; onConfirm: () => void }) {
  const { editor, stash } = useLibrary05F()
  const editing = editor.workId === work.id
  const kept = stash.filter((s) => s.workId === work.id).length
  const imgs = work.versions.reduce((n, v) => n + v.images.length, 0)
  return (
    <Modal05F
      title="删除作品？"
      width={480}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="c05-ghost p04-hbtn ml-auto" onClick={onClose}>
            取消
          </button>
          <button type="button" className="p02-btn !bg-[#b5573a] hover:!bg-[#9c4a30]" onClick={onConfirm}>
            确认删除
          </button>
        </>
      }
    >
      <div className="serif text-[15px] font-semibold">「{work.versions[0].title}」</div>
      <ul className="mt-3 space-y-1.5 text-[12.5px] leading-[1.7] text-[var(--mute)]">
        <li>· 将从本标签页的作品库移除全部 {work.versions.length} 个版本与 {imgs} 张版本配图，删除后无法撤销。</li>
        <li>· {kept ? `从此作品暂存的 ${kept} 个片段会保留在「暂存内容」中。` : '此作品没有暂存片段。'}</li>
        {work.favorite && <li>· 该作品已收藏，删除后也会从「我的收藏」中移除。</li>}
        {editing && <li className="text-[#9a6b2a]">· 创作工作台正在编辑此作品：当前内容会保留为未保存的新草稿，不会丢失。</li>}
      </ul>
    </Modal05F>
  )
}

/* ---------------- unsaved-changes guard ---------------- */

type Saved05 = { version: WorkVersion05F; work: Work05F; created: boolean } | null
type Pending = { target: string; verb: string; run: (saved: Saved05) => void }

/**
 * One conflict flow for P01 and P04: anything that replaces the P01 editor goes through guard(); a dirty
 * editor gets 先保存 / 丢弃 / 取消 instead of being silently overwritten.
 */
export function useGuard05F() {
  const { editor } = useLibrary05F()
  const [pending, setPending] = useState<Pending | null>(null)
  const guard = (target: string, verb: string, run: (saved: Saved05) => void) => {
    if (editor.dirty) setPending({ target, verb, run })
    else run(null)
  }
  const dialog = pending && (
    <ConflictDialog05F
      editor={editor}
      target={pending.target}
      verb={pending.verb}
      onClose={() => setPending(null)}
      onSave={async () => {
        const saved = (await libraryActions05F.saveEditor())
        if (!saved) return
        setPending(null)
        pending.run(saved)
      }}
      onDiscard={() => {
        setPending(null)
        pending.run(null)
      }}
    />
  )
  return { guard, dialog }
}

function ConflictDialog05F({
  editor,
  target,
  verb,
  onClose,
  onSave,
  onDiscard,
}: {
  editor: Editor05F
  target: string
  verb: string
  onClose: () => void
  onSave: () => void
  onDiscard: () => void
}) {
  const { works } = useLibrary05F()
  const base = workOf05F(works, editor.workId)
  const saveAs = base && base.role === 'owner' ? `保存为「${short05(base.versions[0].title, 10)}」的新版本` : '保存为一篇新作品（v1）'
  return (
    <Modal05F
      title="创作工作台有未保存的内容"
      width={500}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="c05-ghost p04-hbtn" onClick={onClose}>
            取消
          </button>
          <button type="button" className="p04-act ml-auto" data-danger="true" onClick={onDiscard}>
            丢弃并恢复
          </button>
          <button type="button" className="p02-btn" onClick={onSave}>
            <Icon name="save" size={14} />
            先保存
          </button>
        </>
      }
    >
      <p className="text-[12.5px] leading-[1.7] text-[var(--mute)]">
        {verb}
        {target} 会替换工作台当前内容。当前内容尚未保存到作品库：
      </p>
      <div className="p04-note mt-3 !bg-white">
        <div className="flex items-center gap-2">
          <PlatformBadge05F platform={editor.platform} />
          <span className="serif min-w-0 flex-1 truncate text-[14px] font-semibold text-[var(--ink)]">{editor.title || '（无标题）'}</span>
        </div>
        <div className="mt-1.5 text-[11.5px]">
          {editor.reason || '有未保存的修改'} · {charsOf(editor.paragraphs)} 字
        </div>
      </div>
      <ul className="mt-3 space-y-1 text-[12px] leading-[1.7] text-[var(--mute)]">
        <li>
          · <b className="font-medium text-[var(--ink)]">先保存</b>：{saveAs}，然后{verb}
          {target}。
        </li>
        <li>
          · <b className="font-medium text-[var(--ink)]">丢弃并恢复</b>：放弃当前未保存内容，直接{verb}
          {target}，无法找回。
        </li>
        <li>
          · <b className="font-medium text-[var(--ink)]">取消</b>：什么都不改变。
        </li>
      </ul>
    </Modal05F>
  )
}

/* ---------------- P01 历史版本 ---------------- */

export function HistoryDialog05F({
  onClose,
  onSave,
  onRestore,
}: {
  onClose: () => void
  onSave: () => void
  onRestore: (w: Work05F, v: WorkVersion05F) => void
}) {
  const { editor, works } = useLibrary05F()
  const work = workOf05F(works, editor.workId)
  const [viewId, setViewId] = useState(editor.versionId ?? work?.currentId ?? '')
  const ver = work?.versions.find((v) => v.id === viewId) ?? work?.versions[0]
  const toLibrary = () => {
    libraryActions05F.focus(work?.id ?? null)
    window.location.hash = '#/fusion/library'
  }
  return (
    <Modal05F
      title="历史版本"
      width={720}
      onClose={onClose}
      meta={<span className="c05-meta">{work ? `${work.versions.length} 个版本 · 本标签页临时保存` : '尚未保存'}</span>}
      footer={
        <>
          <button type="button" className="c05-ghost p04-hbtn" onClick={toLibrary}>
            <Icon name="folder" size={14} />
            在作品库中查看
          </button>
          {work && ver ? (
            <button type="button" className="p02-btn ml-auto" disabled={ver.id === editor.versionId && !editor.dirty} onClick={() => onRestore(work, ver)}>
              <Icon name="undo" size={14} />
              {ver.id === editor.versionId && !editor.dirty ? '正在编辑此版本' : `恢复 ${ver.label} 到工作台`}
            </button>
          ) : (
            <button type="button" className="p02-btn ml-auto" onClick={onSave}>
              <Icon name="save" size={14} />
              保存到作品库
            </button>
          )}
        </>
      }
    >
      {!work || !ver ? (
        <Empty05F icon="history" title="还没有历史版本" text="当前是未保存的新草稿。保存到作品库后将创建 v1，之后每次保存都会追加一个新版本，旧版本可随时查看与恢复。" />
      ) : (
        <div className="flex gap-4">
          <ol className="w-[220px] shrink-0 space-y-1.5" aria-label="版本列表">
            {work.versions.map((v) => (
              <li key={v.id}>
                <button
                  type="button"
                  aria-current={v.id === ver.id ? 'true' : undefined}
                  className={`w-full cursor-pointer rounded-[9px] border px-3 py-2 text-left transition-colors ${
                    v.id === ver.id ? 'border-[var(--tide)] bg-[rgba(47,179,163,.08)]' : 'border-[var(--line)] bg-white hover:border-[#a9cbc4]'
                  }`}
                  onClick={() => setViewId(v.id)}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="mono text-[12.5px] font-semibold">{v.label}</span>
                    {v.id === work.currentId && <span className="p04-pill" data-tone="real">当前</span>}
                    {v.id === editor.versionId && <span className="p04-pill" data-tone="lock">{editor.dirty ? '编辑中·未保存' : '编辑中'}</span>}
                    <span className="ml-auto text-[11px] text-[var(--faint)]">{when05(v.savedAt)}</span>
                  </div>
                  <div className="mt-0.5 truncate text-[11.5px] text-[var(--mute)]">
                    {originLabel[v.origin]} · {v.note}
                  </div>
                </button>
              </li>
            ))}
          </ol>
          <div className="min-w-0 flex-1 rounded-[10px] border border-[var(--line)] bg-[var(--paper)] px-4 py-3.5">
            <div className="c05-meta !text-[var(--tide)]">
              {ver.label} · {ver.author} · {when05(ver.savedAt)}
            </div>
            <h3 className="serif mt-1 text-[17px] font-bold leading-[1.45]">{ver.title}</h3>
            <div className="serif mt-2 space-y-1.5 text-[13px] leading-[1.85] text-[#1b2d2c]">
              {textOf(ver.paragraphs).map((t, i) => (
                <p key={i}>{t}</p>
              ))}
            </div>
            <div className="mt-2 flex flex-wrap gap-x-2 text-[12px] text-[var(--tide)]">
              {ver.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <div className="mt-2.5 border-t border-dashed border-[var(--line)] pt-2 text-[11.5px] text-[var(--mute)]">
              {charsOf(ver.paragraphs)} 字 · {ver.images.length ? `${ver.images.length} 张配图` : '无配图'}
              {ver.id !== work.currentId && ' · 恢复后保存，将生成新版本，原版本保留'}
            </div>
          </div>
        </div>
      )}
    </Modal05F>
  )
}

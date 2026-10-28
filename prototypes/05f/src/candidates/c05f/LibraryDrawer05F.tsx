import { useEffect, useState } from 'react'
import Icon from '../../shared/Icon'
import { charsOf, curOf, exportText05, originLabel, pieceOf, short05, textOf, when05, type ExportPiece05F, type StashKind05F, type Work05F, type WorkVersion05F } from './library05f'
import { libraryActions05F, useLibrary05F } from './libraryStore05f'
import { Art05F, PlatformBadge05F, copyText05 } from './LibraryParts05F'

type Notify = (t: string, tone?: 'ok' | 'warn') => void

/** Right-hand detail drawer: full content of any version, version switch, stash, export and restore. */
export default function LibraryDrawer05F({
  work,
  onClose,
  notify,
  onExport,
  onDelete,
  onRestore,
}: {
  work: Work05F
  onClose: () => void
  notify: Notify
  onExport: (p: ExportPiece05F) => void
  onDelete: () => void
  onRestore: (v: WorkVersion05F) => void
}) {
  const { editor } = useLibrary05F()
  const [viewId, setViewId] = useState(work.currentId)
  const cur = curOf(work)
  const ver = work.versions.find((v) => v.id === viewId) ?? cur
  const viewer = work.role !== 'owner'
  const isCurrent = ver.id === work.currentId
  const editing = editor.workId === work.id
  const dChars = charsOf(ver.paragraphs) - charsOf(cur.paragraphs)
  const dImgs = ver.images.length - cur.images.length
  const from = `${short05(ver.title, 9)} · ${ver.label}`

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !document.querySelector('[role="dialog"]') && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const stash = async (kind: StashKind05F, payload: Parameters<typeof libraryActions05F.addStash>[1], what: string) => {
    const r = (await libraryActions05F.addStash(kind, payload, from, work.id))
    if (r === null || r === 'failed') return
    if (r === 'ok') notify(`已暂存${what} · 在「暂存内容」中可重新组合（暂存不是保存，也不是收藏）`)
    else if (r === 'dup') notify(`这个${what}已经在暂存中`, 'warn')
    else notify('暂存已满 30 项，请先在「暂存内容」中移除不需要的片段', 'warn')
  }
  const copyAll = async () => {
    const ok = await copyText05(exportText05(pieceOf(work, ver)))
    notify(ok ? `已复制 ${ver.label} 全文` : '复制失败：浏览器未允许访问剪贴板，请在「导出」中手动复制', ok ? 'ok' : 'warn')
  }
  const fav = async () => {
    const on = (await libraryActions05F.toggleFavorite(work.id))
    if (on === null) return
    notify(on ? '已收藏 · 收藏只是标记，不会复制作品' : '已取消收藏')
  }

  const restoreLabel = viewer ? '复制为我的草稿' : editing && editor.versionId === ver.id && !editor.dirty ? '在工作台继续编辑' : isCurrent ? '在工作台打开' : `恢复 ${ver.label} 到工作台`

  return (
    <aside className="p04-drawer" aria-label={`作品详情：${cur.title}`}>
      <header className="border-b border-[var(--line-2)] px-5 pb-3.5 pt-4">
        <div className="flex items-center gap-2">
          <PlatformBadge05F platform={work.platform} kind={work.kind} />
          <span className="text-[11.5px] text-[var(--faint)]">{work.campaign}</span>
          <button type="button" className="p04-star ml-auto" data-on={work.favorite} aria-pressed={work.favorite} aria-label={work.favorite ? '取消收藏' : '收藏'} title={work.favorite ? '取消收藏' : '收藏'} onClick={fav}>
            <Icon name="star" size={16} />
          </button>
          <button type="button" className="c05-icon-btn hover:bg-[var(--foam)]" aria-label="关闭详情" onClick={onClose}>
            <Icon name="x" size={17} />
          </button>
        </div>
        <h2 className="serif mt-2 text-[19px] font-bold leading-[1.45]">{cur.title}</h2>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-[var(--mute)]">
          <span className="flex items-center gap-1">
            <Icon name={viewer ? 'lock' : 'user'} size={12} />
            {work.owner}
            {viewer && ' · 只读共享'}
          </span>
          <span>生成 {when05(work.createdAt)}</span>
          <span>修改 {when05(work.versions[0].savedAt)}</span>
          <span>{work.versions.length} 个版本</span>
        </div>
      </header>

      <div className="p02-scroll min-h-0 flex-1 overflow-y-auto px-5 py-4">
        {viewer && (
          <div className="p04-lock mb-3.5">
            <Icon name="lock" size={15} className="mt-[2px] shrink-0" />
            <div>
              <b className="font-semibold">权限不足 · 仅可查看</b>：此作品由 {work.owner} 共享给你。你可以查看、复制、收藏和暂存片段；不能删除或覆盖原作，恢复会复制为你自己的新草稿。
            </div>
          </div>
        )}
        {editing && (
          <div className="p04-note mb-3.5 flex items-center gap-2">
            <Icon name="pen" size={13} className="shrink-0 text-[var(--tide)]" />
            <span>
              创作工作台正在编辑此作品（{editor.baseLabel}）{editor.dirty ? ' · 有未保存的修改' : ' · 已保存'}
            </span>
          </div>
        )}

        <section aria-label="版本">
          <div className="flex items-center justify-between">
            <span className="c05-meta">版本 · 点击切换查看</span>
            <span className="text-[11px] text-[var(--faint)]">● 当前版本</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5" role="tablist" aria-label="切换查看版本">
            {work.versions.map((v) => (
              <button key={v.id} type="button" role="tab" aria-selected={v.id === ver.id} className="p04-vchip" data-on={v.id === ver.id} data-cur={v.id === work.currentId} onClick={() => setViewId(v.id)}>
                {v.label}
              </button>
            ))}
          </div>
          <div className="mt-2.5 rounded-[9px] bg-[var(--paper)] px-3 py-2 text-[11.5px] leading-[1.7] text-[var(--mute)]">
            <div className="flex items-center gap-2">
              <span className="mono font-semibold text-[var(--ink)]">{ver.label}</span>
              <span className="p04-pill" data-tone={isCurrent ? 'real' : 'lock'}>
                {isCurrent ? '当前版本' : '历史版本'}
              </span>
              <span>{originLabel[ver.origin]}</span>
              <span className="ml-auto">
                {ver.author} · {when05(ver.savedAt)}
              </span>
            </div>
            <div className="mt-0.5">备注：{ver.note}</div>
            {!isCurrent && (
              <div className="mt-0.5 text-[var(--faint)]">
                相对当前 {cur.label}：{dChars === 0 ? '字数相同' : `${dChars > 0 ? '多' : '少'} ${Math.abs(dChars)} 字`}
                {dImgs !== 0 && ` · ${dImgs > 0 ? '多' : '少'} ${Math.abs(dImgs)} 张图`}
                {ver.title !== cur.title && ' · 标题不同'}
              </div>
            )}
          </div>
        </section>

        <section aria-label="完整内容" className="mt-4">
          <div className="p04-para flex items-start gap-2">
            <h3 className="serif min-w-0 flex-1 text-[16.5px] font-bold leading-[1.5]">{ver.title}</h3>
            <button type="button" className="p04-mini mt-0.5" onClick={() => stash('title', { text: ver.title }, '标题')}>
              <Icon name="plus" size={11} />
              暂存标题
            </button>
          </div>
          <div className="mt-2 space-y-1">
            {textOf(ver.paragraphs).map((t, i) => (
              <div key={i} className="p04-para relative rounded-[7px] py-1 pl-7 pr-1 transition-colors hover:bg-[var(--paper)]">
                <span className="mono absolute left-1 top-[7px] text-[10px] text-[var(--faint)]">{String(i + 1).padStart(2, '0')}</span>
                <p className="serif text-[13.5px] leading-[1.9] text-[#1b2d2c]">{t}</p>
                <div className="mt-0.5 flex justify-end">
                  <button type="button" className="p04-mini" onClick={() => stash('body', { text: t }, '正文段落')}>
                    <Icon name="plus" size={11} />
                    暂存这段
                  </button>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-x-2.5 text-[12.5px] text-[var(--tide)]">
            {ver.tags.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <div className="mt-2 text-[11px] text-[var(--faint)]">
            {charsOf(ver.paragraphs)} 字 · {ver.paragraphs.length} 段
          </div>
        </section>

        <section aria-label="配图" className="mt-4">
          <div className="c05-meta">配图 · {ver.images.length ? `${ver.images.length} 张` : '无'}</div>
          {ver.images.length ? (
            <div className="mt-2 grid grid-cols-3 gap-2.5">
              {ver.images.map((im, index) => (
                <figure key={`${im.id}-${index}`}>
                  <div className="aspect-[3/4] overflow-hidden rounded-[7px] border border-[var(--line)]">
                    <Art05F im={im} />
                  </div>
                  <figcaption className="mt-1 flex items-center justify-between gap-1 text-[11px]">
                    <span className={im.expired ? 'p04-warn' : 'text-[var(--mute)]'}>
                      {im.expired && <Icon name="info" size={11} />}
                      {im.label}
                    </span>
                    <button
                      type="button"
                      className="p04-mini"
                      disabled={im.expired}
                      title={im.expired ? '图片已过期，无法暂存' : '暂存这张图片'}
                      onClick={() => stash('image', { image: im }, '图片')}
                    >
                      <Icon name="plus" size={11} />
                      暂存
                    </button>
                  </figcaption>
                </figure>
              ))}
            </div>
          ) : (
            <div className="p04-slot mt-2 flex h-[64px] items-center justify-center gap-1.5">
              <Icon name="image" size={14} />
              此版本没有配图，可从暂存图片中组合
            </div>
          )}
          {ver.images.some((im) => im.expired) && (
            <p className="p04-msg" data-tone="warn">
              <Icon name="info" size={13} className="mt-[2px] shrink-0" />
              部分配图链接已过期（模拟失败状态）：无法预览、暂存或下载，需在创作工作台重新生成。
            </p>
          )}
        </section>
      </div>

      <footer className="border-t border-[var(--line-2)] bg-[var(--paper)] px-5 py-3">
        <div className="flex items-center gap-1.5">
          <button type="button" className="p04-act" onClick={copyAll}>
            <Icon name="copy" size={13} />
            复制
          </button>
          <button type="button" className="p04-act" onClick={() => onExport(pieceOf(work, ver))}>
            <Icon name="download" size={13} />
            导出
          </button>
          <button type="button" className="p04-act" data-danger="true" disabled={viewer} title={viewer ? '仅作者可删除' : '删除作品'} onClick={onDelete}>
            <Icon name="x" size={13} />
            删除
          </button>
          <button type="button" className="p02-btn ml-auto" onClick={() => onRestore(ver)}>
            <Icon name={viewer ? 'copy' : 'undo'} size={14} />
            {restoreLabel}
          </button>
        </div>
        <p className="mt-1.5 text-[11px] text-[var(--faint)]">
          {viewer ? '仅作者可删除或修改此作品。' : isCurrent ? '在工作台修改后保存，将追加为新版本。' : `恢复不会改动历史：保存后生成新版本，${ver.label} 仍保留。`}
        </p>
      </footer>
    </aside>
  )
}

import { serviceMode05F } from '../../shared/service05f'
import { useStorageNotices } from '../../shared/useStorageNotices'
import { useEffect, useMemo, useState } from 'react'
import Icon from '../../shared/Icon'
import { Mock05F, Modal05F } from './Dialogs05F'
import LibraryDrawer05F from './LibraryDrawer05F'
import { Art05F, DeleteWorkDialog05F, Empty05F, ExportDialog05F, LibToast05F, PlatformBadge05F, useGuard05F, useToast05F } from './LibraryParts05F'
import LibraryStash05F, { Composer05F, emptySel05F, type Sel05F } from './LibraryStash05F'
import Shell05F from './Shell05F'
import {
  STASH_LIMIT,
  charsOf,
  curOf,
  meta05,
  platformKinds05,
  seedWorks05F,
  short05,
  textOf,
  today05,
  when05,
  type ExportPiece05F,
  type LibImage05F,
  type Stash05F,
  type Work05F,
  type WorkVersion05F,
} from './library05f'
import { libraryActions05F, useLibrary05F, workOf05F } from './libraryStore05f'

type Tab = 'works' | 'stash' | 'fav'
type ImgF = 'all' | 'with' | 'none' | 'expired'
type Sort = 'updated' | 'created' | 'title' | 'versions'
type Dialog = { kind: 'delete'; id: string } | { kind: 'export'; piece: ExportPiece05F } | { kind: 'reset' } | null

const tabs: { id: Tab; label: string }[] = [
  { id: 'works', label: '历史作品' },
  { id: 'stash', label: '暂存内容' },
  { id: 'fav', label: '我的收藏' },
]
const updatedOf = (w: Work05F) => w.versions.reduce((m, v) => (v.savedAt > m ? v.savedAt : m), '')
const dayOf = (s: string) => when05(s).replace(/ \d{2}:\d{2}$/, '')
const imgState = (v: WorkVersion05F) => ({ n: v.images.length, expired: v.images.filter((i) => i.expired).length })

/** P04 作品库 — history, stash and favourites over the shared P01 ↔ P04 store (local mock data). */
export default function Library05F() {
  const lib = useLibrary05F()
  const { works, stash, editor } = lib
  const [tab, setTab] = useState<Tab>('works')
  const [q, setQ] = useState('')
  const [platform, setPlatform] = useState('all')
  const [imgF, setImgF] = useState<ImgF>('all')
  const [sort, setSort] = useState<Sort>('updated')
  const [view, setView] = useState<'grid' | 'list'>('grid')
  const [openId, setOpenId] = useState<string | null>(null)
  const [dialog, setDialog] = useState<Dialog>(null)
  const [sel, setSel] = useState<Sel05F>(emptySel05F)
  const [cPlatform, setCPlatform] = useState('小红书')
  const { toast, notify, clear } = useToast05F()
  useStorageNotices((message) => notify(message, 'warn'))
  const { guard, dialog: guardDialog } = useGuard05F()

  // P01 → P04: open the focused work once, and show messages addressed to this page.
  useEffect(() => {
    if (!lib.focusId) return
    setTab('works')
    setOpenId(lib.focusId)
    libraryActions05F.focus(null)
  }, [lib.focusId])
  useEffect(() => {
    if (lib.notice?.to !== 'library') return
    notify(lib.notice.text, lib.notice.tone)
    libraryActions05F.clearNotice()
  }, [lib.notice, notify])

  const open = tab === 'stash' ? undefined : workOf05F(works, openId)
  const favCount = works.filter((w) => w.favorite).length
  const filtersOn = q.trim() !== '' || platform !== 'all' || imgF !== 'all'
  const clearFilters = () => {
    setQ('')
    setPlatform('all')
    setImgF('all')
  }

  const list = useMemo(() => {
    const k = q.trim().toLowerCase()
    const out = works.filter((w) => {
      const v = curOf(w)
      const im = imgState(v)
      if (tab === 'fav' && !w.favorite) return false
      if (platform !== 'all' && w.platform !== platform) return false
      if (imgF === 'with' && im.n - im.expired === 0) return false
      if (imgF === 'none' && im.n > 0) return false
      if (imgF === 'expired' && im.expired === 0) return false
      if (k) {
        const hay = [v.title, ...textOf(v.paragraphs), ...v.tags, w.campaign, w.platform, w.kind, w.owner].join(' ').toLowerCase()
        if (!hay.includes(k)) return false
      }
      return true
    })
    const by: Record<Sort, (a: Work05F, b: Work05F) => number> = {
      updated: (a, b) => updatedOf(b).localeCompare(updatedOf(a)),
      created: (a, b) => b.createdAt.localeCompare(a.createdAt),
      title: (a, b) => curOf(a).title.localeCompare(curOf(b).title, 'zh-CN'),
      versions: (a, b) => b.versions.length - a.versions.length || updatedOf(b).localeCompare(updatedOf(a)),
    }
    return out.sort(by[sort])
  }, [works, tab, q, platform, imgF, sort])

  const fav = async (w: Work05F) => {
    const on = (await libraryActions05F.toggleFavorite(w.id))
    if (on === null) return
    notify(on ? `已收藏「${short05(curOf(w).title, 10)}」· 在「我的收藏」中查看` : `已取消收藏「${short05(curOf(w).title, 10)}」`)
  }
  const restore = (w: Work05F, v: WorkVersion05F) => {
    const viewer = w.role !== 'owner'
    const target = `「${short05(v.title, 10)}」${v.label}`
    guard(target, viewer ? '复制' : '恢复', async (saved) => {
      if (!(await libraryActions05F.restore(w.id, v.id, viewer))) return
      // Saving first into this same work appends a version, so v is no longer its current version.
      const isCurrent = v.id === w.currentId && saved?.work.id !== w.id
      const tail = viewer ? ' · 这是你的新草稿，原作不受影响' : isCurrent ? '' : ` · 保存后生成新版本，${v.label} 保留`
      libraryActions05F.notify('create', `已${viewer ? '复制' : '载入'}${target}到创作工作台${tail}${saved ? ` · 原内容已存为 ${saved.version.label}` : ''}`)
      window.location.hash = '#/fusion'
    })
  }
  const byId = (id: string) => stash.find((s) => s.id === id)
  const composition = () => ({
    title: byId(sel.title ?? '')?.text ?? '',
    bodies: sel.bodies.map((id) => byId(id)?.text ?? '').filter(Boolean),
    images: sel.images.map((id) => byId(id)?.image).filter((im): im is LibImage05F => !!im),
    platform: cPlatform,
  })
  const openComposition = () =>
    guard('组合内容', '打开', async (saved) => {
      if (!(await libraryActions05F.openComposition(composition()))) return
      setSel(emptySel05F)
      libraryActions05F.notify('create', `已将组合内容打开到创作工作台 · 尚未保存${saved ? ` · 原内容已存为 ${saved.version.label}` : ''}`)
      window.location.hash = '#/fusion'
    })
  const saveComposition = async () => {
    const w = (await libraryActions05F.saveComposition(composition()))
    if (!w) return
    setSel(emptySel05F)
    setTab('works')
    clearFilters()
    setOpenId(w.id)
    notify(`已保存为新作品「${short05(curOf(w).title, 10)}」v1 · 已加入历史作品`)
  }

  const counts: Record<Tab, number> = { works: works.length, stash: stash.length, fav: favCount }
  const kinds = { title: 0, body: 0, image: 0 } as Record<Stash05F['kind'], number>
  stash.forEach((s) => kinds[s.kind]++)

  return (
    <Shell05F
      active="library"
      crumbs={['作品库', tabs.find((t) => t.id === tab)!.label]}
      status={
        <span className="c05-status">
          <span className="c05-dot" />
          {serviceMode05F ? '登录后保存到服务端' : '本标签页临时保存'}
        </span>
      }
      actions={
        <a href="#/fusion" className="c05-outline">
          <Icon name="pen" size={14} />
          返回创作
        </a>
      }
    >
      <div className="p02-root relative flex h-full flex-col">
        <div className="flex items-end gap-4 px-6 pb-1 pt-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <h1 className="serif text-[22px] font-bold leading-tight">作品库</h1>
              <span className="c05-meta">04 / LIBRARY</span>
              <Mock05F />
            </div>
            <p className="mt-1 text-[12.5px] text-[var(--mute)]">历史作品按版本保存，可查看与恢复；标题、正文、图片可分别暂存后重新组合；收藏只是给作品加标记。</p>
          </div>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full border border-[#efd9a3] bg-[#fbf1d8] px-2.5 py-1 text-[11.5px] text-[#7a5410]">
              <Icon name="info" size={13} />
              {serviceMode05F ? '账户数据保存在服务端；访客仅临时保存' : '原型临时保存：刷新保留，关闭标签页即清除'}
            </span>
            <button type="button" className="c05-ghost p04-hbtn" onClick={() => setDialog({ kind: 'reset' })}>
              <Icon name="refresh" size={14} />
              重置示例数据
            </button>
          </div>
        </div>

        <div className="flex items-center gap-6 border-b border-[var(--line)] px-6">
          <div role="tablist" aria-label="作品库分区" className="flex gap-6">
            {tabs.map((t) => (
              <button key={t.id} type="button" role="tab" aria-selected={tab === t.id} className="p04-tab" data-on={tab === t.id} onClick={() => setTab(t.id)}>
                {t.id === 'fav' && <Icon name="star" size={14} />}
                {t.label}
                <span className="p04-count">{counts[t.id]}</span>
              </button>
            ))}
          </div>
          {tab === 'stash' ? (
            <span className="ml-auto text-[12px] text-[var(--mute)]">
              标题 {kinds.title} · 正文 {kinds.body} · 图片 {kinds.image} · 共 {stash.length} / {STASH_LIMIT}
            </span>
          ) : (
            <div className="ml-auto flex items-center gap-2 py-2">
              <div className="p04-search">
                <Icon name="search" size={14} />
                <input className="p02-input" type="search" placeholder="搜索标题、正文、标签、活动" aria-label="搜索作品" value={q} onChange={(e) => setQ(e.target.value)} />
                {q && (
                  <button type="button" className="p04-clear" aria-label="清除搜索" onClick={() => setQ('')}>
                    <Icon name="x" size={12} />
                  </button>
                )}
              </div>
              <select className="p02-select" aria-label="平台筛选" value={platform} onChange={(e) => setPlatform(e.target.value)}>
                <option value="all">全部平台</option>
                {Object.keys(platformKinds05).map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
              <select className="p02-select" aria-label="配图筛选" value={imgF} onChange={(e) => setImgF(e.target.value as ImgF)}>
                <option value="all">全部配图</option>
                <option value="with">有可用配图</option>
                <option value="none">无配图</option>
                <option value="expired">含过期图片</option>
              </select>
              <select className="p02-select" aria-label="排序" value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                <option value="updated">最近修改</option>
                <option value="created">最近生成</option>
                <option value="title">标题排序</option>
                <option value="versions">版本最多</option>
              </select>
              <div className="p02-seg" role="group" aria-label="视图">
                <button type="button" className="p02-seg-btn" data-on={view === 'grid'} aria-pressed={view === 'grid'} onClick={() => setView('grid')}>
                  <Icon name="grid" size={13} />
                  卡片
                </button>
                <button type="button" className="p02-seg-btn" data-on={view === 'list'} aria-pressed={view === 'list'} onClick={() => setView('list')}>
                  <Icon name="sliders" size={13} />
                  列表
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="relative flex min-h-0 flex-1">
          {tab === 'stash' ? (
            <div className="min-w-0 flex-1 px-6 py-4">
              <LibraryStash05F stash={stash} sel={sel} onSel={setSel} notify={notify} />
            </div>
          ) : (
            <div className="p02-scroll min-w-0 flex-1 overflow-y-auto px-6 py-4" style={open ? { paddingRight: 184 } : undefined}>
              {tab === 'works' && works.length === 0 ? (
                <Empty05F icon="folder" title="作品库还是空的" text="在创作工作台点「保存到作品库」，或在「暂存内容」中组合后直接保存，作品会出现在这里。">
                  <a href="#/fusion" className="p02-btn">
                    去创作
                  </a>
                  <button type="button" className="p04-act" onClick={() => setDialog({ kind: 'reset' })}>
                    恢复示例数据
                  </button>
                </Empty05F>
              ) : tab === 'fav' && favCount === 0 ? (
                <Empty05F icon="star" title="还没有收藏的作品" text="在作品卡片或详情中点星标即可收藏。收藏只是标记，不会复制作品；取消收藏也不会删除作品。">
                  <button type="button" className="p04-act" onClick={() => setTab('works')}>
                    浏览历史作品
                  </button>
                </Empty05F>
              ) : list.length === 0 ? (
                <Empty05F icon="search" title="没有符合条件的作品" text={`当前筛选：${[q.trim() && `「${q.trim()}」`, platform !== 'all' && platform, imgF !== 'all' && { with: '有可用配图', none: '无配图', expired: '含过期图片' }[imgF]].filter(Boolean).join(' · ')}`}>
                  <button type="button" className="p02-btn" onClick={clearFilters}>
                    清除筛选
                  </button>
                </Empty05F>
              ) : (
                <>
                  <div className="mb-3 flex items-center gap-2 text-[12px] text-[var(--mute)]">
                    <span>
                      {tab === 'fav' ? '收藏' : '共'} <b className="mono font-medium text-[var(--ink)]">{list.length}</b> 件作品
                      {filtersOn && ` · 已筛选（全部 ${tab === 'fav' ? favCount : works.length}）`}
                    </span>
                    {filtersOn && (
                      <button type="button" className="cursor-pointer text-[var(--tide)] hover:underline" onClick={clearFilters}>
                        清除筛选
                      </button>
                    )}
                    <span className="ml-auto text-[11.5px] text-[var(--faint)]">点击作品查看完整内容与版本</span>
                  </div>
                  {view === 'grid' ? (
                    <div className="grid grid-cols-3 gap-3.5">
                      {list.map((w) => (
                        <WorkCard key={w.id} w={w} q={q} on={w.id === openId} editing={editor.workId === w.id} onOpen={() => setOpenId(w.id)} onFav={() => fav(w)} />
                      ))}
                    </div>
                  ) : (
                    <div className="overflow-hidden rounded-[12px] border border-[var(--line)] bg-white">
                      <div className="p04-row !py-2 text-[11px] text-[var(--faint)] hover:!bg-transparent">
                        <span />
                        <span>作品</span>
                        <span>平台</span>
                        <span>版本</span>
                        <span>配图</span>
                        <span>修改 / 生成</span>
                        <span />
                      </div>
                      {list.map((w) => (
                        <WorkRow key={w.id} w={w} q={q} on={w.id === openId} onOpen={() => setOpenId(w.id)} onFav={() => fav(w)} />
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          <aside className="w-[316px] shrink-0 border-l border-[var(--line)] bg-[var(--foam)]">
            {tab === 'stash' ? (
              <Composer05F stash={stash} sel={sel} platform={cPlatform} onPlatform={setCPlatform} onClear={() => setSel(emptySel05F)} onOpen={openComposition} onSave={saveComposition} />
            ) : (
              <SidePanel05F works={works} stashCount={stash.length} onOpenWork={(id) => setOpenId(id)} notify={notify} />
            )}
          </aside>

          {open && (
            <LibraryDrawer05F
              key={open.id}
              work={open}
              notify={notify}
              onClose={() => setOpenId(null)}
              onExport={(piece) => setDialog({ kind: 'export', piece })}
              onDelete={() => setDialog({ kind: 'delete', id: open.id })}
              onRestore={(v) => restore(open, v)}
            />
          )}

          <LibToast05F toast={toast} onClose={clear} className="bottom-5 left-1/2 w-[560px] -translate-x-1/2" />
        </div>

        {dialog?.kind === 'export' && <ExportDialog05F allowZip piece={dialog.piece} notify={notify} onClose={() => setDialog(null)} />}
        {dialog?.kind === 'delete' &&
          (() => {
            const w = workOf05F(works, dialog.id)
            if (!w) return null
            return (
              <DeleteWorkDialog05F
                work={w}
                onClose={() => {
                  setDialog(null)
                  notify('已取消删除，作品保持不变')
                }}
                onConfirm={async () => {
                  if (!(await libraryActions05F.removeWork(w.id))) return
                  setDialog(null)
                  setOpenId(null)
                  notify(`已删除「${short05(curOf(w).title, 10)}」· 暂存片段已保留`)
                }}
              />
            )
          })()}
        {dialog?.kind === 'reset' && (
          <Modal05F
            title="重置示例数据？"
            width={460}
            onClose={() => setDialog(null)}
            footer={
              <>
                <button type="button" className="c05-ghost p04-hbtn ml-auto" onClick={() => setDialog(null)}>
                  取消
                </button>
                <button
                  type="button"
                  className="p02-btn"
                  onClick={async () => {
                    if (!(await libraryActions05F.reset())) return
                    setDialog(null)
                    setOpenId(null)
                    setSel(emptySel05F)
                    clearFilters()
                    notify('已恢复初始示例数据')
                  }}
                >
                  重置
                </button>
              </>
            }
          >
            <p className="text-[12.5px] leading-[1.75] text-[var(--mute)]">
              {serviceMode05F ? '将清空当前账户的作品、收藏、暂存和编辑器；此操作会写入服务端，请确认已导出所需内容。服务端审计历史仍保留。' : <>将清除本标签页中的作品、版本、收藏、暂存以及创作工作台中未保存的内容，恢复为 {seedWorks05F.length} 件初始示例作品。此操作只影响本地原型数据。</>}
            </p>
          </Modal05F>
        )}
        {guardDialog}
      </div>
    </Shell05F>
  )
}

function Hl({ text, q, clip }: { text: string; q: string; clip?: boolean }) {
  const k = q.trim()
  const i = k ? text.toLowerCase().indexOf(k.toLowerCase()) : -1
  if (i < 0) return <>{text}</>
  const start = clip && i > 36 ? i - 14 : 0
  return (
    <>
      {start > 0 && '…'}
      {text.slice(start, i)}
      <mark className="p04-hl">{text.slice(i, i + k.length)}</mark>
      {text.slice(i + k.length)}
    </>
  )
}

function Star({ w, onFav }: { w: Work05F; onFav: () => void }) {
  return (
    <button
      type="button"
      className="p04-star p04-above"
      data-on={w.favorite}
      aria-pressed={w.favorite}
      aria-label={w.favorite ? `取消收藏：${curOf(w).title}` : `收藏：${curOf(w).title}`}
      title={w.favorite ? '取消收藏' : '收藏'}
      onClick={onFav}
    >
      <Icon name="star" size={15} />
    </button>
  )
}

function ImgInfo({ v }: { v: WorkVersion05F }) {
  const im = imgState(v)
  if (!im.n) return <span className="whitespace-nowrap">无配图</span>
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 whitespace-nowrap ${im.expired ? 'p04-warn' : ''}`}>
      {im.expired ? <Icon name="info" size={11} /> : <Icon name="image" size={11} />}
      {im.expired ? `${im.expired} 张已过期` : `${im.n} 张配图`}
    </span>
  )
}

function WorkCard({ w, q, on, editing, onOpen, onFav }: { w: Work05F; q: string; on: boolean; editing: boolean; onOpen: () => void; onFav: () => void }) {
  const v = curOf(w)
  const imgs = v.images.slice(0, 3)
  return (
    <article className="p04-card" data-on={on}>
      <button type="button" className="p04-hit" aria-label={`查看详情：${v.title}`} onClick={onOpen} />
      <div className="p04-thumbs pointer-events-none" style={{ gridTemplateColumns: `repeat(${Math.max(1, imgs.length)}, 1fr)` }}>
        {imgs.length ? (
          imgs.map((im, index) => (
            <div key={`${im.id}-${index}`} className="overflow-hidden">
              <Art05F im={im} />
            </div>
          ))
        ) : (
          <div className="p04-noimg p02-hatch">
            <Icon name="image" size={14} />
            无配图
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col px-3.5 pb-3 pt-2.5">
        <div className="flex items-center gap-1.5">
          <span className="pointer-events-none flex items-center gap-1.5">
            <PlatformBadge05F platform={w.platform} kind={w.kind} />
            <span className="p04-ver">
              {v.label} · {w.versions.length} 版
            </span>
          </span>
          <span className="ml-auto">
            <Star w={w} onFav={onFav} />
          </span>
        </div>
        <div className="pointer-events-none">
          <h3 className="serif mt-2 line-clamp-2 text-[15px] font-bold leading-[1.5]">
            <Hl text={v.title} q={q} />
          </h3>
          <p className="mt-1 line-clamp-2 text-[12px] leading-[1.65] text-[var(--mute)]">
            <Hl text={textOf(v.paragraphs).join('')} q={q} clip />
          </p>
        </div>
        <div className="pointer-events-none mt-auto flex items-center gap-2.5 border-t border-dashed border-[var(--line)] pt-2 text-[11px] text-[var(--faint)]" style={{ marginTop: 10 }}>
          <span className="min-w-0 truncate" title={`修改 ${updatedOf(w)} · 生成 ${w.createdAt}`}>
            修改 {when05(updatedOf(w))} · 生成 {dayOf(w.createdAt)}
          </span>
          <ImgInfo v={v} />
          <span className="ml-auto flex shrink-0 items-center gap-1 whitespace-nowrap">
            {w.role !== 'owner' ? (
              <>
                <Icon name="lock" size={11} />
                {w.owner.split(' ')[0]} · 只读
              </>
            ) : editing ? (
              <span className="text-[var(--tide)]">编辑中</span>
            ) : null}
          </span>
        </div>
      </div>
    </article>
  )
}

function WorkRow({ w, q, on, onOpen, onFav }: { w: Work05F; q: string; on: boolean; onOpen: () => void; onFav: () => void }) {
  const v = curOf(w)
  const first = v.images[0]
  return (
    <div className="p04-row" data-on={on}>
      <button type="button" className="p04-hit !rounded-none" aria-label={`查看详情：${v.title}`} onClick={onOpen} />
      <div className="pointer-events-none h-[60px] w-[45px] overflow-hidden rounded-[5px] border border-[var(--line)]">
        {first ? (
          <Art05F im={first} />
        ) : (
          <div className="p02-hatch flex size-full items-center justify-center text-[var(--faint)]">
            <Icon name="image" size={13} />
          </div>
        )}
      </div>
      <div className="pointer-events-none min-w-0">
        <div className="serif truncate text-[13.5px] font-bold">
          <Hl text={v.title} q={q} />
        </div>
        <div className="mt-0.5 truncate text-[11.5px] text-[var(--mute)]">
          <Hl text={textOf(v.paragraphs).join('')} q={q} clip />
        </div>
        <div className="mt-0.5 text-[10.5px] text-[var(--faint)]">
          {w.campaign} · {charsOf(v.paragraphs)} 字{w.role !== 'owner' && ` · ${w.owner.split(' ')[0]} 共享 · 只读`}
        </div>
      </div>
      <span className="pointer-events-none">
        <PlatformBadge05F platform={w.platform} />
      </span>
      <span className="pointer-events-none">
        <span className="p04-ver">
          {v.label} · {w.versions.length} 版
        </span>
      </span>
      <span className="pointer-events-none text-[11.5px] text-[var(--mute)]">
        <ImgInfo v={v} />
      </span>
      <span className="pointer-events-none text-[11px] leading-[1.5] text-[var(--mute)]">
        {when05(updatedOf(w))}
        <br />
        <span className="text-[var(--faint)]">生成 {dayOf(w.createdAt)}</span>
      </span>
      <Star w={w} onFav={onFav} />
    </div>
  )
}

/** Right column on history / favourites: the P01 editor state, library stats and what each kind of save means. */
function SidePanel05F({ works, stashCount, onOpenWork, notify }: { works: Work05F[]; stashCount: number; onOpenWork: (id: string) => void; notify: (t: string, tone?: 'ok' | 'warn') => void }) {
  const { editor } = useLibrary05F()
  const versions = works.reduce((n, w) => n + w.versions.length, 0)
  const favs = works.filter((w) => w.favorite).length
  const per = Object.keys(platformKinds05).map((p) => ({ p, n: works.filter((w) => w.platform === p).length }))
  const maxN = Math.max(1, ...per.map((x) => x.n))
  const save = async () => {
    const r = (await libraryActions05F.saveEditor())
    if (r) notify(r.created ? `已保存为新作品「${short05(r.version.title, 10)}」v1` : `已保存到作品库 · ${r.version.label}`)
  }
  const today = works.filter((w) => updatedOf(w).startsWith(today05())).length
  return (
    <div className="p02-scroll flex h-full flex-col gap-3.5 overflow-y-auto px-5 py-4">
      <section>
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="serif text-[15px] font-semibold">创作工作台</h2>
          <span className="c05-meta">P01 · 当前</span>
        </div>
        <div className="c05-card p-3.5">
          <span className={`c05-status ${editor.dirty ? 'p04-dirty' : ''}`}>
            <span className="c05-dot" />
            {editor.dirty ? '未保存到作品库' : `已保存 · ${editor.baseLabel} · ${when05(editor.savedAt ?? '')}`}
          </span>
          <div className="mt-2.5 flex items-center gap-1.5">
            <PlatformBadge05F platform={editor.platform} kind={editor.kind} />
          </div>
          <div className="serif mt-1.5 line-clamp-2 text-[14px] font-bold leading-[1.5]">{editor.title || '（无标题）'}</div>
          <div className="mt-1 text-[11.5px] leading-[1.6] text-[var(--mute)]">
            {editor.dirty ? editor.reason || '有未保存的修改' : `${charsOf(editor.paragraphs)} 字 · ${editor.images.length} 张配图`}
          </div>
          <div className="mt-3 flex gap-1.5">
            <a href="#/fusion" className="p04-act flex-1">
              <Icon name="pen" size={13} />
              继续编辑
            </a>
            {editor.dirty ? (
              <button type="button" className="p02-btn flex-1 justify-center" onClick={save}>
                <Icon name="save" size={13} />
                保存到作品库
              </button>
            ) : (
              editor.workId && (
                <button type="button" className="p04-act flex-1" onClick={() => onOpenWork(editor.workId!)}>
                  <Icon name="eye" size={13} />
                  查看作品
                </button>
              )
            )}
          </div>
        </div>
      </section>

      <section>
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="serif text-[15px] font-semibold">作品概况</h2>
          <span className="c05-meta">今日修改 {today}</span>
        </div>
        <div className="grid grid-cols-4 gap-1.5">
          {[
            ['作品', works.length],
            ['版本', versions],
            ['收藏', favs],
            ['暂存', stashCount],
          ].map(([k, n]) => (
            <div key={k} className="rounded-[9px] border border-[var(--line)] bg-white px-2 py-2 text-center">
              <div className="serif text-[20px] font-bold leading-none text-[var(--tide)]">{n}</div>
              <div className="mt-1 text-[11px] text-[var(--mute)]">{k}</div>
            </div>
          ))}
        </div>
        <div className="mt-2.5 space-y-1.5">
          {per.map(({ p, n }) => (
            <div key={p} className="flex items-center gap-2 text-[11.5px]">
              <span className="w-[46px] text-[var(--mute)]">{meta05(p).short}</span>
              <div className="h-[6px] flex-1 overflow-hidden rounded-full bg-[var(--line-2)]">
                <div className="h-full rounded-full" style={{ width: `${(n / maxN) * 100}%`, background: meta05(p).color }} />
              </div>
              <span className="mono w-4 text-right text-[11px] text-[var(--mute)]">{n}</span>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="serif mb-2 text-[15px] font-semibold">三种保存，互不替代</h2>
        <ul className="space-y-2 text-[11.5px] leading-[1.6] text-[var(--mute)]">
          <li className="flex gap-2">
            <Icon name="history" size={14} className="mt-[2px] shrink-0 text-[var(--tide)]" />
            <span>
              <b className="font-medium text-[var(--ink)]">历史保存</b>：在工作台点「保存到作品库」，每次保存追加一个版本，可查看与恢复。
            </span>
          </li>
          <li className="flex gap-2">
            <Icon name="layers" size={14} className="mt-[2px] shrink-0 text-[var(--tide)]" />
            <span>
              <b className="font-medium text-[var(--ink)]">暂存</b>：单独留下标题、正文段落或图片，用来重新组合，不算作品。
            </span>
          </li>
          <li className="flex gap-2">
            <Icon name="star" size={14} className="mt-[2px] shrink-0 text-[#b8862a]" />
            <span>
              <b className="font-medium text-[var(--ink)]">收藏</b>：给已保存的作品加星标，方便查找，不复制内容。
            </span>
          </li>
        </ul>
      </section>

      <p className="mt-auto rounded-[9px] border border-dashed border-[var(--line)] px-3 py-2.5 text-[11px] leading-[1.65] text-[var(--faint)]">
        <Icon name="database" size={12} className="mr-1 inline align-[-2px]" />
        {serviceMode05F ? '账户数据持久保存到服务端；访客草稿不自动合并。修改失败时保留原状态，历史版本受保护。' : '数据仅存于本标签页（sessionStorage），刷新后保留，关闭标签页或重置即清除；不是永久保存，未连接数据库。'}
      </p>
    </div>
  )
}

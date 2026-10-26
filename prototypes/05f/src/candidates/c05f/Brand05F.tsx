import {demoPresentation05F} from './demoAccount05f'
import { serviceMode05F } from '../../shared/service05f'
import { useAccount05F } from './accountStore05f'
import { useStorageNotices } from '../../shared/useStorageNotices'
import { useEffect, useMemo, useState } from 'react'
import Icon, { type IconName } from '../../shared/Icon'
import { brand as shop, user } from '../../shared/content'
import { BrandFormDialog05F, BrandMark05F, DeleteBrandDialog05F, Portrait05F, Profile05F, UsePanel05F, roleLabel, viewerTip } from './BrandParts05F'
import { Refs05F, useAnalysis05F } from './BrandRefs05F'
import { PublishDialog05F, StyleTab05F, Versions05F } from './BrandStyle05F'
import Shell05F from './Shell05F'
import { brandActions05F, useBrandStore05F } from './brandStore05f'
import { BRAND_QUOTA, currentOf, includedPieces, md05, nextLabel } from './brand05f'
import './analytics05f.css'
import './brand05f.css'

type Tab = 'profile' | 'refs' | 'style' | 'versions'
type Dialog = { kind: 'create' } | { kind: 'edit' } | { kind: 'delete' } | { kind: 'publish' } | null
type Toast = { id: number; text: string; tone: 'ok' | 'warn' }

/** The first visit shows a short loading skeleton (simulated fetch); later visits render at once. */
let loadedOnce = false

/** P03 品牌中心 inside the 05F shell: brand list · profile / references / rules / versions · portrait + 用于创作. */
export default function Brand05F() {
  const account = useAccount05F()
  const quota = account.server && account.tier !== 'guest' ? account.server.plan.brands : BRAND_QUOTA
  const { brands, selectedId, brief } = useBrandStore05F()
  const bd = brands.find((x) => x.id === selectedId) ?? brands[0] ?? null
  const [tab, setTab] = useState<Tab>('profile')
  const [viewId, setViewId] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const [dialog, setDialog] = useState<Dialog>(null)
  const [toast, setToast] = useState<Toast | null>(null)
  const [failNext, setFailNext] = useState(false)
  const [loading, setLoading] = useState(!loadedOnce)
  const ai = useAnalysis05F()

  useEffect(() => {
    if (!loading) return
    const t = window.setTimeout(() => {
      loadedOnce = true
      setLoading(false)
    }, 700)
    return () => window.clearTimeout(t)
  }, [loading])
  useEffect(() => {
    if (!toast) return
    const t = window.setTimeout(() => setToast(null), 4200)
    return () => window.clearTimeout(t)
  }, [toast])
  useEffect(() => setViewId(null), [bd?.id])

  const notify = (text: string, tone: 'ok' | 'warn' = 'ok') => setToast({ id: Date.now(), text, tone })
  useStorageNotices((message) => notify(message, 'warn'))
  const run = ai.run && bd && ai.run.brandId === bd.id ? ai.run : null
  const list = useMemo(() => {
    const k = q.trim().toLowerCase()
    return k ? brands.filter((x) => `${x.name}${x.kind}${x.positioning}`.toLowerCase().includes(k)) : brands
  }, [brands, q])
  const full = brands.length >= quota
  const canEdit = bd?.role === 'owner'
  const linked = !!bd && brief?.brandId === bd.id
  const deleteBlock = !bd ? '' : bd.role !== 'owner' ? `仅 ${bd.owner} 可删除共享品牌` : bd.kind === '主品牌' ? '主品牌为店铺默认品牌，不能删除，可编辑档案' : ''

  const go = (t: Tab) => {
    setTab(t)
    if (t !== 'style') setViewId(null)
  }
  const pick = async (id: string) => {
    if ((await brandActions05F.select(id)) === null) return
    if (ai.run?.phase !== 'running') ai.reset()
  }
  const upgrade = () => notify('升级为本地演示：原型不连接支付，团队版可管理 20 个品牌档案', 'warn')

  const tabs: { id: Tab; label: string; icon: IconName; badge?: string; dot?: boolean }[] = bd
    ? [
        { id: 'profile', label: '品牌档案', icon: 'user' },
        { id: 'refs', label: '参考文案', icon: 'fileText', badge: String(bd.files.length) },
        { id: 'style', label: '风格规则', icon: 'palette', dot: !!bd.draft },
        { id: 'versions', label: '版本记录', icon: 'history', badge: String(bd.versions.length) },
      ]
    : []
  const tabHint: Record<Tab, string> = {
    profile: '档案字段会作为品牌背景提供给文案生成',
    refs: 'TXT / MD 本地读取 · Word / PDF 模拟解析',
    style: bd?.draft && !viewId ? `${nextLabel(bd)} 草稿确认前不影响创作` : '规则会约束生成文案的语气与用词',
    versions: '每次确认都会保留一个版本',
  }

  return (
    <Shell05F
      active="brand"
      crumbs={['品牌中心', shop.shop, bd?.name ?? '品牌档案']}
      status={
        <span className="c05-status">
          <Icon name="lock" size={12} />
          {serviceMode05F ? '账户档案 · 规则分析为本地模拟' : '本地模拟 · 未连接 DeepSeek、混元与数据库'}
        </span>
      }
    >
      <div className="p02-root p03-root relative flex h-full flex-col px-[22px] pb-4 pt-[15px]">
        {/* title row */}
        <div className="flex h-[40px] shrink-0 items-center gap-4">
          <div className="flex items-baseline gap-2.5">
            <h1 className="serif text-[25px] font-bold leading-none tracking-[0.01em]">品牌中心</h1>
            <span className="c05-meta">03 / BRAND</span>
          </div>
          <span className="p02-mock">{serviceMode05F ? '账户数据' : '模拟数据'}</span>
          <span className="text-[12px] text-[var(--faint)]">管理品牌档案，让 AI 学会每个品牌的说话方式</span>
          <div className="ml-auto flex items-center gap-2">
            <span className="flex items-center gap-1.5 text-[12px] text-[var(--mute)]">
              <Icon name="crown" size={13} className="text-[#b98a2c]" />
              {user.plan} · 已用 <b className="mono text-[var(--ink)]">{brands.length}</b> 个 / 共 {quota} 个
            </span>
            <button type="button" className="p02-btn" disabled={full || loading} title={full ? `${user.plan}最多 ${quota} 个品牌档案` : undefined} onClick={() => setDialog({ kind: 'create' })}>
              <Icon name="plus" size={15} />
              {full ? '已达上限' : '新建品牌'}
            </button>
          </div>
        </div>

        <div className="mt-3 flex min-h-0 flex-1 gap-3">
          {/* brand list */}
          <aside className="c05-card flex w-[256px] shrink-0 flex-col" aria-label="品牌列表">
            <div className="flex items-center gap-2 px-3.5 pb-2 pt-3">
              <h2 className="serif text-[15px] font-semibold">品牌档案</h2>
              <span className="mono text-[11.5px] text-[var(--faint)]">
                {brands.length}/{quota}
              </span>
            </div>
            <div className="relative px-3.5">
              <Icon name="search" size={14} className="pointer-events-none absolute left-[23px] top-1/2 -translate-y-1/2 text-[var(--faint)]" />
              <input className="p02-input p03-search" placeholder="搜索品牌" aria-label="搜索品牌" value={q} onChange={(e) => setQ(e.target.value)} />
            </div>
            <ul className="p02-scroll mt-2 min-h-0 flex-1 overflow-y-auto px-2" aria-label="品牌">
              {loading &&
                [0, 1, 2].map((i) => (
                  <li key={i} className="flex items-center gap-2.5 px-2 py-2.5" aria-hidden="true">
                    <span className="p03-skel size-9 rounded-[9px]" />
                    <span className="flex-1">
                      <span className="p03-skel block h-3 w-24 rounded" />
                      <span className="p03-skel mt-1.5 block h-2.5 w-16 rounded" />
                    </span>
                  </li>
                ))}
              {!loading &&
                list.map((x) => {
                  const on = x.id === bd?.id
                  const cur = currentOf(x)
                  return (
                    <li key={x.id}>
                      <button type="button" className="p03-item" data-on={on} aria-current={on ? 'true' : undefined} onClick={() => pick(x.id)}>
                        <BrandMark05F bd={x} size={36} />
                        <span className="min-w-0 flex-1 text-left">
                          <span className="block truncate text-[13.5px] font-medium">{x.name}</span>
                          <span className="mt-0.5 block truncate text-[11.5px] text-[var(--faint)]">
                            {x.kind} · {cur ? `风格 ${cur.label}` : '未建立风格'}
                          </span>
                        </span>
                        <span className="flex shrink-0 flex-col items-end gap-1">
                          {x.role === 'viewer' ? (
                            <span className="p03-state" data-s="lock" title="共享品牌 · 只读">
                              <Icon name="lock" size={10} />
                              只读
                            </span>
                          ) : x.draft ? (
                            <span className="p03-state" data-s="draft">
                              草稿
                            </span>
                          ) : !cur ? (
                            <span className="p03-state" data-s="todo">
                              待完善
                            </span>
                          ) : null}
                          {brief?.brandId === x.id && (
                            <span className="text-[var(--tide)]" title={`P01 使用中 · ${brief.version}`}>
                              <Icon name="pen" size={12} />
                            </span>
                          )}
                        </span>
                      </button>
                    </li>
                  )
                })}
              {!loading && !list.length && (
                <li className="px-3 py-8 text-center text-[12px] text-[var(--faint)]">{brands.length ? `没有匹配「${q.trim()}」的品牌` : '还没有品牌档案'}</li>
              )}
            </ul>
            <div className="border-t border-[var(--line-2)] px-3.5 pb-3 pt-2.5">
              <div className="flex items-center justify-between text-[12px]">
                <span className="text-[var(--mute)]">{user.plan} · 品牌额度</span>
                <span className="mono">
                  <b>{brands.length}</b>/{quota}
                </span>
              </div>
              <div className="mt-1.5 flex gap-1" aria-hidden="true">
                {Array.from({ length: BRAND_QUOTA }, (_, i) => (
                  <span key={i} className={`h-[5px] flex-1 rounded-full ${i < brands.length ? (full ? 'bg-[var(--sand)]' : 'bg-[var(--tide)]') : 'bg-[var(--line-2)]'}`} />
                ))}
              </div>
              <p className="mt-1.5 text-[11.5px] leading-[17px] text-[var(--faint)]">
                {full ? '已达专业版上限，' : `还可创建 ${quota - brands.length} 个，`}
                {demoPresentation05F ? <a href="#/fusion/plans" className="font-medium text-[var(--tide)] hover:underline">查看演示方案</a> : <button type="button" className="font-medium text-[var(--tide)] hover:underline" onClick={upgrade}>
                  升级团队版
                </button>}
                可管理更多品牌
              </p>
            </div>
          </aside>

          {loading ? (
            <div className="flex min-w-0 flex-1 gap-3" aria-busy="true" aria-label="正在加载品牌档案">
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <div className="p03-skel h-[104px] rounded-[14px]" />
                <div className="p03-skel h-[38px] w-[420px] rounded-[8px]" />
                <div className="p03-skel flex-1 rounded-[12px]" />
              </div>
              <div className="flex w-[316px] shrink-0 flex-col gap-3">
                <div className="p03-skel flex-1 rounded-[12px]" />
                <div className="p03-skel h-[190px] rounded-[12px]" />
              </div>
              <span className="sr-only">正在加载品牌档案…</span>
            </div>
          ) : !bd ? (
            <div className="c05-card flex min-w-0 flex-1 flex-col items-center justify-center text-center">
              <span className="flex size-16 items-center justify-center rounded-[18px] bg-[var(--abyss)] text-[#5FD0BF]">
                <Icon name="palette" size={30} />
              </span>
              <p className="serif mt-5 text-[22px] font-semibold">还没有品牌档案</p>
              <p className="mt-2 max-w-[460px] text-[13px] leading-[22px] text-[var(--mute)]">建立品牌档案后，上传过往文案让 AI 学习品牌语气，确认后的风格规则可以在创作工作台中直接使用。</p>
              <button type="button" className="p02-btn p03-lg mt-6" onClick={() => setDialog({ kind: 'create' })}>
                <Icon name="plus" size={15} />
                新建品牌档案
              </button>
            </div>
          ) : (
            <>
              {/* main */}
              <div className="flex w-[732px] shrink-0 flex-col">
                <div className="p03-hero relative shrink-0 overflow-hidden rounded-[14px] text-white">
                  <svg className="pointer-events-none absolute -right-6 bottom-0 h-full w-[300px]" viewBox="0 0 300 104" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M0 74 C60 54 110 92 170 72 S260 46 300 60 V104 H0Z" fill={bd.color} opacity=".28" />
                    <path d="M0 88 C70 70 120 100 190 86 S270 70 300 78 V104 H0Z" fill="#2FB3A3" opacity=".16" />
                  </svg>
                  <div className="relative flex items-center gap-4 px-5 py-4">
                    <BrandMark05F bd={bd} size={52} />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h2 className="serif truncate text-[21px] font-semibold leading-tight">{bd.name}</h2>
                        <span className="p03-hero-tag">{bd.kind}</span>
                        <span className="p03-hero-tag" data-role={bd.role}>
                          {bd.role === 'viewer' && <Icon name="lock" size={10} />}
                          {roleLabel(bd)}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-[12.5px] text-[#a8d8d0]">{bd.positioning || '尚未填写品牌定位'}</p>
                      <p className="mono mt-1.5 truncate text-[11px] text-[#7fa9a4]">
                        所有者 {bd.owner} · 创建 {md05(bd.createdAt)} · 更新 {md05(bd.updatedAt)} · {includedPieces(bd)} 篇参考 · {currentOf(bd) ? `风格 ${currentOf(bd)!.label}` : '未建立风格'}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <button type="button" className="p03-hero-btn" disabled={!canEdit} title={canEdit ? undefined : viewerTip(bd)} onClick={() => setDialog({ kind: 'edit' })}>
                        <Icon name={canEdit ? 'pen' : 'lock'} size={13} />
                        编辑档案
                      </button>
                      <button type="button" className="p03-hero-btn" data-tone="ghost" disabled={!!deleteBlock} title={deleteBlock || '删除品牌档案'} onClick={() => setDialog({ kind: 'delete' })}>
                        删除
                      </button>
                    </div>
                  </div>
                  {bd.role === 'viewer' && (
                    <div className="relative flex items-center gap-2 bg-[rgba(242,196,109,.16)] px-5 py-1.5 text-[12px] text-[#f5d9a0]">
                      <Icon name="eye" size={13} />
                      共享品牌 · 只读：你可以查看规则并用于创作；编辑、上传、分析与版本管理由 {bd.owner} 负责
                    </div>
                  )}
                </div>

                <div className="mt-3 flex h-[38px] shrink-0 items-end border-b border-[var(--line)]" role="tablist" aria-label="品牌中心视图">
                  {tabs.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      id={`p03-tab-${t.id}`}
                      aria-selected={tab === t.id}
                      aria-controls="p03-panel"
                      className="c05-vtab p02-tab"
                      data-on={tab === t.id}
                      onClick={() => go(t.id)}
                    >
                      <Icon name={t.icon} size={15} />
                      {t.label}
                      {t.badge !== undefined && <span className="p03-count">{t.badge}</span>}
                      {t.dot && <span className="size-[6px] rounded-full bg-[var(--sand)]" aria-label="有未确认草稿" />}
                    </button>
                  ))}
                  <div className="ml-auto flex h-full items-center pb-0.5 text-[11.5px] text-[var(--faint)]">{tabHint[tab]}</div>
                </div>
                <div id="p03-panel" role="tabpanel" aria-labelledby={`p03-tab-${tab}`} className="p02-in min-h-0 flex-1 pt-3" key={`${tab}-${bd.id}`}>
                  {tab === 'profile' && <Profile05F bd={bd} onEdit={() => setDialog({ kind: 'edit' })} />}
                  {tab === 'refs' && (
                    <Refs05F
                      bd={bd}
                      run={run}
                      failNext={failNext}
                      onFailNext={setFailNext}
                      onAnalyze={() => {
                        ai.start(bd, failNext)
                        if (failNext) setFailNext(false)
                      }}
                      onGoStyle={() => {
                        setViewId(null)
                        go('style')
                      }}
                      notify={notify}
                    />
                  )}
                  {tab === 'style' && <StyleTab05F bd={bd} viewId={viewId} onView={setViewId} onGoRefs={() => go('refs')} onPublish={() => setDialog({ kind: 'publish' })} notify={notify} />}
                  {tab === 'versions' && (
                    <Versions05F
                      bd={bd}
                      brief={brief}
                      onViewVersion={(id) => {
                        setViewId(id)
                        setTab('style')
                      }}
                      onEditDraft={() => {
                        setViewId(null)
                        setTab('style')
                      }}
                      onGoRefs={() => go('refs')}
                      notify={notify}
                    />
                  )}
                </div>
              </div>

              {/* right column */}
              <div className="flex min-w-0 flex-1 flex-col gap-3">
                <Portrait05F bd={bd} onGo={go} />
                <UsePanel05F key={`${bd.id}-${bd.currentId}`} bd={bd} brief={brief} />
              </div>
            </>
          )}
        </div>

        {toast && (
          <div
            key={toast.id}
            role="status"
            className="p02-toast absolute bottom-6 left-1/2 z-40 -ml-[270px] flex w-[540px] items-center gap-2.5 rounded-[10px] bg-[var(--abyss)] px-4 py-2.5 text-[12.5px] text-white shadow-[0_18px_40px_-18px_rgba(6,43,47,.9)]"
          >
            <span className={`flex size-5 shrink-0 items-center justify-center rounded-full ${toast.tone === 'ok' ? 'bg-[var(--crest)]' : 'bg-[var(--sand)] text-[var(--abyss)]'}`}>
              <Icon name={toast.tone === 'ok' ? 'check' : 'info'} size={12} stroke={2.6} />
            </span>
            <span className="flex-1">{toast.text}</span>
            <button type="button" aria-label="关闭提示" className="text-[#86a9a5] hover:text-white" onClick={() => setToast(null)}>
              <Icon name="x" size={14} />
            </button>
          </div>
        )}

        {(dialog?.kind === 'create' || (dialog?.kind === 'edit' && bd)) && (
          <BrandFormDialog05F
            bd={dialog.kind === 'edit' ? bd : null}
            names={brands.map((x) => x.name)}
            onClose={() => setDialog(null)}
            onDone={(msg) => {
              setDialog(null)
              setQ('')
              if (dialog.kind === 'create') go('refs')
              notify(msg)
            }}
          />
        )}
        {dialog?.kind === 'delete' && bd && (
          <DeleteBrandDialog05F
            bd={bd}
            linked={linked}
            onClose={() => setDialog(null)}
            onDone={(msg) => {
              setDialog(null)
              go('profile')
              notify(msg)
            }}
          />
        )}
        {dialog?.kind === 'publish' && bd?.draft && (
          <PublishDialog05F
            bd={bd}
            brief={brief}
            onClose={() => setDialog(null)}
            onDone={(v, switched) => {
              setDialog(null)
              setViewId(null)
              ai.reset()
              setTab('versions')
              notify(`已发布 ${v.label} 并设为当前版本${switched ? '，P01 已切换到该版本' : brief?.brandId === bd.id ? `；P01 仍使用 ${brief.version}` : ''}`)
            }}
          />
        )}
      </div>
    </Shell05F>
  )
}

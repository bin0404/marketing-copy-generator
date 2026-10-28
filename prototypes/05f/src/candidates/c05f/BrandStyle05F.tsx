import { currentAuthor05F, useAccount05F } from './accountStore05f'
import { useEffect, useState, type ReactNode } from 'react'
import Icon from '../../shared/Icon'
import { Mock05F, Modal05F } from './Dialogs05F'
import { brandActions05F, briefOf05F } from './brandStore05f'
import {
  banReasons05F,
  currentOf,
  diffStyle05F,
  md05,
  nextLabel,
  nid,
  traitKeys,
  traitMeta,
  type Ban05F,
  type BanReason05F,
  type Brand05F,
  type BrandBrief05F,
  type Style05F,
  type Version05F,
} from './brand05f'

const sourceLabel = (v: Version05F) => (v.source === 'ai' ? `AI 分析 · ${v.pieces} 篇` : v.source === 'restore' ? '恢复' : '人工修改')

function Card05F({ title, meta, children, className = '' }: { title: string; meta?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`c05-card px-4 pb-3.5 pt-3 ${className}`} aria-label={title}>
      <div className="mb-2.5 flex items-center gap-2">
        <h4 className="text-[13px] font-semibold">{title}</h4>
        {meta && <span className="ml-auto text-[11px] text-[var(--faint)]">{meta}</span>}
      </div>
      {children}
    </section>
  )
}

/* ---------------- 风格规则 tab ---------------- */

export function StyleTab05F({
  bd,
  viewId,
  onView,
  onGoRefs,
  onPublish,
  notify,
}: {
  bd: Brand05F
  viewId: string | null
  onView: (id: string | null) => void
  onGoRefs: () => void
  onPublish: () => void
  notify: (t: string, tone?: 'ok' | 'warn') => void
}) {
  useAccount05F()
  const canEdit = bd.role === 'owner'
  const cur = currentOf(bd)
  const viewed = viewId ? (bd.versions.find((v) => v.id === viewId) ?? null) : null
  const draft = !viewed ? bd.draft : null
  const ver = viewed ?? cur
  const [discard, setDiscard] = useState(false)
  useEffect(() => {
    if (!discard) return
    const t = window.setTimeout(() => setDiscard(false), 3200)
    return () => window.clearTimeout(t)
  }, [discard])

  if (!draft && !ver) {
    return (
      <div className="c05-card flex h-full flex-col items-center justify-center px-16 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-[var(--foam)] text-[var(--tide)]">
          <Icon name="palette" size={26} />
        </span>
        <p className="serif mt-4 text-[18px] font-semibold">还没有风格规则</p>
        <p className="mt-1.5 max-w-[420px] text-[12.5px] leading-[20px] text-[var(--mute)]">上传参考文案并完成 AI 语气分析，系统会生成规则草稿供你修改确认；也可以从空白开始手动编写。</p>
        <div className="mt-5 flex gap-2">
          <button type="button" className="p02-btn" onClick={onGoRefs}>
            <Icon name="upload" size={14} />
            去上传参考文案
          </button>
          {canEdit && (
            <button type="button" className="c05-outline" onClick={async () => (await brandActions05F.startDraft(bd.id))}>
              <Icon name="pen" size={14} />
              从空白开始
            </button>
          )}
        </div>
      </div>
    )
  }

  const style = (draft ? draft.style : ver!.style) as Style05F
  const base = draft ? (bd.versions.find((v) => v.id === draft.baseId)?.style ?? null) : null
  const editable = !!draft && canEdit
  const edit = async (fn: (s: Style05F) => Style05F) => (await brandActions05F.editDraft(bd.id, fn))
  const onRules = style.rules.filter((x) => x.on).length
  const isNewRule = (id: string) => !!draft && !!base && !base.rules.some((x) => x.id === id)
  const label = nextLabel(bd)

  return (
    <div className="flex h-full flex-col gap-3">
      {/* status strip */}
      <div className={`c05-card flex h-[52px] shrink-0 items-center gap-2.5 px-4 ${draft ? 'p03-draft-strip' : ''}`}>
        {draft ? (
          <>
            <span className="size-[8px] rounded-full bg-[var(--sand)]" aria-hidden="true" />
            <span className="serif text-[16px] font-semibold">{label} 草稿</span>
            <span className="p03-mini">{draft.origin === 'ai' ? `AI 分析 · ${draft.pieces} 篇` : '人工编写'}</span>
            <span className="truncate text-[11.5px] text-[var(--faint)]">{base ? `基于 ${bd.versions.find((v) => v.id === draft.baseId)?.label}` : '首个版本'} · 未确认，不影响创作</span>
            <span className="ml-auto" />
            {canEdit ? (
              <>
                <button
                  type="button"
                  className="c05-ghost p03-sm"
                  data-danger={discard}
                  onClick={async () => {
                    if (!discard) return setDiscard(true)
                    if ((await brandActions05F.setDraft(bd.id, null)) === null) return
                    notify(`已放弃 ${label} 草稿，${cur ? `仍使用 ${cur.label}` : '风格规则未建立'}`)
                  }}
                >
                  {discard ? '确认放弃？' : '放弃草稿'}
                </button>
                <button type="button" className="p02-btn" disabled={!onRules} title={onRules ? undefined : '至少保留一条启用的规则'} onClick={onPublish}>
                  <Icon name="check" size={14} />
                  确认并发布 {label}
                </button>
              </>
            ) : (
              <span className="flex items-center gap-1 text-[11.5px] text-[var(--faint)]">
                <Icon name="lock" size={12} />
                仅所有者可确认
              </span>
            )}
          </>
        ) : (
          <>
            <span className={`size-[8px] rounded-full ${ver!.id === bd.currentId ? 'bg-[var(--tide)]' : 'bg-[#9fb7b3]'}`} aria-hidden="true" />
            <span className="serif text-[16px] font-semibold">
              {ver!.label} · {ver!.id === bd.currentId ? '当前版本' : '历史版本'}
            </span>
            <span className="p03-mini">{sourceLabel(ver!)}</span>
            <span className="truncate text-[11.5px] text-[var(--faint)]">
              {md05(ver!.createdAt)} 确认 · {ver!.author} · 只读
            </span>
            <span className="ml-auto" />
            {viewed && (
              <button type="button" className="c05-ghost p03-sm" onClick={() => onView(null)}>
                <Icon name="undo" size={13} />
                {bd.draft ? '返回草稿' : '返回当前版本'}
              </button>
            )}
            {canEdit ? (
              viewed && viewed.id !== bd.currentId ? (
                <button
                  type="button"
                  className="c05-outline"
                  onClick={async () => {
                    if ((await brandActions05F.setCurrent(bd.id, viewed.id)) === null) return
                    notify(`已恢复 ${viewed.label} 为当前版本，其他版本仍保留在记录中`)
                  }}
                >
                  <Icon name="history" size={14} />
                  恢复为当前
                </button>
              ) : bd.draft ? (
                <button type="button" className="c05-outline" onClick={() => onView(null)}>
                  <Icon name="pen" size={14} />
                  继续编辑草稿
                </button>
              ) : (
                <button
                  type="button"
                  className="c05-outline"
                  onClick={async () => {
                    if ((await brandActions05F.startDraft(bd.id)) === null) return
                    onView(null)
                  }}
                >
                  <Icon name="pen" size={14} />
                  修改规则
                </button>
              )
            ) : (
              <span className="flex items-center gap-1 text-[11.5px] text-[var(--faint)]" title={`如需修改请联系 ${bd.owner}`}>
                <Icon name="lock" size={12} />
                仅所有者可修改
              </span>
            )}
          </>
        )}
      </div>

      <div className="p02-scroll grid min-h-0 flex-1 grid-cols-2 content-start gap-3 overflow-y-auto pb-0.5 pr-0.5">
        <div className="flex flex-col gap-3">
          <Card05F title="语气维度" meta={editable ? '拖动调整 · 0–100' : '0–100，越高越明显'}>
            <div className="flex flex-col gap-2">
              {traitKeys.map((k) => {
                const v = style.traits[k]
                const was = base?.traits[k]
                const m = traitMeta[k]
                return (
                  <div key={k} className="grid grid-cols-[46px_minmax(0,1fr)_54px] items-center gap-2.5">
                    <span className="text-[12.5px] font-medium">{m.label}</span>
                    <div>
                      {editable ? (
                        <input
                          type="range"
                          className="p03-range w-full"
                          min={0}
                          max={100}
                          value={v}
                          aria-label={`${m.label}（${m.low} 到 ${m.high}）`}
                          style={{ ['--p' as string]: `${v}%` }}
                          onChange={(e) => {
                            const n = Number(e.target.value)
                            edit((s) => ({ ...s, traits: { ...s.traits, [k]: n } }))
                          }}
                        />
                      ) : (
                        <div className="h-[6px] overflow-hidden rounded-full bg-[var(--line-2)]">
                          <div className="h-full rounded-full bg-[var(--tide)]" style={{ width: `${v}%` }} />
                        </div>
                      )}
                      <div className="mt-0.5 flex justify-between text-[10px] text-[var(--faint)]">
                        <span>{m.low}</span>
                        <span>{m.high}</span>
                      </div>
                    </div>
                    <span className="mono text-right text-[12px]">
                      {was !== undefined && was !== v && <span className="mr-1 text-[10.5px] text-[var(--faint)] line-through">{was}</span>}
                      <b className={was !== undefined && was !== v ? 'text-[#9a6a1f]' : ''}>{v}</b>
                    </span>
                  </div>
                )
              })}
            </div>
          </Card05F>

          <Card05F title="表达规则" meta={`启用 ${onRules}/${style.rules.length}`}>
            <ul className="flex flex-col gap-1">
              {style.rules.map((x) => (
                <li key={x.id} className="group flex items-center gap-2 rounded-[7px] px-1 py-1 hover:bg-[var(--paper)]">
                  {editable ? (
                    <input
                      type="checkbox"
                      className="size-[14px] shrink-0 accent-[#0E6E6A]"
                      checked={x.on}
                      aria-label={`启用规则：${x.text}`}
                      onChange={(e) => edit((s) => ({ ...s, rules: s.rules.map((y) => (y.id === x.id ? { ...y, on: e.target.checked } : y)) }))}
                    />
                  ) : (
                    <span className={`size-[6px] shrink-0 rounded-full ${x.on ? 'bg-[var(--tide)]' : 'bg-[var(--line)]'}`} aria-hidden="true" />
                  )}
                  {editable ? (
                    <input
                      className={`p03-inline min-w-0 flex-1 ${x.on ? '' : 'text-[var(--faint)] line-through'}`}
                      value={x.text}
                      maxLength={40}
                      aria-label="规则内容"
                      onChange={(e) => edit((s) => ({ ...s, rules: s.rules.map((y) => (y.id === x.id ? { ...y, text: e.target.value } : y)) }))}
                      onBlur={(e) => {
                        if (!e.target.value.trim()) {
                          edit((s) => ({ ...s, rules: s.rules.filter((y) => y.id !== x.id) }))
                          notify('已删除空规则')
                        }
                      }}
                    />
                  ) : (
                    <span className={`min-w-0 flex-1 text-[12.5px] leading-[19px] ${x.on ? '' : 'text-[var(--faint)] line-through'}`}>{x.text}</span>
                  )}
                  {isNewRule(x.id) && x.origin === 'ai' && <span className="p03-ai shrink-0">AI 建议</span>}
                  {editable && (
                    <button
                      type="button"
                      className="c05-icon-btn p03-icon-sm shrink-0 opacity-50 group-hover:opacity-100"
                      aria-label={`删除规则：${x.text}`}
                      onClick={() => edit((s) => ({ ...s, rules: s.rules.filter((y) => y.id !== x.id) }))}
                    >
                      <Icon name="x" size={12} />
                    </button>
                  )}
                </li>
              ))}
              {!style.rules.length && <li className="py-2 text-[12px] text-[var(--faint)]">还没有规则，至少添加一条后才能发布</li>}
            </ul>
            {editable && (
              <AddLine05F
                placeholder="新增规则，例如：句末少用感叹号"
                max={40}
                validate={(t) => (style.rules.some((x) => x.text === t) ? '已有相同规则' : style.rules.length >= 12 ? '最多 12 条规则' : '')}
                onAdd={(t) => edit((s) => ({ ...s, rules: [...s.rules, { id: nid('r'), text: t, on: true, origin: 'manual' }] }))}
              />
            )}
          </Card05F>
        </div>

        <div className="flex flex-col gap-3">
          <Card05F title="常用词" meta={`${style.words.length}/16`}>
            <div className="flex flex-wrap gap-1.5">
              {style.words.map((w) => {
                const ai = !!draft?.aiWords.includes(w) && !base?.words.includes(w)
                return (
                  <span key={w} className="p03-word" data-ai={ai}>
                    {w}
                    {ai && <span className="p03-ai ml-0.5 px-1">AI</span>}
                    {editable && (
                      <button type="button" aria-label={`移除常用词 ${w}`} className="ml-0.5 text-[var(--faint)] hover:text-[#b5573a]" onClick={() => edit((s) => ({ ...s, words: s.words.filter((y) => y !== w) }))}>
                        <Icon name="x" size={11} />
                      </button>
                    )}
                  </span>
                )
              })}
              {!style.words.length && <span className="text-[12px] text-[var(--faint)]">暂无常用词</span>}
            </div>
            {editable && (
              <AddLine05F
                placeholder="添加常用词（≤ 8 字）"
                max={8}
                validate={(t) =>
                  style.words.includes(t) ? '已在常用词中' : style.bans.some((x) => x.phrase === t) ? '该词在禁用表达中' : style.words.length >= 16 ? '最多 16 个常用词' : ''
                }
                onAdd={(t) => edit((s) => ({ ...s, words: [...s.words, t] }))}
              />
            )}
          </Card05F>

          <Card05F title="禁用表达" meta={`${style.bans.length} 条 · 生成时自动替换`}>
            <ul className="flex flex-col">
              {style.bans.map((x) => {
                const ai = !!draft?.aiBans.includes(x.phrase) && !base?.bans.some((y) => y.phrase === x.phrase)
                return (
                  <li key={x.id} className="group grid grid-cols-[minmax(0,1fr)_14px_minmax(0,1fr)_auto_24px] items-center gap-2 border-b border-[var(--line-2)] py-1.5 text-[12.5px] last:border-b-0">
                    <span className="truncate text-[#b5573a] line-through decoration-[#b5573a]/60">{x.phrase}</span>
                    <Icon name="arrowRight" size={12} className="text-[var(--faint)]" />
                    <span className="truncate text-[var(--tide)]">{x.instead}</span>
                    <span className="flex items-center gap-1">
                      {ai && <span className="p03-ai">AI</span>}
                      <span className={`p03-reason`} data-r={x.reason}>
                        {x.reason}
                      </span>
                    </span>
                    {editable ? (
                      <button type="button" className="c05-icon-btn p03-icon-sm opacity-50 group-hover:opacity-100" aria-label={`删除禁用表达 ${x.phrase}`} onClick={() => edit((s) => ({ ...s, bans: s.bans.filter((y) => y.id !== x.id) }))}>
                        <Icon name="x" size={12} />
                      </button>
                    ) : (
                      <span />
                    )}
                  </li>
                )
              })}
              {!style.bans.length && <li className="py-2 text-[12px] text-[var(--faint)]">暂无禁用表达</li>}
            </ul>
            {editable && <AddBan05F style={style} onAdd={(b) => edit((s) => ({ ...s, bans: [...s.bans, b] }))} />}
          </Card05F>
        </div>
      </div>
    </div>
  )
}

function AddLine05F({ placeholder, max, validate, onAdd }: { placeholder: string; max: number; validate: (t: string) => string; onAdd: (t: string) => void }) {
  const [t, setT] = useState('')
  const [err, setErr] = useState('')
  const add = () => {
    const v = t.trim()
    if (!v) return setErr('请输入内容')
    const e = validate(v)
    if (e) return setErr(e)
    onAdd(v)
    setT('')
    setErr('')
  }
  return (
    <div className="mt-2">
      <div className="flex gap-1.5">
        <input
          className="p02-input p03-sm-input min-w-0 flex-1"
          placeholder={placeholder}
          maxLength={max}
          value={t}
          aria-label={placeholder}
          aria-invalid={!!err}
          onChange={(e) => {
            setT(e.target.value)
            setErr('')
          }}
          onKeyDown={(e) => e.key === 'Enter' && add()}
        />
        <button type="button" className="c05-outline p03-sm" onClick={add}>
          <Icon name="plus" size={13} />
          添加
        </button>
      </div>
      {err && <p className="p02-err">{err}</p>}
    </div>
  )
}

function AddBan05F({ style, onAdd }: { style: Style05F; onAdd: (b: Ban05F) => void }) {
  const [phrase, setPhrase] = useState('')
  const [instead, setInstead] = useState('')
  const [reason, setReason] = useState<BanReason05F>('语气不符')
  const [err, setErr] = useState('')
  const add = () => {
    const p = phrase.trim()
    if (!p) return setErr('请输入要禁用的表达')
    if (style.bans.some((x) => x.phrase === p)) return setErr('已在禁用表达中')
    if (style.words.includes(p)) return setErr('该词在常用词中，请先移除')
    onAdd({ id: nid('b'), phrase: p, instead: instead.trim() || '（删除）', reason })
    setPhrase('')
    setInstead('')
    setErr('')
  }
  return (
    <div className="mt-2">
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_84px_auto] gap-1.5">
        <input className="p02-input p03-sm-input" placeholder="禁用表达" aria-label="禁用表达" maxLength={12} value={phrase} aria-invalid={!!err} onChange={(e) => (setPhrase(e.target.value), setErr(''))} />
        <input className="p02-input p03-sm-input" placeholder="替换为（可空）" aria-label="替换为" maxLength={12} value={instead} onChange={(e) => setInstead(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} />
        <select className="p02-select" aria-label="禁用原因" value={reason} onChange={(e) => setReason(e.target.value as BanReason05F)}>
          {banReasons05F.map((r) => (
            <option key={r}>{r}</option>
          ))}
        </select>
        <button type="button" className="c05-outline p03-sm" onClick={add}>
          <Icon name="plus" size={13} />
          添加
        </button>
      </div>
      {err && <p className="p02-err">{err}</p>}
    </div>
  )
}

/* ---------------- 版本记录 tab ---------------- */

export function Versions05F({
  bd,
  brief,
  onViewVersion,
  onEditDraft,
  onGoRefs,
  notify,
}: {
  bd: Brand05F
  brief: BrandBrief05F | null
  onViewVersion: (id: string) => void
  onEditDraft: () => void
  onGoRefs: () => void
  notify: (t: string, tone?: 'ok' | 'warn') => void
}) {
  const canEdit = bd.role === 'owner'
  const cur = currentOf(bd)
  const [cmp, setCmp] = useState<string | null>(null)
  const linked = brief?.brandId === bd.id ? brief : null
  if (!bd.versions.length && !bd.draft) {
    return (
      <div className="c05-card flex h-full flex-col items-center justify-center px-16 text-center">
        <span className="flex size-14 items-center justify-center rounded-full bg-[var(--foam)] text-[var(--tide)]">
          <Icon name="history" size={26} />
        </span>
        <p className="serif mt-4 text-[18px] font-semibold">还没有风格版本</p>
        <p className="mt-1.5 max-w-[420px] text-[12.5px] leading-[20px] text-[var(--mute)]">每次确认风格规则都会生成一个新版本（v1、v2…），可随时查看、对比或恢复。</p>
        <button type="button" className="p02-btn mt-5" onClick={onGoRefs}>
          <Icon name="upload" size={14} />
          去上传参考文案
        </button>
      </div>
    )
  }
  return (
    <section className="c05-card flex h-full flex-col" aria-label="版本记录">
      <div className="flex items-center gap-2 px-4 pb-2.5 pt-3">
        <h3 className="serif text-[15px] font-semibold">版本记录</h3>
        <span className="text-[11.5px] text-[var(--faint)]">
          共 {bd.versions.length} 个版本{cur ? ` · 当前 ${cur.label}` : ''}
        </span>
        <span className="ml-auto flex items-center gap-1 text-[11px] text-[var(--faint)]">
          <Icon name="info" size={12} />
          切换版本只影响之后的创作，P01 已使用的版本不会被自动替换
        </span>
      </div>
      <ol className="p02-scroll relative min-h-0 flex-1 overflow-y-auto px-4 pb-3">
        {bd.draft && (
          <li className="relative flex gap-3 pb-3">
            <span className="relative z-[1] mt-1 flex size-[14px] shrink-0 items-center justify-center rounded-full border-2 border-dashed border-[var(--sand)] bg-white" aria-hidden="true" />
            <div className="p03-draft-strip min-w-0 flex-1 rounded-[10px] border border-dashed px-3.5 py-2.5">
              <div className="flex items-center gap-2">
                <span className="mono text-[14px] font-bold">{nextLabel(bd)}</span>
                <span className="p03-mini">草稿 · 未确认</span>
                <span className="text-[11.5px] text-[var(--faint)]">
                  {bd.draft.origin === 'ai' ? `AI 分析 · ${bd.draft.pieces} 篇` : '人工编写'} · {bd.draft.createdAt.slice(5).replace('-', '/')}
                </span>
                <button type="button" className="c05-ghost p03-sm ml-auto" onClick={onEditDraft}>
                  {canEdit ? '继续编辑' : '查看草稿'}
                  <Icon name="arrowRight" size={13} />
                </button>
              </div>
              <DiffChips05F lines={diffStyle05F(bd.versions.find((v) => v.id === bd.draft!.baseId)?.style ?? null, bd.draft.style).lines} />
            </div>
          </li>
        )}
        {bd.versions.map((v, i) => {
          const isCur = v.id === bd.currentId
          const older = bd.versions[i + 1]
          const open = cmp === v.id
          return (
            <li key={v.id} className="relative flex gap-3 pb-3">
              {i < bd.versions.length - 1 && <span className="absolute bottom-0 left-[6.5px] top-[18px] w-px bg-[var(--line)]" aria-hidden="true" />}
              <span className={`relative z-[1] mt-1 size-[14px] shrink-0 rounded-full border-2 ${isCur ? 'border-[var(--tide)] bg-[var(--tide)] shadow-[0_0_0_3px_rgba(47,179,163,.2)]' : 'border-[#a9c4bf] bg-white'}`} aria-hidden="true" />
              <div className={`min-w-0 flex-1 rounded-[10px] border px-3.5 py-2.5 ${isCur ? 'border-[rgba(14,110,106,.35)] bg-[rgba(230,242,239,.5)]' : 'border-[var(--line)] bg-white'}`}>
                <div className="flex items-center gap-2">
                  <span className="mono text-[14px] font-bold">{v.label}</span>
                  {isCur && <span className="c05-tag">当前</span>}
                  {linked?.version === v.label && <span className="p03-mini">P01 使用中</span>}
                  <span className="p03-mini">{sourceLabel(v)}</span>
                  <span className="text-[11.5px] text-[var(--faint)]">
                    {v.createdAt.replace(/-/g, '/')} · {v.author}
                  </span>
                </div>
                <p className="mt-1 text-[12.5px] leading-[19px]">{v.note}</p>
                <DiffChips05F lines={diffStyle05F(older?.style ?? null, v.style).lines} prefix={older ? `较 ${older.label}` : '首个版本'} />
                {open && cur && (
                  <div className="p02-fade mt-2 rounded-[8px] bg-[var(--paper)] px-3 py-2 text-[12px]">
                    <p className="font-medium">
                      {v.label} → {cur.label}（当前）的差异
                    </p>
                    <ul className="mt-1 text-[var(--mute)]">
                      {(() => {
                        const lines = diffStyle05F(v.style, cur.style).lines
                        return lines.length ? lines.map((l) => <li key={l}>· {l}</li>) : <li>· 两个版本规则一致</li>
                      })()}
                    </ul>
                  </div>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-1.5">
                  <button type="button" className="c05-ghost p03-sm" onClick={() => onViewVersion(v.id)}>
                    <Icon name="eye" size={13} />
                    查看规则
                  </button>
                  {!isCur && cur && (
                    <button type="button" className="c05-ghost p03-sm" aria-expanded={open} onClick={() => setCmp(open ? null : v.id)}>
                      <Icon name="layers" size={13} />
                      {open ? '收起对比' : `与 ${cur.label} 对比`}
                    </button>
                  )}
                  {!isCur &&
                    (canEdit ? (
                      <button
                        type="button"
                        className="c05-ghost p03-sm"
                        onClick={async () => {
                          if ((await brandActions05F.setCurrent(bd.id, v.id)) === null) return
                          setCmp(null)
                          notify(`已恢复 ${v.label} 为当前版本${linked && linked.version !== v.label ? `；P01 仍使用 ${linked.version}，下一次「用于创作」时生效` : ''}`)
                        }}
                      >
                        <Icon name="history" size={13} />
                        恢复为当前
                      </button>
                    ) : (
                      <span className="flex h-[28px] items-center gap-1 px-2 text-[11.5px] text-[var(--faint)]" title={`仅 ${bd.owner} 可恢复版本`}>
                        <Icon name="lock" size={12} />
                        恢复需所有者
                      </span>
                    ))}
                  <button
                    type="button"
                    className="c05-outline p03-sm ml-auto"
                    onClick={async () => {
                      if (!(await brandActions05F.setBrief(briefOf05F(bd, v)))) return
                      window.location.hash = '#/fusion'
                    }}
                  >
                    <Icon name="pen" size={13} />
                    用 {v.label} 创作
                  </button>
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}

function DiffChips05F({ lines, prefix }: { lines: string[]; prefix?: string }) {
  return (
    <div className="mt-1.5 flex flex-wrap items-center gap-1">
      {prefix && <span className="mr-0.5 text-[11px] text-[var(--faint)]">{prefix}</span>}
      {lines.length ? (
        lines.slice(0, 5).map((l) => (
          <span key={l} className="p03-diff" title={l}>
            {l}
          </span>
        ))
      ) : (
        <span className="text-[11px] text-[var(--faint)]">无规则变化</span>
      )}
      {lines.length > 5 && <span className="text-[11px] text-[var(--faint)]">+{lines.length - 5}</span>}
    </div>
  )
}

/* ---------------- 发布确认 ---------------- */

export function PublishDialog05F({ bd, brief, onClose, onDone }: { bd: Brand05F; brief: BrandBrief05F | null; onClose: () => void; onDone: (v: Version05F, switched: boolean) => void }) {
  const draft = bd.draft!
  useAccount05F()
  const label = nextLabel(bd)
  const baseV = bd.versions.find((v) => v.id === draft.baseId)
  const lines = diffStyle05F(baseV?.style ?? null, draft.style).lines
  const [note, setNote] = useState(draft.origin === 'ai' ? `AI 分析 ${draft.pieces} 篇参考文案后人工确认` : '手动调整风格规则')
  const linked = brief?.brandId === bd.id ? brief : null
  const [switchP01, setSwitchP01] = useState(false)
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    if (!saving) return
    const t = window.setTimeout(async () => {
      const v = (await brandActions05F.publish(bd.id, note.trim() || '确认风格规则', switchP01))
      if (!v) { setSaving(false); return }
      onDone(v, switchP01)
    }, 560)
    return () => window.clearTimeout(t)
  }, [saving]) // Runs once per submit; captures the note/switch chosen at submit time.
  return (
    <Modal05F
      title={`确认风格规则并发布 ${label}`}
      meta={<Mock05F />}
      width={540}
      onClose={onClose}
      footer={
        <>
          <span className="text-[11.5px] text-[var(--faint)]">作者 {currentAuthor05F()} · {md05(draft.createdAt)}</span>
          <span className="ml-auto" />
          <button type="button" className="c05-outline" onClick={onClose} disabled={saving}>
            取消
          </button>
          <button type="button" className="p02-btn min-w-[120px]" onClick={() => setSaving(true)} disabled={saving}>
            {saving ? (
              <>
                <span className="p03-spin" aria-hidden="true" />
                发布中…
              </>
            ) : (
              <>
                <Icon name="check" size={14} />
                确认并发布
              </>
            )}
          </button>
        </>
      }
    >
      <div className="flex items-center gap-2 text-[12.5px]">
        <span className="mono rounded-[5px] bg-[var(--paper)] px-2 py-0.5 text-[var(--mute)]">{baseV?.label ?? '空白'}</span>
        <Icon name="arrowRight" size={13} className="text-[var(--faint)]" />
        <span className="mono rounded-[5px] bg-[rgba(47,179,163,.14)] px-2 py-0.5 font-semibold text-[var(--tide)]">{label}</span>
        <span className="text-[var(--faint)]">来源：{draft.origin === 'ai' ? `AI 分析 · ${draft.pieces} 篇` : '人工编写'}</span>
      </div>
      <ul className="mt-3 flex flex-col gap-1 rounded-[8px] bg-[var(--paper)] px-3.5 py-2.5 text-[12.5px]">
        {lines.length ? lines.map((l) => <li key={l}>· {l}</li>) : <li className="text-[var(--faint)]">· 与 {baseV?.label} 相比没有规则变化</li>}
      </ul>
      <label className="p02-field-label mt-3.5" htmlFor="p03-note">
        版本说明
      </label>
      <input id="p03-note" className="p02-input" maxLength={40} value={note} onChange={(e) => setNote(e.target.value)} />
      <p className="mt-3 text-[12px] leading-[19px] text-[var(--mute)]">
        发布后 {label} 成为当前版本{baseV ? `，${baseV.label} 保留在版本记录中，可随时恢复` : ''}。新版本只影响之后的创作。
      </p>
      {linked && (
        <label className="mt-2.5 flex items-start gap-2 rounded-[8px] border border-[var(--line)] px-3 py-2 text-[12.5px]">
          <input type="checkbox" className="mt-0.5 size-[14px] accent-[#0E6E6A]" checked={switchP01} onChange={(e) => setSwitchP01(e.target.checked)} />
          <span>
            同时让 P01 使用 {label}
            <span className="block text-[11.5px] text-[var(--faint)]">不勾选则 P01 继续使用 {linked.version}，已生成的内容不会被改写</span>
          </span>
        </label>
      )}
    </Modal05F>
  )
}

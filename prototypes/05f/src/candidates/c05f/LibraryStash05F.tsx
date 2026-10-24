import { useState } from 'react'
import Icon from '../../shared/Icon'
import { STASH_LIMIT, platformKinds05, when05, type Stash05F, type StashKind05F } from './library05f'
import { libraryActions05F } from './libraryStore05f'
import { Art05F, Empty05F, PlatformBadge05F } from './LibraryParts05F'

export type Sel05F = { title: string | null; bodies: string[]; images: string[] }
export const emptySel05F: Sel05F = { title: null, bodies: [], images: [] }
export const SEL_MAX = { body: 3, image: 4 }
type Notify = (t: string, tone?: 'ok' | 'warn') => void

const cols: { kind: StashKind05F; label: string; icon: string; rule: string }[] = [
  { kind: 'title', label: '标题', icon: 'type', rule: '选 1 个' },
  { kind: 'body', label: '正文段落', icon: 'fileText', rule: `最多 ${SEL_MAX.body} 段，按选择顺序排列` },
  { kind: 'image', label: '图片', icon: 'image', rule: `可选，最多 ${SEL_MAX.image} 张` },
]

/** 暂存内容: titles, body paragraphs and images kept separately, each selectable for recombining. */
export default function LibraryStash05F({ stash, sel, onSel, notify }: { stash: Stash05F[]; sel: Sel05F; onSel: (s: Sel05F) => void; notify: Notify }) {
  const [confirm, setConfirm] = useState<string | null>(null)
  const [adding, setAdding] = useState<StashKind05F | null>(null)

  const toggle = (s: Stash05F) => {
    if (s.kind === 'title') return onSel({ ...sel, title: sel.title === s.id ? null : s.id })
    const key = s.kind === 'body' ? 'bodies' : 'images'
    const list = sel[key]
    if (list.includes(s.id)) return onSel({ ...sel, [key]: list.filter((x) => x !== s.id) })
    const max = s.kind === 'body' ? SEL_MAX.body : SEL_MAX.image
    if (list.length >= max) return notify(`${s.kind === 'body' ? '正文' : '图片'}最多选择 ${max} ${s.kind === 'body' ? '段' : '张'}，请先取消一项`, 'warn')
    onSel({ ...sel, [key]: [...list, s.id] })
  }
  const remove = async (s: Stash05F) => {
    if (!(await libraryActions05F.removeStash(s.id))) return
    onSel({ title: sel.title === s.id ? null : sel.title, bodies: sel.bodies.filter((x) => x !== s.id), images: sel.images.filter((x) => x !== s.id) })
    setConfirm(null)
    notify('已从暂存中移除（不影响任何历史作品）')
  }
  const isOn = (s: Stash05F) => sel.title === s.id || sel.bodies.includes(s.id) || sel.images.includes(s.id)
  const order = (s: Stash05F) => (s.kind === 'body' ? sel.bodies.indexOf(s.id) + 1 : 0)

  const removeBtn = (s: Stash05F) =>
    confirm === s.id ? (
      <span className="p04-above flex shrink-0 items-center gap-1 self-start">
        <button type="button" className="p04-mini !bg-[#fdf3ef] !text-[#b5573a]" onClick={() => remove(s)}>
          确认移除
        </button>
        <button type="button" className="p04-mini !bg-transparent !text-[var(--mute)]" onClick={() => setConfirm(null)}>
          取消
        </button>
      </span>
    ) : (
      <button type="button" className="c05-icon-btn p04-above !size-6 shrink-0 self-start text-[var(--faint)] hover:bg-[var(--line-2)] hover:text-[#b5573a]" aria-label="移除暂存" title="移除" onClick={() => setConfirm(s.id)}>
        <Icon name="x" size={13} />
      </button>
    )

  return (
    <div className="grid h-full grid-cols-[1fr_1.2fr_1fr] gap-3">
      {cols.map((c) => {
        const items = stash.filter((s) => s.kind === c.kind)
        return (
          <section key={c.kind} className="p04-col min-h-0" aria-label={`暂存${c.label}`}>
            <header className="flex items-center gap-2 border-b border-[var(--line-2)] px-3.5 py-2.5">
              <Icon name={c.icon} size={14} className="text-[var(--tide)]" />
              <h3 className="text-[13px] font-semibold">{c.label}</h3>
              <span className="p04-count">{items.length}</span>
              {c.kind !== 'image' && (
                <button type="button" className="p04-mini ml-auto" disabled={stash.length >= STASH_LIMIT} onClick={() => setAdding(c.kind)}>
                  <Icon name="plus" size={11} />
                  手动添加
                </button>
              )}
            </header>
            <p className="px-3.5 pt-2 text-[11px] text-[var(--faint)]">{c.rule}</p>
            <div className="p02-scroll min-h-0 flex-1 overflow-y-auto px-3 pb-3 pt-2">
              {adding === c.kind && <AddForm kind={c.kind} onDone={() => setAdding(null)} notify={notify} />}
              {items.length === 0 && adding !== c.kind ? (
                <Empty05F
                  icon={c.icon}
                  title={`还没有暂存${c.label}`}
                  text={c.kind === 'image' ? '在作品详情的配图下点「暂存」。' : `在作品详情中点「暂存${c.kind === 'title' ? '标题' : '这段'}」，或手动添加。`}
                />
              ) : c.kind === 'image' ? (
                <div className="grid grid-cols-2 gap-2">
                  {items.map((s) => (
                    <div key={s.id} className="p04-sitem !flex-col !gap-1.5 !p-1.5" data-on={isOn(s)}>
                      <button type="button" className="p04-hit" aria-pressed={isOn(s)} aria-label={`选择图片：${s.image?.label}`} onClick={() => toggle(s)} />
                      <div className="pointer-events-none relative aspect-[3/4] overflow-hidden rounded-[6px]">
                        {s.image && <Art05F im={s.image} />}
                        <span className="p04-check absolute left-1.5 top-1.5">{isOn(s) && <Icon name="check" size={11} stroke={3} />}</span>
                      </div>
                      <div className="flex items-start gap-1 px-0.5">
                        <div className="pointer-events-none min-w-0 flex-1">
                          <div className="truncate text-[11.5px] font-medium">{s.image?.label}</div>
                          <div className="truncate text-[10.5px] text-[var(--faint)]">{s.from}</div>
                        </div>
                        {removeBtn(s)}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-2">
                  {items.map((s) => (
                    <div key={s.id} className="p04-sitem" data-on={isOn(s)}>
                      <button type="button" className="p04-hit" aria-pressed={isOn(s)} aria-label={`选择${c.label}：${s.text}`} onClick={() => toggle(s)} />
                      <span className="p04-check pointer-events-none relative mt-[3px]">
                        {isOn(s) && (order(s) ? <span className="mono text-[9.5px] font-bold">{order(s)}</span> : <Icon name="check" size={11} stroke={3} />)}
                      </span>
                      <div className="pointer-events-none relative min-w-0 flex-1">
                        <p className={c.kind === 'title' ? 'serif text-[13.5px] font-semibold leading-[1.55]' : 'serif text-[12.5px] leading-[1.75] text-[#1b2d2c]'}>{s.text}</p>
                        <div className="mt-1 flex items-center gap-1.5 text-[10.5px] text-[var(--faint)]">
                          <span className="truncate">{s.from}</span>
                          <span>·</span>
                          <span className="shrink-0">{when05(s.createdAt)}</span>
                        </div>
                      </div>
                      {removeBtn(s)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )
      })}
    </div>
  )
}

function AddForm({ kind, onDone, notify }: { kind: StashKind05F; onDone: () => void; notify: Notify }) {
  const [text, setText] = useState('')
  const [err, setErr] = useState('')
  const max = kind === 'title' ? 40 : 300
  const submit = async () => {
    const t = text.trim()
    if (!t) return setErr('请输入内容')
    if (t.length > max) return setErr(`最多 ${max} 字`)
    const r = (await libraryActions05F.addStash(kind, { text: t }, '手动添加'))
    if (r === null || r === 'failed') return setErr('保存失败：浏览器存储不可用或空间不足，请重试')
    if (r === 'full') return setErr('暂存已满 30 项，请先移除一些')
    if (r === 'dup') return setErr('相同内容已在暂存中')
    notify(`已暂存${kind === 'title' ? '标题' : '正文'}`)
    onDone()
  }
  return (
    <div className="mb-2 rounded-[10px] border border-[var(--tide)] bg-white p-2.5">
      <textarea
        autoFocus
        className="p04-text !min-h-[64px] !bg-white"
        placeholder={kind === 'title' ? '输入一个标题' : '输入一段正文'}
        aria-label={kind === 'title' ? '新标题' : '新正文段落'}
        aria-invalid={!!err}
        value={text}
        onChange={(e) => {
          setText(e.target.value)
          setErr('')
        }}
      />
      <div className="mt-1.5 flex items-center gap-1.5">
        <span className={`text-[11px] ${err ? 'text-[#b5573a]' : 'text-[var(--faint)]'}`}>{err || `${text.trim().length} / ${max}`}</span>
        <button type="button" className="c05-ghost p04-hbtn ml-auto !h-7 !text-[12px]" onClick={onDone}>
          取消
        </button>
        <button type="button" className="p02-btn !h-7 !text-[12px]" onClick={submit}>
          加入暂存
        </button>
      </div>
    </div>
  )
}

/** Right column on the stash tab: preview of the picked pieces, platform, then open in P01 or save. */
export function Composer05F({
  stash,
  sel,
  platform,
  onPlatform,
  onClear,
  onOpen,
  onSave,
}: {
  stash: Stash05F[]
  sel: Sel05F
  platform: string
  onPlatform: (p: string) => void
  onClear: () => void
  onOpen: () => void
  onSave: () => void
}) {
  const byId = (id: string) => stash.find((s) => s.id === id)
  const title = sel.title ? byId(sel.title) : undefined
  const bodies = sel.bodies.map(byId).filter((s): s is Stash05F => !!s)
  const images = sel.images.map(byId).filter((s): s is Stash05F => !!s)
  const ready = !!title && bodies.length > 0
  const chars = bodies.reduce((n, s) => n + (s.text ?? '').replace(/\s/g, '').length, 0)
  const used = stash.length
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-baseline justify-between px-5 pb-2 pt-4">
        <h2 className="serif text-[16px] font-semibold">重新组合</h2>
        <span className="c05-meta">COMPOSE</span>
      </div>
      <div className="p02-scroll min-h-0 flex-1 space-y-3 overflow-y-auto px-5 pb-4">
        <div>
          <label className="p02-field-label" htmlFor="p04-compose-platform">
            发布平台
          </label>
          <select id="p04-compose-platform" className="p02-select w-full !h-[34px]" value={platform} onChange={(e) => onPlatform(e.target.value)}>
            {Object.keys(platformKinds05).map((p) => (
              <option key={p} value={p}>
                {p} · {platformKinds05[p]}
              </option>
            ))}
          </select>
        </div>
        <div className="p04-paper px-3.5 py-3" aria-label="组合预览">
          <div className="flex items-center justify-between">
            <PlatformBadge05F platform={platform} />
            <span className="c05-meta">{chars} 字</span>
          </div>
          {title ? (
            <div className="serif mt-2 text-[15px] font-bold leading-[1.5]">{title.text}</div>
          ) : (
            <div className="p04-slot mt-2 px-2.5 py-2">① 选择 1 个标题</div>
          )}
          {bodies.length ? (
            <div className="serif mt-1.5 space-y-1 text-[12px] leading-[1.75] text-[#1b2d2c]">
              {bodies.map((b) => (
                <p key={b.id}>{b.text}</p>
              ))}
            </div>
          ) : (
            <div className="p04-slot mt-1.5 px-2.5 py-2">② 选择 1–3 段正文</div>
          )}
          {images.length ? (
            <div className="mt-2 grid grid-cols-4 gap-1">
              {images.map((s) => (
                <div key={s.id} className="aspect-[3/4] overflow-hidden rounded-[4px]">
                  {s.image && <Art05F im={s.image} />}
                </div>
              ))}
            </div>
          ) : (
            <div className="p04-slot mt-1.5 px-2.5 py-2">③ 图片可选，最多 4 张</div>
          )}
        </div>
        <div className="flex items-center gap-2 text-[11.5px] text-[var(--mute)]">
          <span>
            标题 <b className="mono font-medium text-[var(--ink)]">{title ? 1 : 0}</b>/1 · 正文 <b className="mono font-medium text-[var(--ink)]">{bodies.length}</b>/{SEL_MAX.body} · 图片{' '}
            <b className="mono font-medium text-[var(--ink)]">{images.length}</b>/{SEL_MAX.image}
          </span>
          {(title || bodies.length > 0 || images.length > 0) && (
            <button type="button" className="ml-auto cursor-pointer text-[var(--tide)] hover:underline" onClick={onClear}>
              清空选择
            </button>
          )}
        </div>
        <div className="space-y-2">
          <button type="button" className="p02-btn w-full justify-center" disabled={!ready} onClick={onOpen}>
            <Icon name="pen" size={14} />
            打开到创作工作台继续编辑
          </button>
          <button type="button" className="p04-act w-full" disabled={!ready} onClick={onSave}>
            <Icon name="save" size={13} />
            直接保存为新作品
          </button>
          {!ready && <p className="text-center text-[11px] text-[var(--faint)]">至少选择 1 个标题和 1 段正文</p>}
        </div>
        <div className="p04-note">
          <b className="font-medium text-[var(--ink)]">暂存不是保存，也不是收藏。</b>暂存片段只是素材；组合后打开到工作台需再保存，或直接保存，才会成为一篇历史作品（v1）。组合不会改动来源作品。
        </div>
        <div>
          <div className="flex items-center justify-between text-[11px] text-[var(--faint)]">
            <span>暂存容量</span>
            <span className={used >= STASH_LIMIT ? 'text-[#b5573a]' : ''}>
              {used} / {STASH_LIMIT}
            </span>
          </div>
          <div className="mt-1 h-[4px] overflow-hidden rounded-full bg-[var(--line-2)]">
            <div className="h-full rounded-full" style={{ width: `${Math.min(100, (used / STASH_LIMIT) * 100)}%`, background: used >= STASH_LIMIT ? '#c9694a' : 'var(--crest)' }} />
          </div>
          {used >= STASH_LIMIT && <p className="p04-msg" data-tone="err">暂存已满，新片段无法加入，请先移除不需要的内容。</p>}
        </div>
      </div>
    </div>
  )
}

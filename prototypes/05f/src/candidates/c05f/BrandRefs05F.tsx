import { useEffect, useRef, useState } from 'react'
import Icon from '../../shared/Icon'
import { fmtInt } from '../../shared/content'
import { brandActions05F } from './brandStore05f'
import {
  BRAND_TODAY,
  MAX_FILE_MB,
  MIN_PIECES,
  acceptedExt05F,
  analysisSteps05F,
  analyzeBrand05F,
  currentOf,
  diffStyle05F,
  guessPlatform05F,
  includedChars,
  includedFiles,
  includedPieces,
  md05,
  nextLabel,
  nid,
  sampleRefFile05F,
  splitPieces05F,
  type Brand05F,
  type FileKind05F,
  type RefFile05F,
} from './brand05f'

export const MIN_CHARS = 600

/* ---------------- deterministic analysis run (kept by the page so tabs can switch) ---------------- */

export type Run05F = { brandId: string; phase: 'running' | 'failed' | 'done'; step: number; error?: string } | null

export function useAnalysis05F() {
  const [run, setRun] = useState<Run05F>(null)
  const timers = useRef<number[]>([])
  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }
  useEffect(() => clear, [])
  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms))
  return {
    run,
    start(bd: Brand05F, fail: boolean) {
      clear()
      const ms = 620
      setRun({ brandId: bd.id, phase: 'running', step: 0 })
      for (let i = 1; i < analysisSteps05F.length; i++) later(() => setRun((r) => (r?.brandId === bd.id ? { ...r, step: i } : r)), i * ms)
      if (fail) later(() => setRun({ brandId: bd.id, phase: 'failed', step: 2, error: '模型服务响应超时（模拟）' }), 2.6 * ms)
      else
        later(async () => {
          if ((await brandActions05F.setDraft(bd.id, analyzeBrand05F(bd))) === null) return
          setRun({ brandId: bd.id, phase: 'done', step: analysisSteps05F.length })
        }, analysisSteps05F.length * ms)
    },
    reset() {
      clear()
      setRun(null)
    },
  }
}

/* ---------------- file intake ---------------- */

const kindOf = (name: string): FileKind05F | null => {
  const ext = name.split('.').pop()?.toLowerCase() ?? ''
  return (acceptedExt05F as string[]).includes(ext) ? (ext as FileKind05F) : null
}
const kindTile: Record<FileKind05F, { label: string; bg: string; fg: string }> = {
  txt: { label: 'TXT', bg: '#e6f2ef', fg: '#0E6E6A' },
  md: { label: 'MD', bg: '#e6f2ef', fg: '#0E6E6A' },
  docx: { label: 'DOCX', bg: '#e4edf5', fg: '#2F5D7C' },
  pdf: { label: 'PDF', bg: '#fbefe0', fg: '#9a6a1f' },
  paste: { label: '粘贴', bg: '#eef0e4', fg: '#5E6B2F' },
}

/** .txt/.md are really read and split on blank lines; .docx/.pdf parsing is simulated and labelled. */
async function intake(brandId: string, file: File) {
  const kind = kindOf(file.name)!
  const id = nid('f')
  const added = await brandActions05F.addFile(brandId, {
    id,
    name: file.name,
    kind,
    platform: guessPlatform05F(file.name),
    pieces: 0,
    chars: 0,
    uploadedAt: BRAND_TODAY,
    status: 'parsing',
    included: true,
  })
  if (added === null) return
  const fail = async (error: string) => (await brandActions05F.patchFile(brandId, id, { status: 'failed', error, included: false }))
  if (kind === 'txt' || kind === 'md') {
    file
      .text()
      .then((text) => {
        const { pieces, chars } = splitPieces05F(text)
        window.setTimeout(async () => {
          if (!pieces) fail('未识别到有效文案：内容为空或每篇少于 8 字（篇与篇之间用空行分隔）')
          else (await brandActions05F.patchFile(brandId, id, { status: 'ready', pieces, chars, text: text.slice(0, 20000) }))
        }, 650)
      })
      .catch(() => fail('读取失败，请重新上传'))
    return
  }
  window.setTimeout(async () => {
    if (kind === 'pdf' && /扫描|scan|图片|截图/i.test(file.name)) return fail('扫描件中未识别到文字，请上传可复制文本的 PDF 或 TXT（模拟解析）')
    const pieces = 3 + (file.size % 6)
    if ((await brandActions05F.patchFile(brandId, id, { status: 'ready', pieces, chars: pieces * 410 + (file.size % 97), simulated: true })) === null) return
  }, 1100)
}

/* ---------------- 参考文案 tab ---------------- */

export function Refs05F({
  bd,
  run,
  failNext,
  onFailNext,
  onAnalyze,
  onGoStyle,
  notify,
}: {
  bd: Brand05F
  run: Run05F
  failNext: boolean
  onFailNext: (v: boolean) => void
  onAnalyze: () => void
  onGoStyle: () => void
  notify: (t: string, tone?: 'ok' | 'warn') => void
}) {
  const canEdit = bd.role === 'owner'
  const inputRef = useRef<HTMLInputElement>(null)
  const [over, setOver] = useState(false)
  const [rejected, setRejected] = useState<string[]>([])
  const [paste, setPaste] = useState<string | null>(null)
  const [pasteErr, setPasteErr] = useState('')

  const take = (list: FileList | File[] | null) => {
    if (!list || !canEdit) return
    const bad: string[] = []
    let ok = 0
    Array.from(list).forEach((file) => {
      const ext = file.name.includes('.') ? `.${file.name.split('.').pop()}` : '无扩展名'
      if (!kindOf(file.name)) bad.push(`「${file.name}」不支持 ${ext} 格式，仅支持 TXT / Markdown / Word / PDF`)
      else if (file.size > MAX_FILE_MB * 1024 * 1024) bad.push(`「${file.name}」超过 ${MAX_FILE_MB} MB（${(file.size / 1048576).toFixed(1)} MB），请拆分后上传`)
      else if (file.size === 0) bad.push(`「${file.name}」是空文件，未识别到内容`)
      else if (bd.files.some((f) => f.name === file.name)) bad.push(`「${file.name}」已在列表中，如需更新请先移除旧文件`)
      else {
        intake(bd.id, file)
        ok++
      }
    })
    setRejected(bad)
    if (ok) notify(`已添加 ${ok} 个文件，正在本地解析…`)
  }

  const addPaste = async () => {
    const text = paste ?? ''
    const { pieces, chars } = splitPieces05F(text)
    if (!text.trim()) return setPasteErr('请先粘贴文案内容')
    if (!pieces) return setPasteErr('未识别到有效文案：每篇至少 8 字，多篇之间用空行分隔')
    const n = bd.files.filter((f) => f.kind === 'paste').length + 1
    const f: RefFile05F = { id: nid('f'), name: `粘贴文本 ${n}`, kind: 'paste', platform: '通用', pieces, chars, uploadedAt: BRAND_TODAY, status: 'ready', included: true, text }
    if ((await brandActions05F.addFile(bd.id, f)) === null) return
    setPaste(null)
    setPasteErr('')
    notify(`已添加粘贴文本：${pieces} 篇 · ${fmtInt(chars)} 字`)
  }

  const addSample = (scan: boolean) => {
    const name = scan ? '门店海报_扫描件.pdf' : sampleRefFile05F.name
    if (bd.files.some((f) => f.name === name)) return setRejected([`「${name}」已在列表中`])
    setRejected([])
    intake(bd.id, scan ? new File(['%PDF-1.4 scanned'], name, { type: 'application/pdf' }) : new File([sampleRefFile05F.text], name, { type: 'text/plain' }))
  }

  const files = bd.files
  const inc = includedFiles(bd)
  const pieces = includedPieces(bd)
  const chars = includedChars(bd)
  const platforms = new Set(inc.map((f) => f.platform)).size
  const parsing = files.some((f) => f.status === 'parsing')
  const cur = currentOf(bd)
  const target = nextLabel(bd)
  const checks = [
    { ok: pieces >= MIN_PIECES, label: `参与分析 ≥ ${MIN_PIECES} 篇`, now: `${pieces} 篇` },
    { ok: chars >= MIN_CHARS, label: `总字数 ≥ ${MIN_CHARS} 字`, now: `${fmtInt(chars)} 字` },
    { ok: !parsing, label: '没有解析中的文件', now: parsing ? '解析中' : '' },
  ]
  const ready = checks.every((c) => c.ok)
  const reason = !canEdit ? '查看者不能发起分析' : !ready ? `暂不能分析：${checks.find((c) => !c.ok)!.label}` : ''
  const running = run?.phase === 'running'

  return (
    <div className="grid h-full grid-cols-[minmax(0,1fr)_288px] gap-3">
      <section className="c05-card flex min-h-0 flex-col" aria-label="参考文案列表">
        <div className="flex items-center gap-2 px-4 pb-2.5 pt-3">
          <h3 className="serif text-[15px] font-semibold">参考文案</h3>
          <span className="text-[11.5px] text-[var(--faint)]">
            {files.length} 个文件 · 参与分析 {pieces} 篇 · {fmtInt(chars)} 字
          </span>
          {canEdit && (
            <button type="button" className="c05-ghost p03-sm ml-auto" onClick={() => setPaste(paste === null ? '' : null)} aria-expanded={paste !== null}>
              <Icon name="fileText" size={13} />
              粘贴文本
            </button>
          )}
        </div>
        {canEdit ? (
          <div className="px-4">
            <div
              className="p03-drop flex h-[78px] items-center gap-3.5 rounded-[10px] px-4"
              data-over={over}
              onDragOver={(e) => {
                e.preventDefault()
                setOver(true)
              }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => {
                e.preventDefault()
                setOver(false)
                take(e.dataTransfer.files)
              }}
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-white text-[var(--tide)] shadow-[0_1px_0_rgba(14,110,106,.12)]">
                <Icon name="upload" size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-medium">
                  拖拽文件到这里，或
                  <button type="button" className="mx-0.5 text-[var(--tide)] underline-offset-2 hover:underline" onClick={() => inputRef.current?.click()}>
                    选择文件
                  </button>
                </p>
                <p className="mt-0.5 text-[11.5px] text-[var(--faint)]">TXT / Markdown 本地读取 · Word / PDF 模拟解析 · 单个 ≤ {MAX_FILE_MB} MB · 多篇用空行分隔</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1 text-[11.5px]">
                <button type="button" className="text-[var(--tide)] hover:underline" onClick={() => addSample(false)}>
                  + 示例 TXT
                </button>
                <button type="button" className="text-[#9a6a1f] hover:underline" onClick={() => addSample(true)} title="演示 PDF 无法识别的失败状态">
                  + 示例扫描 PDF（失败）
                </button>
              </div>
              <input
                ref={inputRef}
                type="file"
                multiple
                accept=".txt,.md,.docx,.pdf"
                className="sr-only"
                aria-label="上传参考文案文件"
                data-testid="p03-file"
                onChange={(e) => {
                  take(e.target.files)
                  e.target.value = ''
                }}
              />
            </div>
            {rejected.length > 0 && (
              <div role="alert" className="mt-2 flex gap-2 rounded-[8px] bg-[#fdf3ef] px-3 py-2 text-[12px] leading-[18px] text-[#8a3f27]">
                <Icon name="info" size={14} className="mt-0.5 shrink-0" />
                <ul className="flex-1">
                  {rejected.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                <button type="button" aria-label="关闭错误提示" className="self-start text-[#b5573a]" onClick={() => setRejected([])}>
                  <Icon name="x" size={13} />
                </button>
              </div>
            )}
            {paste !== null && (
              <div className="p02-fade mt-2 rounded-[10px] border border-[var(--line)] bg-[var(--paper)] p-2.5">
                <textarea
                  className="p02-input p03-textarea p03-paste"
                  placeholder={'粘贴过往发布的文案，多篇之间空一行\n\n例如：下午三点，冷泡三分钟……'}
                  aria-label="粘贴参考文案"
                  aria-invalid={!!pasteErr}
                  value={paste}
                  maxLength={20000}
                  onChange={(e) => {
                    setPaste(e.target.value)
                    setPasteErr('')
                  }}
                  autoFocus
                />
                <div className="mt-1.5 flex items-center gap-2">
                  {pasteErr ? <span className="p02-err mt-0">{pasteErr}</span> : <span className="text-[11px] text-[var(--faint)]">识别 {splitPieces05F(paste).pieces} 篇 · {fmtInt(splitPieces05F(paste).chars)} 字</span>}
                  <button type="button" className="c05-ghost p03-sm ml-auto" onClick={() => setPaste(null)}>
                    取消
                  </button>
                  <button type="button" className="p02-btn p03-sm" onClick={addPaste}>
                    添加
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="mx-4 flex items-center gap-2 rounded-[10px] bg-[var(--paper)] px-3.5 py-2.5 text-[12px] text-[var(--mute)]">
            <Icon name="lock" size={13} />
            你是查看者，可以浏览参考文案，上传与移除由 {bd.owner} 管理
          </div>
        )}
        <ul className="p02-scroll mt-2.5 min-h-0 flex-1 overflow-y-auto border-t border-[var(--line-2)]" aria-label="已上传文件">
          {!files.length && (
            <li className="flex h-full flex-col items-center justify-center px-10 text-center">
              <span className="flex size-12 items-center justify-center rounded-full bg-[var(--foam)] text-[var(--tide)]">
                <Icon name="fileText" size={22} />
              </span>
              <p className="serif mt-3 text-[15px] font-semibold">还没有参考文案</p>
              <p className="mt-1 text-[12px] leading-[19px] text-[var(--faint)]">上传过往发布的笔记、口播稿或详情页，AI 会从中学习品牌语气。建议至少 {MIN_PIECES} 篇，覆盖 2 个以上平台。</p>
            </li>
          )}
          {files.map((f) => {
            const t = kindTile[f.kind]
            return (
              <li key={f.id} className="p02-row flex items-center gap-3 border-b border-[var(--line-2)] px-4 py-2.5" data-status={f.status}>
                <span className="mono flex h-[34px] w-[38px] shrink-0 items-center justify-center rounded-[7px] text-[9.5px] font-bold tracking-[0.04em]" style={{ background: t.bg, color: t.fg }}>
                  {t.label}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className={`truncate text-[13px] font-medium ${f.status === 'failed' ? 'text-[var(--mute)]' : ''}`}>{f.name}</span>
                    {f.simulated && <span className="p03-mini shrink-0">模拟解析</span>}
                  </div>
                  {f.status === 'parsing' ? (
                    <div className="mt-1 flex items-center gap-2 text-[11.5px] text-[var(--tide)]">
                      <span className="p03-bar-run h-[4px] w-[120px] overflow-hidden rounded-full bg-[var(--line-2)]" aria-hidden="true">
                        <span />
                      </span>
                      {f.kind === 'docx' || f.kind === 'pdf' ? '模拟解析中…' : '本地读取中…'}
                    </div>
                  ) : f.status === 'failed' ? (
                    <p className="mt-0.5 flex items-center gap-1 text-[11.5px] text-[#b5573a]">
                      <Icon name="info" size={12} />
                      {f.error}
                    </p>
                  ) : (
                    <p className="mt-0.5 text-[11.5px] text-[var(--faint)]">
                      {f.platform} · {f.pieces} 篇 · {fmtInt(f.chars)} 字 · {md05(f.uploadedAt)} 上传
                    </p>
                  )}
                </div>
                <label className={`flex shrink-0 items-center gap-1.5 text-[11.5px] ${f.status === 'ready' ? 'text-[var(--mute)]' : 'text-[var(--faint)]'}`}>
                  <input
                    type="checkbox"
                    role="switch"
                    className="p03-switch"
                    checked={f.included && f.status === 'ready'}
                    disabled={!canEdit || f.status !== 'ready' || running}
                    onChange={async (e) => (await brandActions05F.patchFile(bd.id, f.id, { included: e.target.checked }))}
                  />
                  参与分析
                </label>
                {canEdit && (
                  <button type="button" className="c05-icon-btn p03-icon-sm shrink-0" aria-label={`移除 ${f.name}`} title="移除" disabled={running} onClick={async () => (await brandActions05F.removeFile(bd.id, f.id))}>
                    <Icon name="x" size={14} />
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      </section>

      <section className="c05-card flex min-h-0 flex-col px-4 pb-3.5 pt-3" aria-label="AI 语气分析">
        <div className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-[6px] bg-[rgba(232,177,79,.2)] text-[#9a6a1f]">
            <Icon name="sparkles" size={14} />
          </span>
          <h3 className="serif text-[15px] font-semibold">AI 语气分析</h3>
        </div>
        <span className="p02-mock mt-2 self-start">本地规则模拟 · 未连接 DeepSeek</span>
        <div className="mt-3 flex items-baseline gap-1.5">
          <span className="serif text-[30px] font-bold leading-none">{pieces}</span>
          <span className="text-[12px] text-[var(--mute)]">篇参与分析</span>
        </div>
        <p className="mt-1 text-[11.5px] text-[var(--faint)]">
          来自 {inc.length} 个文件 · {fmtInt(chars)} 字 · {platforms} 个平台
        </p>
        <ul className="mt-3 flex flex-col gap-1.5 text-[12px]">
          {checks.map((c) => (
            <li key={c.label} className="flex items-center gap-2">
              <span className={`flex size-[15px] items-center justify-center rounded-full ${c.ok ? 'bg-[var(--tide)] text-white' : 'bg-[#f6e0d6] text-[#b5573a]'}`}>
                <Icon name={c.ok ? 'check' : 'x'} size={9} stroke={3} />
              </span>
              <span className={c.ok ? '' : 'text-[#8a3f27]'}>{c.label}</span>
              {c.now && <span className="mono ml-auto text-[11px] text-[var(--faint)]">{c.now}</span>}
            </li>
          ))}
        </ul>

        {running ? (
          <ol className="mt-3.5 flex flex-col gap-2" aria-label="分析进度" aria-live="polite">
            {analysisSteps05F.map((s, i) => {
              const st = i < run.step ? 'done' : i === run.step ? 'now' : 'todo'
              return (
                <li key={s} className={`flex items-center gap-2 text-[12px] ${st === 'todo' ? 'text-[var(--faint)]' : ''}`}>
                  <span className={`flex size-[16px] shrink-0 items-center justify-center rounded-full ${st === 'done' ? 'bg-[var(--tide)] text-white' : st === 'now' ? 'border-[1.5px] border-[var(--tide)]' : 'border border-[var(--line)]'}`}>
                    {st === 'done' ? <Icon name="check" size={9} stroke={3} /> : st === 'now' ? <span className="p03-spin p03-spin-sm" /> : null}
                  </span>
                  {s}
                </li>
              )
            })}
            <li className="mt-1 h-[4px] overflow-hidden rounded-full bg-[var(--line-2)]">
              <span className="block h-full rounded-full bg-[var(--tide)] transition-[width] duration-500" style={{ width: `${((run.step + 0.5) / analysisSteps05F.length) * 100}%` }} />
            </li>
          </ol>
        ) : run?.phase === 'failed' ? (
          <div role="alert" className="p02-fade mt-3.5 rounded-[10px] bg-[#fdf3ef] px-3 py-2.5 text-[12px] leading-[18px] text-[#8a3f27]">
            <p className="flex items-center gap-1.5 font-medium">
              <Icon name="info" size={13} />
              分析失败：{run.error}
            </p>
            <p className="mt-1">已保留参考文案与{cur ? `当前版本 ${cur.label}` : '档案'}，未生成草稿。可以稍后重试。</p>
          </div>
        ) : run?.phase === 'done' && bd.draft ? (
          <div role="status" className="p02-fade mt-3.5 rounded-[10px] bg-[var(--foam)] px-3 py-2.5 text-[12px] leading-[18px]">
            <p className="flex items-center gap-1.5 font-medium text-[var(--tide)]">
              <Icon name="check" size={13} stroke={2.4} />
              已生成 {target} 草稿 · 基于 {bd.draft.pieces} 篇
            </p>
            <ul className="mt-1 text-[var(--mute)]">
              {diffStyle05F(cur?.style ?? null, bd.draft.style)
                .lines.slice(0, 4)
                .map((l) => (
                  <li key={l} className="truncate">
                    · {l}
                  </li>
                ))}
            </ul>
          </div>
        ) : bd.draft ? (
          <p className="mt-3.5 rounded-[10px] bg-[rgba(232,177,79,.14)] px-3 py-2 text-[12px] leading-[18px] text-[#7d5a17]">
            已有未确认的 {target} 草稿（{bd.draft.origin === 'ai' ? 'AI 分析' : '人工修改'} · {bd.draft.createdAt.slice(5).replace('-', '/')}）。重新分析会覆盖草稿。
          </p>
        ) : (
          <p className="mt-3.5 text-[12px] leading-[19px] text-[var(--mute)]">
            {cur ? `对照当前版本 ${cur.label}，生成 ${target} 草稿。` : `首次分析将生成 ${target} 草稿。`}草稿确认前不会影响创作。
          </p>
        )}

        <div className="mt-auto flex flex-col gap-2 pt-3">
          {canEdit && (
            <label className="flex items-center gap-2 text-[11.5px] text-[var(--faint)]">
              <input type="checkbox" className="size-[13px] accent-[#b5573a]" checked={failNext} disabled={running} onChange={(e) => onFailNext(e.target.checked)} />
              演示：下一次分析模拟失败
            </label>
          )}
          {run?.phase === 'done' && bd.draft ? (
            <button type="button" className="p02-btn p03-lg" onClick={onGoStyle}>
              去确认风格规则
              <Icon name="arrowRight" size={14} />
            </button>
          ) : (
            <button type="button" className="p02-btn p02-btn-sand p03-lg" disabled={!canEdit || !ready || running} title={reason || undefined} onClick={onAnalyze}>
              {running ? (
                <>
                  <span className="p03-spin" aria-hidden="true" />
                  分析中 {run.step + 1}/{analysisSteps05F.length}
                </>
              ) : (
                <>
                  <Icon name={run?.phase === 'failed' ? 'refresh' : 'sparkles'} size={14} />
                  {run?.phase === 'failed' ? '重试分析' : bd.draft ? '重新分析语气' : '开始分析语气'}
                </>
              )}
            </button>
          )}
          {reason && !running && <p className="text-center text-[11px] text-[#9a5a3a]">{reason}</p>}
        </div>
      </section>
    </div>
  )
}

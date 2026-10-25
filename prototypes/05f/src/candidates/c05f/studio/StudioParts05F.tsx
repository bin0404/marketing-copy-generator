import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode, type Ref } from 'react'
import Icon from '../../../shared/Icon'
import ProductArt from '../../../shared/ProductArt'
import { art05 } from '../../c05/theme05'
import { STAR06 } from '../../c06/theme06'
import {
  LIMITS05S,
  audiencePresets05S,
  factId05S,
  frameScenes05S,
  goalById05S,
  goals05S,
  lengthPresets05S,
  phrases05S,
  styleOptions05S,
  type Brief05S,
  type Fact05S,
  type Token05S,
} from './studio05f'

/** Counts changes of `value` after mount: 0 on the first render, so one-shot bursts never fire on load. */
export function useBump(value: string | number) {
  const prev = useRef(value)
  const n = useRef(0)
  if (prev.current !== value) {
    prev.current = value
    n.current += 1
  }
  return n.current
}

export const cssVars = (vars: Record<string, string | number>) => vars as CSSProperties

/** A numeral that rolls in whenever it changes; the text itself updates immediately. */
export function Roll({ value, className = '' }: { value: string | number; className?: string }) {
  return (
    <span className={`st-roll ${className}`}>
      <span key={value} className="st-roll-in">
        {value}
      </span>
    </span>
  )
}

/** 06's sticker star, bursting once per change (rest pose is hidden, so motion-off shows nothing). */
export function Spark({ n, className = '' }: { n: number; className?: string }) {
  if (!n) return null
  return (
    <svg key={n} className={`st-spark ${className}`} width="13" height="13" viewBox="-2 -2 28 28" aria-hidden="true">
      <path d={STAR06} fill="var(--sand)" stroke="var(--abyss)" strokeWidth="2" strokeLinejoin="round" />
    </svg>
  )
}

export function SectionHead({ no, title, note }: { no: string; title: string; note?: string }) {
  return (
    <div className="st-head">
      <span className="st-no">{no}</span>
      <h2 className="st-title">{title}</h2>
      {note && <span className="st-head-note">{note}</span>}
    </div>
  )
}

/** Label + control with the drawn ink line on focus; `missing` + `nudge` shake it after a blocked 起笔. */
export function Field({
  label,
  htmlFor,
  hint,
  missing,
  nudge = 0,
  className = '',
  children,
}: {
  label: string
  htmlFor?: string
  hint?: ReactNode
  missing?: boolean
  nudge?: number
  className?: string
  children: ReactNode
}) {
  return (
    <div className={`st-field ${className}`} data-missing={missing || undefined} data-nudge={missing && nudge ? (nudge % 2 ? 'a' : 'b') : undefined}>
      <div className="st-label">
        <label htmlFor={htmlFor}>{label}</label>
        {missing ? <span className="st-req">必填</span> : hint && <span className="st-hint">{hint}</span>}
      </div>
      <div className="st-inkwrap">
        {children}
        <i className="st-ink" aria-hidden="true" />
      </div>
    </div>
  )
}

/** Keyword / tag input: Enter, comma or 、 adds; Backspace on an empty draft removes the last chip. */
export function ChipField({
  id,
  values,
  onChange,
  max,
  prefix = '',
  placeholder,
}: {
  id: string
  values: string[]
  onChange: (next: string[]) => void
  max: number
  prefix?: string
  placeholder: string
}) {
  const [draft, setDraft] = useState('')
  const [error, setError] = useState('')
  const composing = useRef(false)
  const norm = (raw: string) => {
    const t = prefix ? raw.replace(/^#+/, '') : raw
    return t ? `${prefix}${t}` : ''
  }
  const add = (raw: string) => {
    const additions = raw.split(/[,，、\n]/).map(norm).filter(v=>v && !values.includes(v))
    const next = [...new Set([...values, ...additions])]
    if(next.length > max || next.some(v=>v.length>1000)) { setError(`最多 ${max} 项，每项最多 1000 字；完整编辑文本已保留`);setDraft(raw);return }
    onChange(next); setDraft(''); setError('')
  }
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault()
      add(draft)
    } else if (e.key === 'Backspace' && !draft && values.length) {
      onChange(values.slice(0, -1))
    }
  }
  const full = values.length >= max
  return (
    <div className="st-chips">
      {values.map((v) => (
        <span key={v} className="st-chip">
          {v}
          <button type="button" className="st-chip-x" aria-label={`移除 ${v}`} onClick={() => onChange(values.filter((x) => x !== v))}>
            <Icon name="x" size={10} stroke={2.4} />
          </button>
        </span>
      ))}
      <input
        id={id}
        value={draft}
        aria-invalid={!!error}
        ref={node=>{node?.setCustomValidity(error || (draft ? '请按回车添加完整关键词或标签' : ''))}}
        onCompositionStart={()=>{composing.current=true}}
        onCompositionEnd={()=>{composing.current=false}}
        placeholder={full ? `已达上限 ${max} 个` : placeholder}
        onChange={(e) => { setDraft(e.target.value);setError('');if(!composing.current && /[,，、]$/.test(e.target.value))add(e.target.value) }}
        onKeyDown={onKey}
        onBlur={() => draft && add(draft)}
        className="st-chip-input"
      />
      {error && <span role="alert" className="st-req">{error}</span>}
    </div>
  )
}

export function FactList({ facts, onChange, missing, nudge }: { facts: Fact05S[]; onChange: (next: Fact05S[]) => void; missing: boolean; nudge: number }) {
  const [draft, setDraft] = useState('')
  const full = facts.length >= LIMITS05S.facts
  const add = () => {
    const t = draft
    if (!t || full) return
    onChange([...facts, { id: factId05S(), text: t }])
    setDraft('')
  }
  return (
    <div className="st-card st-facts" data-missing={missing || undefined} data-nudge={missing && nudge ? (nudge % 2 ? 'a' : 'b') : undefined}>
      <ol className="st-fact-list">
        {facts.map((f, i) => (
          <li key={f.id} className="st-fact">
            <span className="st-fact-no">{String(i + 1).padStart(2, '0')}</span>
            <input
              aria-label={`商品事实 ${i + 1}`}
              value={f.text}
              onChange={(e) => onChange(facts.map((x) => (x.id === f.id ? { ...x, text: e.target.value } : x)))}
              className="st-fact-input"
            />
            <button type="button" className="st-fact-x" aria-label={`删除事实 ${i + 1}`} onClick={() => onChange(facts.filter((x) => x.id !== f.id))}>
              <Icon name="x" size={12} />
            </button>
          </li>
        ))}
      </ol>
      <div className="st-inkwrap st-fact-add">
        <Icon name="plus" size={13} className="shrink-0 text-[var(--faint)]" />
        <input
          aria-label="新增商品事实"
          value={draft}
          ref={node=>{node?.setCustomValidity(draft ? '请添加商品事实或清空编辑框后起笔' : '')}}
          disabled={full}
          placeholder={full ? `最多 ${LIMITS05S.facts} 条` : missing ? '至少写一条可核实的事实' : '补充一条可核实的事实，回车添加'}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
              e.preventDefault()
              add()
            }
          }}
          className="st-fact-input"
        />
        <button type="button" className="st-mini" disabled={!draft.trim() || full} onClick={add}>
          添加
        </button>
        <i className="st-ink" aria-hidden="true" />
      </div>
    </div>
  )
}

/* ---------------- 母稿 sentence ---------------- */

function Echo({ text, fallback }: { text: string; fallback: string }) {
  return (
    <span key={text} className={`st-echo${text ? '' : ' st-echo-empty'}`}>
      {text || fallback}
    </span>
  )
}

function Token({ id, label, text, active, onPick }: { id: Token05S; label: string; text: string; active: boolean; onPick: (t: Token05S) => void }) {
  const n = useBump(text)
  return (
    <button
      type="button"
      className="st-token"
      data-active={active || undefined}
      aria-expanded={active}
      aria-controls="st-palette"
      aria-label={`${label}：${text}`}
      onClick={() => onPick(id)}
    >
      <span key={text} className="st-token-val">
        {text}
      </span>
      <Spark n={n} />
    </button>
  )
}

/** The brief read back as one sentence; every setting in it is a token that opens its editor below. */
export function Sentence({ b, active, onPick, onImages }: { b: Brief05S; active: Token05S; onPick: (t: Token05S) => void; onImages: () => void }) {
  const images = b.images ? `配 ${b.images} 张图` : '不配图'
  const nImg = useBump(images)
  const token = (id: Token05S, label: string, text: string) => <Token id={id} label={label} text={text} active={active === id} onPick={onPick} />
  return (
    <p className="st-sentence">
      为「<Echo text={b.name.trim()} fallback="未命名商品" />」写一组「<Echo text={b.theme.trim()} fallback="未定主题" />」主题的文案，写给
      {token('audience', '目标受众', b.audience.trim() || '未定读者')}，为了{token('goal', '营销目标', (goalById05S[b.goal as keyof typeof goalById05S]?.label ?? b.goal) || '未选择目标')}，用
      {token('style', '文案风格', b.styles.length ? b.styles.join('、') : '自然')}的语气，每篇{token('length', '字数范围', b.unlimited ? '不限' : `${b.min === '' ? '未设下限' : b.min}–${b.max === '' ? '未设上限' : b.max} 字`)}，
      <button type="button" className="st-token" aria-label={`配图数量：${images}，前往配图设置`} onClick={onImages}>
        <span key={images} className="st-token-val">
          {images}
        </span>
        <Spark n={nImg} />
      </button>
      。
    </p>
  )
}

/* ---------------- contextual palette ---------------- */

const paletteMeta: Record<Token05S, { title: string; note: string }> = {
  audience: { title: '目标受众', note: '选一个常用人群，或直接改写成你的读者' },
  goal: { title: '营销目标', note: '决定文案的结构与结尾的行动引导' },
  style: { title: '文案风格', note: `最多 ${LIMITS05S.styles} 个 · 保留每一个已选风格` },
  length: { title: '字数范围', note: '每篇文案的目标篇幅，上下限可独立留空，不限与上下限冲突时需自行确认' },
}

const { lenMin, lenMax, lenStep } = LIMITS05S
const R0 = Math.sqrt(lenMin)
const R1 = Math.sqrt(lenMax)
/** Square-root scale, so the common 80–400 字 range gets most of the track. */
const toPos = (v: number) => Math.round(((Math.sqrt(v) - R0) / (R1 - R0)) * 1000)
const fromPos = (p: number) => Math.min(lenMax, Math.max(lenMin, Math.round((R0 + (p / 1000) * (R1 - R0)) ** 2 / lenStep) * lenStep))

function LengthEditor({ b, patch }: { b: Brief05S; patch: (p: Partial<Brief05S>) => void }) {
  return (
    <div className="st-length">
      <div className="st-range" style={cssVars({ '--a': `${toPos(Number(b.min)||lenMin) / 10}%`, '--b': `${toPos(Number(b.max)||lenMax) / 10}%` })}>
        <span className="st-range-track" aria-hidden="true">
          <i className="st-range-fill" />
        </span>
        <input
          type="range"
          aria-label="最少字数"
          aria-valuetext={`最少 ${b.min} 字`}
          min={0}
          max={1000}
          value={toPos(Number(b.min)||lenMin)}
          onChange={(e) => patch({ min: fromPos(+e.target.value) })}
        />
        <input
          type="range"
          aria-label="最多字数"
          aria-valuetext={`最多 ${b.max} 字`}
          min={0}
          max={1000}
          value={toPos(Number(b.max)||lenMax)}
          onChange={(e) => patch({ max: fromPos(+e.target.value) })}
        />
      </div>
      <div className="st-range-scale" aria-hidden="true">
        {[50, 200, 500, 1000, 2000].map((v) => (
          <span key={v} style={cssVars({ '--x': `${toPos(v) / 10}%` })}>
            {v}
          </span>
        ))}
      </div>
      <div className="st-opts">
        <label>字数下限<input className="st-input st-input-sm" aria-label="字数下限" inputMode="numeric" value={b.min} onChange={e=>patch({min:e.target.value})}/></label>
        <label>字数上限<input className="st-input st-input-sm" aria-label="字数上限" inputMode="numeric" value={b.max} onChange={e=>patch({max:e.target.value})}/></label>
        <label><input type="checkbox" checked={!!b.unlimited} onChange={e=>patch({unlimited:e.target.checked})}/>不限字数</label>
      </div>
      <div className="st-opts">
        {lengthPresets05S.map((p) => (
          <button key={p.label} type="button" className="st-opt" aria-pressed={b.min === p.min && b.max === p.max} onClick={() => patch({ min: p.min, max: p.max })}>
            {p.label}
            <span className="st-opt-sub">
              {p.min}–{p.max} · {p.note}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}

export function Palette({ field, b, patch, brandTraits }: { field: Token05S; b: Brief05S; patch: (p: Partial<Brief05S>) => void; brandTraits: string[] }) {
  const meta = paletteMeta[field]
  const toggleStyle = (s: string) => {
    if (b.styles.includes(s)) patch({ styles: b.styles.filter((x) => x !== s) })
    else patch({ styles: [...b.styles, s] })
  }
  return (
    <div id="st-palette" className="st-palette" role="group" aria-label={`编辑${meta.title}`}>
      <div key={field} className="st-palette-in">
        <div className="st-palette-head">
          <span className="st-palette-title">{meta.title}</span>
          <span className="st-palette-note">{meta.note}</span>
        </div>
        {field === 'audience' && (
          <>
            <div className="st-opts">
              {audiencePresets05S.map((a) => (
                <button key={a} type="button" className="st-opt" aria-pressed={b.audience === a} onClick={() => patch({ audience: a })}>
                  {a}
                </button>
              ))}
            </div>
            <div className="st-inkwrap mt-2">
              <input
                aria-label="自定义目标受众"
                value={b.audience}
                placeholder="用一句话描述你的读者"
                onChange={(e) => patch({ audience: e.target.value })}
                className="st-input st-input-sm"
              />
              <i className="st-ink" aria-hidden="true" />
            </div>
          </>
        )}
        {field === 'goal' && (
          <div className="st-goals">
            {goals05S.map((g) => {
              const on = b.goal === g.id
              return (
                <button key={g.id} type="button" className="st-goal" aria-pressed={on} onClick={() => patch({ goal: g.id })}>
                  <span key={String(on)} className="st-goal-icon">
                    <Icon name={g.icon} size={15} />
                  </span>
                  <span className="st-goal-label">{g.label}</span>
                  <span className="st-goal-hint">{g.hint}</span>
                </button>
              )
            })}
          </div>
        )}
        {field === 'style' && (
          <div className="st-opts">
            {styleOptions05S.map((s) => {
              const fromBrand = brandTraits.includes(s)
              return (
                <button key={s} type="button" className="st-opt" aria-pressed={b.styles.includes(s)} onClick={() => toggleStyle(s)}>
                  {s}
                  {fromBrand && (
                    <span className="st-opt-brand" title="与所选品牌风格一致">
                      <svg width="9" height="9" viewBox="0 0 24 24" aria-hidden="true">
                        <path d={STAR06} fill="currentColor" />
                      </svg>
                      品牌
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        )}
        {field === 'length' && <LengthEditor b={b} patch={patch} />}
      </div>
    </div>
  )
}

/* ---------------- letter: natural-language requirements ---------------- */

export function LetterNote({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [inserted, setInserted] = useState(0)
  const insert = (p: string) => {
    if (value.includes(p)) return
    const sep = value.trim() && !/[。；;，,！？\s]$/.test(value) ? '；' : ''
    onChange(`${value}${sep}${p}`)
    setInserted((n) => n + 1)
  }
  return (
    <div className="st-note">
      <div className="st-label">
        <label htmlFor="st-extra">补充需求</label>
        <span className="st-hint">用自然语言写下任何要求，会与上方设置一起理解</span>
      </div>
      <div className="st-inkwrap st-paperwrap">
        <textarea
          id="st-extra"
          className="st-paper"
          value={value}
          placeholder="例如：开头先写一个办公室午后的小场景；价格只提一次；结尾提醒大家收藏。"
          onChange={(e) => onChange(e.target.value)}
        />
        <i className="st-ink" aria-hidden="true" />
      </div>
      <div className="st-note-foot">
        <div className="st-phrases" role="group" aria-label="常用补充">
          {phrases05S.map((p) => {
            const has = value.includes(p)
            return (
              <button key={p} type="button" className="st-phrase" aria-pressed={has} onClick={() => insert(p)}>
                <span key={String(has)} className="st-phrase-icon">
                  <Icon name={has ? 'check' : 'plus'} size={11} stroke={2.2} />
                </span>
                {p}
              </button>
            )
          })}
        </div>
        <span key={inserted} className={`st-count${inserted ? ' st-count-bump' : ''}`}>
          {value.length} / {LIMITS05S.extra}
        </span>
      </div>
    </div>
  )
}

/* ---------------- 0–9 image frames ---------------- */

export function ImageFrames({ value, onChange, frameRef }: { value: number; onChange: (n: number) => void; frameRef: Ref<HTMLButtonElement> }) {
  const [hover, setHover] = useState<number | null>(null)
  // Frames added by this change stagger from the previous count, so only new ones animate in.
  const prev = useRef(value)
  const base = prev.current
  useEffect(() => {
    prev.current = value
  }, [value])
  const preview = hover ?? value
  return (
    <div className="st-imgs">
      <div className="st-imgs-head">
        <span className="st-label m-0" id="st-imgs-label">
          配图数量
        </span>
        <span className="st-imgs-count">
          <Roll value={value} className="st-imgs-num" /> 张
        </span>
        <span className="st-hint">0–9 张 · 画框为数量示意</span>
        <button type="button" className="st-mini ml-auto" aria-pressed={value === 0} onClick={() => onChange(0)}>
          不配图
        </button>
      </div>
      <div className="st-frames" role="group" aria-labelledby="st-imgs-label" onMouseLeave={() => setHover(null)}>
        {Array.from({ length: LIMITS05S.images }, (_, i) => {
          const n = i + 1
          const on = n <= value
          return (
            <button
              key={n}
              ref={n === Math.max(1, value) ? frameRef : undefined}
              type="button"
              className="st-frame"
              data-on={on || undefined}
              data-preview={n <= preview || undefined}
              aria-label={`配 ${n} 张图`}
              aria-pressed={n === value}
              onClick={() => onChange(n)}
              onMouseEnter={() => setHover(n)}
            >
              {on ? (
                <span className="st-frame-art" aria-hidden="true" style={cssVars({ '--i': Math.max(0, i - base) })}>
                  <ProductArt scene={frameScenes05S[i % frameScenes05S.length]} p={art05} />
                </span>
              ) : (
                <span className="st-frame-no">{n}</span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}

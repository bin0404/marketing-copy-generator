import {runDemo05F,useDemoRevision05F,demoRevision05F} from './demoExecutionUI05f'
import { serviceMode05F } from '../../shared/service05f'
import { storageNotice } from '../../shared/storage'
import { generateJob05F } from './generationService05f'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import Icon, { type IconName } from '../../shared/Icon'
import { fmtInt } from '../../shared/content'
import { Mock05F, Modal05F } from './Dialogs05F'
import { analyze05F, md, scopeLabel, TODAY, type Analysis05F, type Brief05F, type Strategy05F, type Summary05F } from './sales05f'

/* ---------------- simulated generation run ---------------- */

export const analysisSteps05F = ['读取筛选范围内的销售记录', '识别爆款商品与销售峰值', '对照营销节点与上一周期', '生成建议并逐条核对数据依据']
const STEP_MS = 430

type Run05F = { phase: 'idle' | 'running' | 'done'; step: number; result: Analysis05F | null; key: string }

/**
 * Local, rule-based stand-in for the AI call: it steps through a short progress sequence
 * and then evaluates analyze05F on the summary captured when the user pressed generate.
 */
export function useAnalysis05F() {
  const [run, setRun] = useState<Run05F>({ phase: 'idle', step: 0, result: null, key: '' })
  const demoRevision=useDemoRevision05F()
  const [picked, setPicked] = useState<string[]>([])
  const timers = useRef<number[]>([])
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), [])

  useEffect(()=>{if(!serviceMode05F){timers.current.forEach(t=>window.clearTimeout(t));setRun({phase:'idle',step:0,result:null,key:''});setPicked([])}},[demoRevision])
  const generate = (s: Summary05F, key: string) => {
    if (serviceMode05F) {
      if (run.phase === 'running') return
      const facts = analyze05F(s); if (!facts) return
      setRun(r => ({...r, phase:'running',step:0}))
      void generateJob05F({kind:'solution',prompt:'依据当前销售事实生成营销建议，不编造利润、库存或客流。',count:1,context:{analysis:facts}}).then(job => {
        const output=job.outputs[0]; if (!output?.strategies) throw new Error('营销方案结构不合法')
        setRun({phase:'done',step:analysisSteps05F.length,key,result:{...facts,strategies:output.strategies}}); setPicked([])
      }).catch(e => { setRun(r=>({...r,phase:r.result?'done':'idle'}));storageNotice(e instanceof Error?e.message:'方案生成失败') })
      return
    }
    if(run.phase==='running')return
    const revision=demoRevision05F();setRun(r=>({...r,phase:'running'}))
    void runDemo05F('solution').then(()=>{
      if(revision!==demoRevision05F())return
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
    setRun((r) => ({ ...r, phase: 'running', step: 0 }))
    analysisSteps05F.forEach((_, i) => timers.current.push(window.setTimeout(() => setRun((r) => ({ ...r, step: i + 1 })), STEP_MS * (i + 1))))
    timers.current.push(
      window.setTimeout(() => {
        const result = analyze05F(s)
        setRun({ phase: 'done', step: analysisSteps05F.length, result, key })
        // Nothing is pre-selected: the user opts in to each suggestion before it reaches P01.
        setPicked([])
      }, STEP_MS * analysisSteps05F.length + 240),
    )
    }).catch(e=>{setRun(r=>({...r,phase:r.result?'done':'idle'}));storageNotice((e as Error).message)})
  }
  const toggle = (id: string) => setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]))
  return { run, picked, generate, toggle }
}

export function briefFrom05F(r: Analysis05F, picked: string[]): Brief05F {
  return {
    scope: r.scope,
    totals: r.totals,
    top: r.top,
    strategies: r.strategies.filter((x) => picked.includes(x.id)).map((x) => ({ label: x.label, title: x.title, fact: x.facts[0] })),
    caveat: serviceMode05F ? '基于账户数据的分析摘要，需人工复核' : '基于模拟数据的分析摘要，仅作创作参考',
    createdAt: `${md(TODAY)} ${new Date().toTimeString().slice(0, 5)}`,
  }
}

/* ---------------- view ---------------- */

const kindMeta: Record<Strategy05F['kind'], { icon: IconName; color: string; tint: string; looks: string }> = {
  hero: { icon: 'star', color: '#0E6E6A', tint: 'rgba(14,110,106,.11)', looks: '商品销售额排行、占比、单日峰值' },
  traffic: { icon: 'trendUp', color: '#1E9A8B', tint: 'rgba(47,179,163,.14)', looks: '销售峰值、营销节点、周末与工作日' },
  promo: { icon: 'layers', color: '#A87623', tint: 'rgba(212,155,58,.15)', looks: '品类 / 商品结构与上一周期变化' },
  convert: { icon: 'target', color: '#4F6F6C', tint: 'rgba(91,116,114,.13)', looks: '客单价、件单比、订单量' },
}
const kinds: Strategy05F['kind'][] = ['hero', 'traffic', 'promo', 'convert']
const kindLabel: Record<Strategy05F['kind'], string> = { hero: '爆款推广', traffic: '引流拉新', promo: '组合促销', convert: '转化改善' }

/** Numbers inside evidence lines are set in mono so they read as data. */
function hl(text: string): ReactNode {
  return text.split(/(¥[\d,.]+|[+\-−]?\d+(?:\.\d+)?%|\d+(?:\.\d+)? 倍)/g).map((part, i) =>
    i % 2 ? (
      <b key={i} className="mono font-semibold text-[var(--ink)]">
        {part}
      </b>
    ) : (
      part
    ),
  )
}

type Props = {
  s: Summary05F
  run: Run05F
  stale: boolean
  picked: string[]
  onGenerate: () => void
  onToggle: (id: string) => void
  onUse: () => void
}

export function Marketing05F({ s, run, stale, picked, onGenerate, onToggle, onUse }: Props) {
  const r = run.phase === 'done' ? run.result : null
  const entered = s.coverage.recorded + s.coverage.zero
  return (
    <div className="flex h-full flex-col gap-3">
      <section className="relative shrink-0 overflow-hidden rounded-[12px] bg-[var(--abyss)] px-5 pb-3.5 pt-4 text-white shadow-[0_18px_34px_-24px_rgba(6,43,47,.9)]">
        <svg aria-hidden="true" className="pointer-events-none absolute -right-6 top-0 h-full w-[420px] opacity-[.16]" viewBox="0 0 420 130" fill="none">
          {[0, 1, 2, 3].map((i) => (
            <path
              key={i}
              d={`M0 ${70 + i * 14} C 70 ${46 + i * 14}, 140 ${96 + i * 14}, 210 ${70 + i * 14} S 350 ${46 + i * 14}, 420 ${70 + i * 14}`}
              stroke="#5FD0BF"
              strokeWidth={1.2}
            />
          ))}
        </svg>
        <div className="relative flex items-start gap-6">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 text-[12px] text-[#9fd3cb]">
              <Icon name="sparkles" size={14} />
              <span className="font-medium tracking-[0.04em]">AI 营销分析</span>
              <span className="rounded-[4px] border border-[rgba(159,211,203,.35)] px-1.5 text-[10.5px] leading-[17px]">{serviceMode05F ? '服务端生成 · 按成功交付计量' : '本地规则模拟 · 未连接模型'}</span>
              <span className="rounded-[4px] bg-[rgba(242,196,109,.2)] px-1.5 text-[10.5px] leading-[17px] text-[#f5d391]">{serviceMode05F ? '账户数据' : '模拟数据'}</span>
            </div>
            <h3 className="serif mt-2 truncate text-[20px] font-semibold leading-tight">
              {r ? r.headline : run.phase === 'running' ? '正在分析当前筛选数据…' : '基于当前筛选数据，生成可追溯依据的营销建议'}
            </h3>
            <p className="mono mt-1.5 truncate text-[11.5px] text-[#8fb7b1]">
              {r
                ? `${r.scope} · 基于 ${fmtInt(r.recordCount)} 条记录`
                : `${scopeLabel(s.f)} · ${fmtInt(s.records.length)} 条记录 · 已录入 ${entered}/${s.coverage.days} 天 · 未录入日不计为 0`}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2 pt-1">
            <button type="button" className="p02-btn p02-btn-sand" onClick={onGenerate} disabled={run.phase === 'running' || !s.records.length}>
              <Icon name={run.phase === 'done' ? 'refresh' : 'sparkles'} size={15} />
              {run.phase === 'running' ? '分析中…' : run.phase === 'done' ? '重新生成' : '生成营销建议'}
            </button>
            <button
              type="button"
              onClick={onUse}
              disabled={!r || !picked.length}
              title={r && !picked.length ? '请先勾选要用于创作的建议' : undefined}
              className="inline-flex h-8 items-center gap-1.5 rounded-[7px] border border-[rgba(159,211,203,.4)] px-3 text-[13px] text-white transition-colors hover:bg-[rgba(255,255,255,.08)] disabled:border-[rgba(159,211,203,.18)] disabled:text-[#6f9893]"
            >
              <Icon name="pen" size={14} />
              用于创作{r ? (picked.length ? ` · 已选 ${picked.length}` : ' · 请先勾选') : ''}
            </button>
          </div>
        </div>
        {r && stale && (
          <div className="p02-fade relative mt-3 flex items-center gap-2 rounded-[8px] bg-[rgba(242,196,109,.14)] px-3 py-1.5 text-[12px] text-[#f5d391]">
            <Icon name="info" size={14} />
            筛选条件或数据已变化，下方建议仍基于上次的范围。
            <button type="button" onClick={onGenerate} className="ml-auto font-medium text-[#ffe2a6] underline-offset-2 hover:underline">
              按当前筛选重新生成
            </button>
          </div>
        )}
      </section>

      <div className="p02-scroll -mr-1 min-h-0 flex-1 overflow-y-auto pr-1">
        {run.phase === 'running' && <Progress05F step={run.step} />}
        {run.phase === 'done' && !r && (
          <div className="c05-card flex h-full flex-col items-center justify-center gap-2 text-[13px] text-[var(--mute)]">
            <Icon name="filter" size={22} className="text-[var(--faint)]" />
            当前筛选下没有销售额大于 0 的记录，无法生成建议。请放宽筛选后重试。
          </div>
        )}
        {r ? (
          <div className="grid grid-cols-2 gap-3" key={run.key + r.recordCount}>
            {r.strategies.map((st, i) => (
              <StrategyCard05F key={st.id} st={st} index={i} picked={picked.includes(st.id)} onToggle={() => onToggle(st.id)} />
            ))}
            <div className="col-span-2 flex gap-2.5 rounded-[10px] border border-dashed border-[var(--line)] bg-[var(--paper)] px-4 py-3 text-[11.5px] leading-[19px] text-[var(--mute)]">
              <Icon name="info" size={14} className="mt-[2px] shrink-0 text-[var(--faint)]" />
              <div>
                <b className="font-medium text-[var(--ink)]">分析边界</b>
                {r.caveats.map((c) => (
                  <span key={c}> · {c}</span>
                ))}
              </div>
            </div>
          </div>
        ) : (
          run.phase !== 'done' && (
            <div className={`grid grid-cols-2 gap-3 ${run.phase === 'running' ? 'mt-3' : ''}`}>
              {kinds.map((k) => (
                <Placeholder05F key={k} kind={k} running={run.phase === 'running'} />
              ))}
            </div>
          )
        )}
      </div>
    </div>
  )
}

function Progress05F({ step }: { step: number }) {
  return (
    <div className="c05-card px-4 py-3" role="status" aria-live="polite">
      <div className="mb-2.5 h-[3px] overflow-hidden rounded-full bg-[var(--line-2)]">
        <div className="h-full origin-left rounded-full bg-[var(--tide)] transition-transform duration-300" style={{ transform: `scaleX(${step / analysisSteps05F.length})` }} />
      </div>
      <ol className="grid grid-cols-4 gap-3">
        {analysisSteps05F.map((label, i) => {
          const state = i < step ? 'done' : i === step ? 'now' : 'todo'
          return (
            <li key={label} className={`flex items-start gap-1.5 text-[11.5px] leading-[17px] ${state === 'todo' ? 'text-[var(--faint)]' : 'text-[var(--ink)]'}`}>
              <span
                className={`mt-[1px] flex size-[15px] shrink-0 items-center justify-center rounded-full ${
                  state === 'done' ? 'bg-[var(--tide)] text-white' : state === 'now' ? 'border-[1.5px] border-[var(--tide)]' : 'border border-[var(--line)]'
                }`}
              >
                {state === 'done' && <Icon name="check" size={10} stroke={2.6} />}
                {state === 'now' && <span className="c05-ping size-[5px] rounded-full bg-[var(--tide)]" />}
              </span>
              {label}
            </li>
          )
        })}
      </ol>
    </div>
  )
}

function Placeholder05F({ kind, running }: { kind: Strategy05F['kind']; running: boolean }) {
  const m = kindMeta[kind]
  return (
    <div className="c05-card flex h-[176px] flex-col px-4 py-3.5">
      <div className="flex items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-[7px]" style={{ background: m.tint, color: m.color }}>
          <Icon name={m.icon} size={15} />
        </span>
        <span className="text-[12.5px] font-semibold" style={{ color: m.color }}>
          {kindLabel[kind]}
        </span>
      </div>
      {running ? (
        <div className="mt-3 flex flex-col gap-2">
          {[78, 92, 64, 84].map((w, i) => (
            <span key={i} className="c05-shimmer h-[10px] rounded-full bg-[var(--line-2)]" style={{ width: `${w}%` }} />
          ))}
        </div>
      ) : (
        <>
          <p className="mt-3 text-[12px] leading-[19px] text-[var(--mute)]">
            将查看：<span className="text-[var(--ink)]">{m.looks}</span>
          </p>
          <p className="mt-auto flex items-center gap-1.5 text-[11.5px] text-[var(--faint)]">
            <Icon name="database" size={12} />
            生成后每条建议都会列出对应的数据依据
          </p>
        </>
      )}
    </div>
  )
}

function StrategyCard05F({ st, index, picked, onToggle }: { st: Strategy05F; index: number; picked: boolean; onToggle: () => void }) {
  const m = kindMeta[st.kind]
  return (
    <article
      className="c05-card p02-in flex flex-col px-4 pb-3.5 pt-3"
      style={{ animationDelay: `${index * 70}ms`, boxShadow: picked ? `inset 0 0 0 1.5px ${m.color}` : undefined }}
      aria-label={`${st.label}：${st.title}`}
    >
      <header className="flex items-center gap-2">
        <span className="flex size-7 items-center justify-center rounded-[7px]" style={{ background: m.tint, color: m.color }}>
          <Icon name={m.icon} size={15} />
        </span>
        <span className="text-[12.5px] font-semibold" style={{ color: m.color }}>
          {st.label}
        </span>
        <span className="rounded-[4px] bg-[var(--foam)] px-1.5 text-[10.5px] leading-[18px] text-[var(--mute)]">置信度 {st.confidence}</span>
        <label className="ml-auto flex items-center gap-1.5 text-[11.5px] text-[var(--mute)]">
          <input type="checkbox" checked={picked} onChange={onToggle} className="size-[14px] accent-[#0E6E6A]" />
          用于创作
        </label>
      </header>
      <h4 className="serif mt-2 text-[15.5px] font-semibold leading-snug">{st.title}</h4>
      <div className="mt-2 rounded-[8px] bg-[var(--foam)] px-3 py-2">
        <div className="mb-0.5 flex items-center gap-1 text-[10.5px] font-medium text-[var(--tide)]">
          <Icon name="database" size={11} />
          数据依据
        </div>
        <ul>
          {st.facts.map((f) => (
            <li key={f} className="flex gap-1.5 text-[12px] leading-[19px] text-[var(--mute)]">
              <span className="mt-[8px] size-[4px] shrink-0 rounded-full bg-[var(--tide)]" />
              <span>{hl(f)}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-2">
        <div className="mb-0.5 text-[10.5px] font-medium text-[var(--faint)]">建议动作</div>
        <ol>
          {st.actions.map((a, i) => (
            <li key={a} className="flex gap-1.5 text-[12px] leading-[19px]">
              <span className="mono shrink-0 text-[var(--faint)]">{i + 1}.</span>
              <span>{a}</span>
            </li>
          ))}
        </ol>
      </div>
    </article>
  )
}

/* ---------------- 用于创作 · 确认 ---------------- */

/** Confirms which suggestions travel to P01; nothing is handed over until the user confirms. */
export function UseBriefDialog05F({ r, picked, onClose, onConfirm }: { r: Analysis05F; picked: string[]; onClose: () => void; onConfirm: () => void }) {
  const chosen = r.strategies.filter((x) => picked.includes(x.id))
  return (
    <Modal05F
      title="将营销建议用于创作"
      meta={<Mock05F />}
      width={560}
      onClose={onClose}
      footer={
        <>
          <span className="text-[11.5px] text-[var(--faint)]">可在 P01 随时移除这份参考</span>
          <span className="ml-auto" />
          <button type="button" className="c05-outline" onClick={onClose}>
            取消
          </button>
          <button type="button" className="p02-btn" disabled={!chosen.length} onClick={onConfirm}>
            <Icon name="pen" size={14} />
            确认关联并前往创作
          </button>
        </>
      }
    >
      <p className="text-[12.5px] text-[var(--mute)]">
        已选 <b className="mono text-[var(--ink)]">{chosen.length}</b> 条建议 · <span className="mono">{r.scope}</span> · 基于 {fmtInt(r.recordCount)} 条记录
      </p>
      <ul className="mt-2.5 flex flex-col gap-2">
        {chosen.map((st) => {
          const m = kindMeta[st.kind]
          return (
            <li key={st.id} className="flex gap-2.5 rounded-[10px] border border-[var(--line)] px-3 py-2.5">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-[7px]" style={{ background: m.tint, color: m.color }}>
                <Icon name={m.icon} size={15} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2 text-[13px]">
                  <span className="shrink-0 text-[12px] font-semibold" style={{ color: m.color }}>
                    {st.label}
                  </span>
                  <span className="truncate font-medium">{st.title}</span>
                </span>
                <span className="mt-0.5 block truncate text-[11.5px] text-[var(--mute)]">依据：{st.facts[0]}</span>
              </span>
            </li>
          )
        })}
      </ul>
      <div className="mt-3 flex gap-2 rounded-[8px] bg-[var(--foam)] px-3 py-2.5 text-[12px] leading-[19px] text-[var(--deep)]">
        <Icon name="info" size={14} className="mt-[2.5px] shrink-0 text-[var(--tide)]" />
        <span>
          这些建议<b className="font-medium">仅作为 DeepSeek 生成文案的补充依据</b>，会与你在 P01 输入的自然语言需求、商品资料及其他输入共同处理，不会覆盖或改写这些输入。原型中不调用模型。
        </span>
      </div>
    </Modal05F>
  )
}

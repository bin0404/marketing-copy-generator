import { useMemo } from 'react'
import Icon from '../../../shared/Icon'
import type { GenDemo } from '../../../shared/motion'
import { STAR06 } from '../../c06/theme06'
import { briefOf05F, useBrandStore05F } from '../brandStore05f'
import { currentOf } from '../brand05f'
import { channels05F, versionRange05F, type Plan05F } from '../channels05f'
import Generate05F from '../Generate05F'
import { DATASET, analyze05F, defaultFilters05F, pct, summarize } from '../sales05f'
import { useSalesStore05F } from '../salesStore05f'
import { Roll, cssVars, useBump } from './StudioParts05F'
import type { Check05S } from './studio05f'

/** Brand + style version from P03's in-memory store (the one 「用于创作」 picked is the default). */
export function BrandLink({ brandId, versionId, onChange }: { brandId: string | null; versionId: string | null; onChange: (brandId: string | null, versionId: string | null) => void }) {
  const { brands } = useBrandStore05F()
  const bd = brands.find((x) => x.id === brandId) ?? null
  const v = bd ? (bd.versions.find((x) => x.id === versionId) ?? currentOf(bd)) : null
  const brief = bd && v ? briefOf05F(bd, v) : null
  const n = useBump(`${brandId}:${v?.id ?? ''}`)
  return (
    <section className="st-card st-link" aria-labelledby="st-brand-h">
      <div className="st-card-head">
        <Icon name="palette" size={14} />
        <h3 id="st-brand-h">品牌风格</h3>
        <a href="#/fusion/brand" className="st-goto">
          品牌中心
          <Icon name="arrowUpRight" size={11} />
        </a>
      </div>
      <div className="st-pills" role="group" aria-label="选择品牌">
        {brands.map((x) => (
          <button key={x.id} type="button" className="st-pill" aria-pressed={x.id === brandId} onClick={() => onChange(x.id, x.currentId)}>
            <i className="st-dot" style={{ background: x.color }} aria-hidden="true" />
            {x.name}
          </button>
        ))}
        <button type="button" className="st-pill" aria-pressed={brandId === null} onClick={() => onChange(null, null)}>
          不关联
        </button>
      </div>
      {bd ? (
        <div key={n} className="st-brand">
          <span className="st-brand-tile" style={{ background: bd.color }} aria-hidden="true">
            {bd.name.slice(0, 1)}
          </span>
          <div className="min-w-0 flex-1">
            <div className="st-brand-row">
              <span className="st-brand-kind">{bd.kind}</span>
              {bd.versions.length > 0 ? (
                <span className="st-vers" role="group" aria-label="风格版本">
                  {bd.versions.map((x) => (
                    <button key={x.id} type="button" className="st-ver" aria-pressed={x.id === v?.id} title={x.note} onClick={() => onChange(bd.id, x.id)}>
                      {x.label}
                      {x.id === bd.currentId && <span className="st-ver-cur">当前</span>}
                    </button>
                  ))}
                </span>
              ) : null}
            </div>
            {brief ? (
              <div className="st-traits">
                {brief.traits.map((t, i) => (
                  <span key={t.label} className="st-trait" style={cssVars({ '--i': i })}>
                    {t.label}
                    <b>{t.value}</b>
                  </span>
                ))}
                <span className="st-trait-meta">
                  {brief.rules} 规则 · {brief.bans} 禁用
                </span>
              </div>
            ) : (
              <p className="st-muted">尚未确认风格版本，将仅按本页文字要求创作</p>
            )}
          </div>
        </div>
      ) : (
        <p className="st-muted st-brand-none">不使用品牌风格，AI 仅依据本页输入创作</p>
      )}
    </section>
  )
}

/** P02's handed-over brief when present, otherwise the same analysis run over the sample dataset. */
export function DataLink({ on, onToggle, service=false }: { on: boolean; onToggle: () => void; service?:boolean }) {
  const { brief, records, closed } = useSalesStore05F()
  const analysis = useMemo(() => (brief ? null : analyze05F(summarize({ records, closed }, defaultFilters05F))), [brief, records, closed])
  const scope = brief?.scope ?? analysis?.scope ?? ''
  const top = brief?.top ?? analysis?.top ?? null
  const strategies = brief ? brief.strategies.map((s) => s.label) : (analysis?.strategies.map((s) => s.label) ?? [])
  return (
    <section className="st-card st-link" data-off={!on || undefined} aria-labelledby="st-data-h">
      <div className="st-card-head">
        <Icon name="lineChart" size={14} />
        <h3 id="st-data-h">营销数据</h3>
        <span className="st-mock">{service?(brief?'本账户已确认摘要':'未关联摘要'):'模拟数据'}</span>
        <button type="button" role="switch" aria-checked={on} aria-label="参考营销数据" className="st-switch" onClick={onToggle}>
          <i />
        </button>
      </div>
      {on && (!service||brief) ? (
        <div key="on" className="st-data">
          <p className="st-data-line">
            <span className="font-mono">{scope}</span>
            {top && (
              <>
                {' '}
                · 「{top.name}」贡献 <b className="font-mono">{pct(top.share)}</b>
              </>
            )}
          </p>
          <div className="st-data-tags">
            {strategies.slice(0, 3).map((s, i) => (
              <span key={s} className="st-data-tag" style={cssVars({ '--i': i })}>
                {s}
              </span>
            ))}
            <a href="#/fusion/analytics" className="st-goto ml-auto">
              {brief ? '营销分析' : DATASET.name.split(' · ')[0]}
              <Icon name="arrowUpRight" size={11} />
            </a>
          </div>
        </div>
      ) : (
        <p key="off" className="st-muted st-data">
          不参考营销数据，文案只依据本页输入
        </p>
      )}
    </section>
  )
}

const LETTERS = ['A', 'B', 'C']

/** Platforms × versions in one grid: rows toggle platforms, columns follow the version stepper. */
export function BatchMatrix({
  platforms,
  versions,
  images,
  plan,
  missing,
  nudge,
  onTogglePlatform,
  onVersions,
  service=false,
}: {
  service?: boolean
  platforms: string[]
  versions: number
  images: number
  plan: Plan05F
  missing: boolean
  nudge: number
  onTogglePlatform: (id: string) => void
  onVersions: (n: number) => void
}) {
  let k = 0
  const letters=service?Array.from({length:Math.max(3,versions)},(_,i)=>String.fromCharCode(65+i)):LETTERS
  return (
    <section className="st-card st-matrix" aria-labelledby="st-mx-h" data-missing={missing || undefined} data-nudge={missing && nudge ? (nudge % 2 ? 'a' : 'b') : undefined}>
      <div className="st-card-head">
        <Icon name="layers" size={14} />
        <h3 id="st-mx-h">平台与版本</h3>
        {missing && <span className="st-req">至少选 1 个平台</span>}
        <div className="st-step" role="group" aria-label="每个平台的版本数">
          <button type="button" aria-label="减少版本" disabled={versions <= versionRange05F.min} onClick={() => onVersions(versions - 1)}>
            −
          </button>
          <span aria-live="polite">
            每平台 <Roll value={versions} /> 版
          </span>
          <button type="button" aria-label="增加版本" disabled={versions >= (service?5:versionRange05F.max)} onClick={() => onVersions(versions + 1)}>
            +
          </button>
        </div>
      </div>
      <div className="st-mx-cols" aria-hidden="true" style={service?{gridTemplateColumns:`repeat(${letters.length}, 24px)`}:undefined}>
        {letters.map((L, i) => (
          <span key={L} data-on={i < versions || undefined}>
            {L}
          </span>
        ))}
      </div>
      <ul className="st-mx-rows">
        {channels05F.map((c) => {
          const on = platforms.includes(c.id)
          return (
            <li key={c.id} className="st-mx-row" data-on={on || undefined}>
              <button
                type="button"
                className="st-mx-plat"
                aria-pressed={on}
                onClick={() => onTogglePlatform(c.id)}
              >
                <span className="st-mx-check" aria-hidden="true">
                  {on && <Icon name="check" size={10} stroke={3} />}
                </span>
                <Icon name={c.icon} size={14} className="shrink-0" />
                <span className="st-mx-name">{c.name}</span>
                <span className="st-mx-kind">
                  {c.kind} · {c.limit}
                </span>
              </button>
              <span className="st-mx-cells" aria-hidden="true" style={service?{gridTemplateColumns:`repeat(${letters.length}, 24px)`}:undefined}>
                {letters.map((L, i) => {
                  const live = on && i < versions
                  const order = live ? k++ : 0
                  return (
                    <span key={`${L}${live}`} className="st-cell" data-on={live || undefined} style={live ? cssVars({ '--k': order, '--n': Math.max(1, plan.total) }) : undefined}>
                      <i className="st-cell-fill" />
                      <b>{live ? L : ''}</b>
                    </span>
                  )
                })}
              </span>
            </li>
          )
        })}
      </ul>
      <div className="st-mx-total">
        <b className="st-total-num">
          <Roll value={plan.total} />
        </b>
        <span>篇文案</span>
        <span className="st-mx-sub">
          {plan.platforms} 平台 × {plan.versions} 版
        </span>
        <span className="st-mx-img">
          <Icon name="image" size={13} />
          {images ? `${images} 张配图` : '不配图'}
        </span>
      </div>
    </section>
  )
}

export type LastRun05S = { total: number; images: number; sig: string; at: string }

/** Readiness meter + the confirmed 起笔 button; blocked runs nudge the missing inputs instead. */
export function Launch({ checks, gen, plan, last, dirty, onRun, status }: { status?:string; checks: Check05S[]; gen: GenDemo; plan: Plan05F; last: LastRun05S | null; dirty: boolean; onRun: () => void }) {
  const done = checks.filter((c) => c.ok).length
  const missing = checks.filter((c) => !c.ok)
  const full = missing.length === 0
  const msg = status ?? (!full
    ? `还差：${missing.map((m) => m.label).join('、')}`
    : gen.phase === 'generating'
      ? '生成中，可继续修改，改动用于下一次起笔'
      : last
        ? dirty
          ? `已修改 · 上次 ${last.at} 生成 ${last.total} 篇，可再次起笔`
          : `${last.at} 已生成 ${last.total} 篇 · ${last.images ? `${last.images} 张图` : '不配图'}`
        : '就绪，可以起笔')
  return (
    <div className="st-launch">
      <div className="st-ready" data-full={full || undefined}>
        <div className="st-ready-row">
          <span className="st-ready-label">起笔就绪</span>
          <b className="font-mono">
            <Roll value={done} />/{checks.length}
          </b>
          <span key={msg} className="st-ready-msg" aria-live="polite">
            {msg}
          </span>
        </div>
        <div className="st-bar" style={cssVars({ '--p': done / checks.length })}>
          <i />
          {full && (
            <svg className="st-bar-star" width="12" height="12" viewBox="-2 -2 28 28" aria-hidden="true">
              <path d={STAR06} fill="var(--sand)" stroke="var(--abyss)" strokeWidth="2" strokeLinejoin="round" />
            </svg>
          )}
        </div>
      </div>
      <Generate05F gen={{ ...gen, run: onRun }} plan={plan} />
    </div>
  )
}

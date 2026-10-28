import { serviceMode05F } from '../../shared/service05f'
import { useEffect, useId, useState, type ReactNode } from 'react'
import Icon from '../../shared/Icon'
import { fmtInt } from '../../shared/content'
import { Field05F, Mock05F, Modal05F } from './Dialogs05F'
import { brandActions05F, briefOf05F, type BrandInput05F } from './brandStore05f'
import {
  MIN_PIECES,
  brandColors05F,
  currentOf,
  includedPieces,
  md05,
  readyFiles,
  topTraits,
  traitKeys,
  traitMeta,
  type Brand05F,
  type BrandBrief05F,
  type Style05F,
} from './brand05f'

/* ---------------- small parts ---------------- */

export function BrandMark05F({ bd, size = 36 }: { bd: Pick<Brand05F, 'name' | 'color'>; size?: number }) {
  return (
    <span
      aria-hidden="true"
      className="serif flex shrink-0 items-center justify-center font-semibold text-white"
      style={{ width: size, height: size, borderRadius: size * 0.26, background: bd.color, fontSize: size * 0.46, boxShadow: 'inset 0 1px 0 rgba(255,255,255,.18)' }}
    >
      {bd.name.trim().slice(0, 1) || '品'}
    </span>
  )
}

export const roleLabel = (bd: Brand05F) => (bd.role === 'owner' ? '所有者' : '查看者 · 只读')
export const viewerTip = (bd: Brand05F) => `你是「${bd.name}」的查看者，如需修改请联系 ${bd.owner}`

/** Five-axis tone radar; the previous version is drawn dashed for comparison. */
export function Radar05F({ cur, prev, k }: { cur: Style05F; prev?: Style05F | null; k: string }) {
  const W = 248
  const H = 196
  const cx = W / 2
  const cy = 104
  const R = 66
  const pt = (i: number, v: number) => {
    const a = (-90 + i * 72) * (Math.PI / 180)
    return [cx + Math.cos(a) * R * (v / 100), cy + Math.sin(a) * R * (v / 100)] as const
  }
  const poly = (s: Style05F) => traitKeys.map((key, i) => pt(i, s.traits[key]).join(',')).join(' ')
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="img" aria-label={`语气维度：${traitKeys.map((key) => `${traitMeta[key].label} ${cur.traits[key]}`).join('，')}`}>
      {[25, 50, 75, 100].map((g) => (
        <polygon key={g} points={traitKeys.map((_, i) => pt(i, g).join(',')).join(' ')} fill={g === 100 ? 'rgba(230,242,239,.55)' : 'none'} stroke="#dcebe7" strokeWidth={1} />
      ))}
      {traitKeys.map((_, i) => {
        const [x, y] = pt(i, 100)
        return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#dcebe7" strokeWidth={1} />
      })}
      {prev && <polygon points={poly(prev)} fill="none" stroke="#9fb7b3" strokeWidth={1.2} strokeDasharray="3 3" />}
      <g key={k} className="p03-radar">
        <polygon points={poly(cur)} fill="rgba(47,179,163,.2)" stroke="#0E6E6A" strokeWidth={1.8} strokeLinejoin="round" />
        {traitKeys.map((key, i) => {
          const [x, y] = pt(i, cur.traits[key])
          return <circle key={key} cx={x} cy={y} r={2.8} fill="#fff" stroke="#0E6E6A" strokeWidth={1.6} />
        })}
      </g>
      {traitKeys.map((key, i) => {
        const [x, y] = pt(i, 128)
        const anchor = Math.abs(x - cx) < 4 ? 'middle' : x > cx ? 'start' : 'end'
        return (
          <text key={key} x={x} y={y + (i === 0 ? -2 : 4)} textAnchor={anchor} className="fill-[var(--mute)] text-[11px]">
            {traitMeta[key].label}
            <tspan dx={4} className="mono fill-[var(--ink)] text-[11px] font-semibold">
              {cur.traits[key]}
            </tspan>
          </text>
        )
      })}
    </svg>
  )
}

function Stat05F({ n, label }: { n: number; label: string }) {
  return (
    <div className="flex flex-col items-center rounded-[8px] bg-[var(--paper)] py-1.5">
      <span className="serif text-[18px] font-bold leading-tight">{n}</span>
      <span className="text-[10.5px] text-[var(--faint)]">{label}</span>
    </div>
  )
}

/* ---------------- right column ---------------- */

export function Portrait05F({ bd, onGo }: { bd: Brand05F; onGo: (t: 'refs' | 'style') => void }) {
  const cur = currentOf(bd)
  const prev = cur ? bd.versions[bd.versions.findIndex((v) => v.id === cur.id) + 1] : undefined
  if (!cur) {
    const pieces = includedPieces(bd)
    const steps: { title: string; detail: string; state: 'done' | 'now' | 'todo'; cta?: ReactNode }[] = [
      {
        title: '上传参考文案',
        detail: `${pieces}/${MIN_PIECES} 篇 · 过往笔记、口播稿或详情页`,
        state: pieces >= MIN_PIECES ? 'done' : 'now',
      },
      { title: 'AI 分析语气', detail: '提取语气维度、常用词与禁用风险', state: bd.draft ? 'done' : pieces >= MIN_PIECES ? 'now' : 'todo' },
      { title: '确认风格规则', detail: '修改后确认，生成 v1 风格版本', state: bd.draft ? 'now' : 'todo' },
    ]
    return (
      <section className="c05-card flex min-h-0 flex-1 flex-col px-4 py-3.5" aria-label="风格画像">
        <div className="flex items-center gap-2">
          <h3 className="serif text-[15px] font-semibold">风格画像</h3>
          <span className="rounded-[4px] border border-dashed border-[#a9cbc4] px-1.5 text-[10.5px] leading-[18px] text-[var(--faint)]">尚未建立</span>
        </div>
        <p className="mt-1.5 text-[12px] leading-[19px] text-[var(--mute)]">还没有确认过的风格版本。完成以下 3 步后，这里会显示语气雷达、常用词与风格示例。</p>
        <ol className="relative mt-4 flex flex-col gap-4">
          <span className="absolute bottom-3 left-[11px] top-3 w-px bg-[var(--line)]" aria-hidden="true" />
          {steps.map((s, i) => (
            <li key={s.title} className="relative flex gap-3">
              <span
                className={`relative flex size-[23px] shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
                  s.state === 'done' ? 'bg-[var(--tide)] text-white' : s.state === 'now' ? 'border-[1.5px] border-[var(--tide)] bg-white text-[var(--tide)]' : 'border border-[var(--line)] bg-white text-[var(--faint)]'
                }`}
              >
                {s.state === 'done' ? <Icon name="check" size={12} stroke={2.6} /> : i + 1}
              </span>
              <span className="min-w-0">
                <span className={`block text-[13px] font-medium ${s.state === 'todo' ? 'text-[var(--faint)]' : ''}`}>{s.title}</span>
                <span className="block text-[11.5px] text-[var(--faint)]">{s.detail}</span>
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-auto flex flex-col gap-2">
          {bd.draft ? (
            <button type="button" className="p02-btn" onClick={() => onGo('style')}>
              去确认风格规则
              <Icon name="arrowRight" size={14} />
            </button>
          ) : (
            <button type="button" className="c05-outline justify-center" onClick={() => onGo('refs')}>
              <Icon name="upload" size={14} />
              {pieces >= MIN_PIECES ? '去分析品牌语气' : '去上传参考文案'}
            </button>
          )}
        </div>
      </section>
    )
  }
  const s = cur.style
  return (
    <section className="c05-card flex min-h-0 flex-1 flex-col px-4 py-3.5" aria-label="风格画像">
      <div className="flex items-center gap-2">
        <h3 className="serif text-[15px] font-semibold">风格画像</h3>
        <span className="mono rounded-[4px] bg-[rgba(47,179,163,.14)] px-1.5 text-[11px] font-medium leading-[18px] text-[var(--tide)]">{cur.label} · 当前</span>
        <span className="ml-auto text-[11px] text-[var(--faint)]">{md05(cur.createdAt)} 确认</span>
      </div>
      <div className="-mx-1 mt-1 flex justify-center">
        <Radar05F cur={s} prev={prev?.style} k={cur.id} />
      </div>
      <div className="-mt-1 flex items-center justify-center gap-3 text-[10.5px] text-[var(--faint)]">
        <span className="flex items-center gap-1">
          <span className="h-[2px] w-3 rounded bg-[var(--tide)]" />
          {cur.label} 当前
        </span>
        {prev && (
          <span className="flex items-center gap-1">
            <span className="h-0 w-3 border-t border-dashed border-[#9fb7b3]" />
            {prev.label} 上一版
          </span>
        )}
      </div>
      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {topTraits(s).map((t) => (
          <span key={t.label} className="c05-tag">
            {t.label}
          </span>
        ))}
        {s.words.slice(0, 3).map((w) => (
          <span key={w} className="c05-chip p03-chip">
            {w}
          </span>
        ))}
      </div>
      {s.sample && (
        <figure className="mt-3 rounded-[10px] bg-[var(--foam)] px-3.5 py-2.5">
          <figcaption className="text-[10.5px] font-medium text-[var(--tide)]">风格示例</figcaption>
          <blockquote className="serif mt-1 text-[14px] leading-[23px] text-[var(--deep)]">「{s.sample}」</blockquote>
        </figure>
      )}
      <div className="mt-auto grid grid-cols-3 gap-2 pt-3">
        <Stat05F n={s.rules.filter((x) => x.on).length} label="表达规则" />
        <Stat05F n={s.words.length} label="常用词" />
        <Stat05F n={s.bans.length} label="禁用表达" />
      </div>
      <p className="mt-2 text-center text-[11px] text-[var(--faint)]">
        {cur.pieces > 0 ? `学习自 ${fmtInt(cur.pieces)} 篇参考文案` : '人工编写规则'} · {cur.author}
      </p>
    </section>
  )
}

/** 「用于创作」: hands the chosen brand + confirmed version to P01. */
export function UsePanel05F({ bd, brief }: { bd: Brand05F; brief: BrandBrief05F | null }) {
  const id = useId()
  const [ver, setVer] = useState(bd.currentId ?? '')
  const v = bd.versions.find((x) => x.id === ver)
  const linked = brief?.brandId === bd.id ? brief : null
  return (
    <section className="c05-card shrink-0 px-4 pb-3.5 pt-3" aria-label="用于创作">
      <div className="flex items-center gap-2">
        <span className="flex size-6 items-center justify-center rounded-[6px] bg-[var(--abyss)] text-[#5FD0BF]">
          <Icon name="pen" size={13} />
        </span>
        <h3 className="serif text-[15px] font-semibold">用于创作</h3>
        <span className="ml-auto text-[11px] text-[var(--faint)]">返回 P01 创作工作台</span>
      </div>
      <label htmlFor={id} className="p02-field-label mt-2.5">
        风格版本
      </label>
      <select id={id} className="p02-select p03-select-full" value={ver} disabled={!bd.versions.length} onChange={(e) => setVer(e.target.value)}>
        {!bd.versions.length && <option value="">暂无已确认版本</option>}
        {bd.versions.map((x) => (
          <option key={x.id} value={x.id}>
            {x.label}
            {x.id === bd.currentId ? ' · 当前' : ''} · {md05(x.createdAt)} 确认 · {x.style.rules.filter((r) => r.on).length} 条规则
          </option>
        ))}
      </select>
      <p className="mt-2 text-[11.5px] leading-[18px] text-[var(--mute)]">
        {bd.versions.length
          ? '所选品牌与版本作为 DeepSeek 生成文案的品牌依据，与 P01 的自然语言需求、商品资料等输入共同处理，不覆盖这些输入。'
          : '确认第一个风格版本后才能用于创作。'}
        {bd.draft && bd.versions.length > 0 && <span className="text-[#9a7425]"> 草稿尚未确认，不会被使用。</span>}
      </p>
      <button
        type="button"
        className="p02-btn p03-lg mt-2.5 w-full"
        disabled={!v}
        onClick={async () => {
          if (!v) return
          if (!(await brandActions05F.setBrief(briefOf05F(bd, v)))) return
          window.location.hash = '#/fusion'
        }}
      >
        <Icon name="pen" size={14} />
        {v ? `用于创作 · ${bd.name} ${v.label}` : '用于创作'}
      </button>
      {brief && (
        <p className={`mt-2 flex items-center gap-1.5 text-[11.5px] ${linked ? 'text-[var(--tide)]' : 'text-[var(--faint)]'}`}>
          <Icon name={linked ? 'check' : 'info'} size={12} />
          <span className="truncate">
            P01 当前使用：{brief.name} · {brief.version}
          </span>
        </p>
      )}
    </section>
  )
}

/* ---------------- 品牌档案 tab ---------------- */

const fieldsOf = (bd: Brand05F) => [
  { label: '品牌名称', ok: !!bd.name.trim() },
  { label: '品牌定位', ok: !!bd.positioning.trim() },
  { label: '目标客户', ok: !!bd.audience.trim() },
  { label: '品牌介绍', ok: !!bd.intro.trim() },
]

export function Profile05F({ bd, onEdit }: { bd: Brand05F; onEdit: () => void }) {
  const cur = currentOf(bd)
  const fields = fieldsOf(bd)
  const done = fields.filter((f) => f.ok).length
  const canEdit = bd.role === 'owner'
  const files = readyFiles(bd)
  const Missing = ({ what }: { what: string }) => (
    <div className="flex items-center gap-2 rounded-[8px] border border-dashed border-[var(--line)] bg-[var(--paper)] px-3 py-2.5 text-[12.5px] text-[var(--faint)]">
      <Icon name="info" size={14} />
      尚未填写{what}，补充后 AI 能更准确理解品牌背景
      {canEdit && (
        <button type="button" className="ml-auto font-medium text-[var(--tide)] hover:underline" onClick={onEdit}>
          补充
        </button>
      )}
    </div>
  )
  return (
    <div className="grid h-full grid-cols-[minmax(0,1fr)_268px] gap-3">
      <div className="c05-card p02-scroll overflow-y-auto px-5 py-4">
        <section>
          <h4 className="c05-label">品牌定位</h4>
          {bd.positioning ? (
            <p className="serif border-l-[3px] pl-3 text-[18px] font-semibold leading-[28px]" style={{ borderColor: bd.color }}>
              {bd.positioning}
            </p>
          ) : (
            <Missing what="品牌定位" />
          )}
        </section>
        <section className="mt-5">
          <h4 className="c05-label">目标客户</h4>
          {bd.audience ? <p className="text-[13.5px] leading-[23px]">{bd.audience}</p> : <Missing what="目标客户" />}
        </section>
        <section className="mt-5">
          <h4 className="c05-label">品牌介绍</h4>
          {bd.intro ? <p className="text-[13.5px] leading-[24px] text-[var(--ink)]">{bd.intro}</p> : <Missing what="品牌介绍" />}
        </section>
        <section className="mt-5">
          <h4 className="c05-label">基本信息</h4>
          <dl className="grid grid-cols-3 gap-x-4 gap-y-3 rounded-[10px] bg-[var(--paper)] px-4 py-3 text-[12.5px]">
            {[
              ['品牌类型', bd.kind],
              ['所有者', bd.owner],
              ['我的权限', roleLabel(bd)],
              ['创建于', bd.createdAt.replace(/-/g, '/')],
              ['最近更新', bd.updatedAt.replace(/-/g, '/')],
              ['参考文案', `${files.length} 个文件 · ${includedPieces(bd)} 篇参与分析`],
            ].map(([k, val]) => (
              <div key={k} className="min-w-0">
                <dt className="text-[11px] text-[var(--faint)]">{k}</dt>
                <dd className="mt-0.5 truncate font-medium">{val}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
      <div className="flex min-h-0 flex-col gap-3">
        <section className="c05-card px-4 py-3.5" aria-label="档案完整度">
          <div className="flex items-baseline justify-between">
            <h4 className="text-[13px] font-medium">档案完整度</h4>
            <span className="mono text-[12px] text-[var(--mute)]">
              <b className="text-[15px] text-[var(--ink)]">{done}</b>/{fields.length}
            </span>
          </div>
          <div className="mt-2 flex gap-1" aria-hidden="true">
            {fields.map((f) => (
              <span key={f.label} className={`h-[5px] flex-1 rounded-full ${f.ok ? 'bg-[var(--tide)]' : 'bg-[var(--line-2)]'}`} />
            ))}
          </div>
          <ul className="mt-2.5 grid grid-cols-2 gap-x-2 gap-y-1.5 text-[12px]">
            {fields.map((f) => (
              <li key={f.label} className={`flex items-center gap-1.5 ${f.ok ? '' : 'text-[var(--faint)]'}`}>
                <span className={`flex size-[14px] items-center justify-center rounded-full ${f.ok ? 'bg-[var(--tide)] text-white' : 'border border-[var(--line)]'}`}>
                  {f.ok && <Icon name="check" size={9} stroke={3} />}
                </span>
                {f.label}
              </li>
            ))}
          </ul>
        </section>
        <section className="c05-card flex min-h-0 flex-1 flex-col px-4 py-3.5" aria-label="品牌背景预览">
          <div className="flex items-center gap-1.5">
            <h4 className="text-[13px] font-medium">生成时提供的品牌背景</h4>
            <span className="ml-auto rounded-[4px] bg-[var(--foam)] px-1.5 text-[10.5px] leading-[18px] text-[var(--mute)]">预览 · 模拟</span>
          </div>
          <pre className="p02-scroll mono mt-2 min-h-0 flex-1 overflow-y-auto whitespace-pre-wrap rounded-[8px] bg-[var(--abyss)] px-3 py-2.5 text-[11px] leading-[18px] text-[#bfe3dc]">
            {[
              `【品牌】${bd.name}（${bd.kind}）`,
              `【定位】${bd.positioning || '未填写'}`,
              `【目标客户】${bd.audience || '未填写'}`,
              cur
                ? `【风格 ${cur.label}】${topTraits(cur.style)
                    .map((t) => `${t.label} ${t.value}`)
                    .join(' / ')}`
                : '【风格】尚未确认版本',
              cur ? `【规则】${cur.style.rules.filter((x) => x.on).length} 条 · 【常用词】${cur.style.words.length} 个 · 【禁用】${cur.style.bans.length} 条` : '',
            ]
              .filter(Boolean)
              .join('\n')}
          </pre>
          <p className="mt-2 text-[11px] leading-[17px] text-[var(--faint)]">作为 DeepSeek 生成文案的补充依据，与 P01 的需求描述、商品资料共同处理，不覆盖这些输入。</p>
        </section>
      </div>
    </div>
  )
}

/* ---------------- 新建 / 编辑档案 ---------------- */

type FormErr = Partial<Record<'name' | 'positioning', string>>

export function BrandFormDialog05F({ bd, names, onClose, onDone }: { bd: Brand05F | null; names: string[]; onClose: () => void; onDone: (msg: string, id: string) => void }) {
  const uid = useId()
  const [v, setV] = useState<BrandInput05F>(
    bd
      ? { name: bd.name, kind: bd.kind, color: bd.color, positioning: bd.positioning, audience: bd.audience, intro: bd.intro }
      : { name: '', kind: '子品牌', color: brandColors05F[3], positioning: '', audience: '', intro: '' },
  )
  const [err, setErr] = useState<FormErr>({})
  const [saving, setSaving] = useState(false)
  useEffect(() => {
    if (!saving) return
    const t = window.setTimeout(async () => {
      const input = { ...v, name: v.name.trim(), positioning: v.positioning.trim(), audience: v.audience.trim(), intro: v.intro.trim() }
      if (bd) {
        if (!(await brandActions05F.update(bd.id, input))) { setSaving(false); return }
        onDone(`已保存「${input.name}」的品牌档案`, bd.id)
      } else {
        const created = (await brandActions05F.create(input))
        if (!created) { setSaving(false); return }
        onDone(`已创建品牌档案「${input.name}」，下一步上传参考文案`, created.id)
      }
    }, 520)
    return () => window.clearTimeout(t)
  }, [saving]) // Runs once per submit; captures the form values validated at submit time.

  const submit = () => {
    const e: FormErr = {}
    const name = v.name.trim()
    if (!name) e.name = '请填写品牌名称'
    else if (names.some((n) => n === name && n !== bd?.name)) e.name = '已存在同名品牌档案'
    if (!v.positioning.trim()) e.positioning = '请用一句话写明品牌定位'
    setErr(e)
    if (!Object.keys(e).length) setSaving(true)
  }
  const count = (s: string, max: number) => (
    <span className={`mono ${s.length > max * 0.9 ? 'text-[#9a7425]' : ''}`}>
      {s.length}/{max}
    </span>
  )
  const kinds: Brand05F['kind'][] = bd?.kind === '合作品牌' ? ['合作品牌'] : ['主品牌', '子品牌']
  return (
    <Modal05F
      title={bd ? '编辑品牌档案' : '新建品牌档案'}
      meta={<Mock05F />}
      width={600}
      onClose={onClose}
      footer={
        <>
          <span className="text-[11.5px] text-[var(--faint)]">{serviceMode05F ? '登录账户档案保存到服务端；访客仅临时保存' : '档案保存在浏览器本地模拟数据中'}</span>
          <span className="ml-auto" />
          <button type="button" className="c05-outline" onClick={onClose} disabled={saving}>
            取消
          </button>
          <button type="button" className="p02-btn min-w-[96px]" onClick={submit} disabled={saving}>
            {saving ? (
              <>
                <span className="p03-spin" aria-hidden="true" />
                保存中…
              </>
            ) : (
              <>
                <Icon name="check" size={14} />
                {bd ? '保存修改' : '创建档案'}
              </>
            )}
          </button>
        </>
      }
    >
      <div className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 gap-y-3.5">
        <Field05F label="品牌名称 *" htmlFor={`${uid}n`} error={err.name} hint={count(v.name, 20)}>
          <input
            id={`${uid}n`}
            className="p02-input"
            maxLength={20}
            value={v.name}
            aria-invalid={!!err.name}
            placeholder="例如：山野茶事 · 冷泡线"
            onChange={(e) => setV({ ...v, name: e.target.value })}
            autoFocus
          />
        </Field05F>
        <div>
          <span className="p02-field-label">品牌类型</span>
          <div className="p02-seg h-[34px] items-center" role="radiogroup" aria-label="品牌类型">
            {kinds.map((k) => (
              <button key={k} type="button" role="radio" aria-checked={v.kind === k} className="p02-seg-btn" data-on={v.kind === k} onClick={() => setV({ ...v, kind: k })}>
                {k}
              </button>
            ))}
          </div>
        </div>
        <div className="col-span-2">
          <span className="p02-field-label">标识色</span>
          <div className="flex items-center gap-2" role="radiogroup" aria-label="标识色">
            {brandColors05F.map((c) => (
              <button
                key={c}
                type="button"
                role="radio"
                aria-checked={v.color === c}
                aria-label={`标识色 ${c}`}
                onClick={() => setV({ ...v, color: c })}
                className="flex size-[30px] items-center justify-center rounded-[8px] text-white transition-transform hover:scale-105"
                style={{ background: c, boxShadow: v.color === c ? `0 0 0 2px #fff, 0 0 0 4px ${c}` : undefined }}
              >
                {v.color === c && <Icon name="check" size={14} stroke={2.6} />}
              </button>
            ))}
            <span className="ml-3 flex items-center gap-2 text-[12px] text-[var(--faint)]">
              预览
              <BrandMark05F bd={{ name: v.name || '品', color: v.color }} size={30} />
            </span>
          </div>
        </div>
        <div className="col-span-2">
          <Field05F label="品牌定位 *" htmlFor={`${uid}p`} error={err.positioning} hint={count(v.positioning, 40)}>
            <input
              id={`${uid}p`}
              className="p02-input"
              maxLength={40}
              value={v.positioning}
              aria-invalid={!!err.positioning}
              placeholder="一句话说明：为谁、提供什么价值"
              onChange={(e) => setV({ ...v, positioning: e.target.value })}
            />
          </Field05F>
        </div>
        <div className="col-span-2">
          <Field05F label="目标客户" htmlFor={`${uid}a`} hint={count(v.audience, 80)}>
            <textarea
              id={`${uid}a`}
              className="p02-input p03-textarea"
              rows={2}
              maxLength={80}
              value={v.audience}
              placeholder="年龄、场景、关注点与常用平台"
              onChange={(e) => setV({ ...v, audience: e.target.value })}
            />
          </Field05F>
        </div>
        <div className="col-span-2">
          <Field05F label="品牌介绍" htmlFor={`${uid}i`} hint={count(v.intro, 300)}>
            <textarea
              id={`${uid}i`}
              className="p02-input p03-textarea"
              rows={4}
              maxLength={300}
              value={v.intro}
              placeholder="品牌故事、产地、工艺或价值主张"
              onChange={(e) => setV({ ...v, intro: e.target.value })}
            />
          </Field05F>
        </div>
      </div>
    </Modal05F>
  )
}

/* ---------------- 删除档案 ---------------- */

/** A brand that P01 is currently using cannot be deleted until that link is removed. */
export function DeleteBrandDialog05F({ bd, linked, onClose, onDone }: { bd: Brand05F; linked: boolean; onClose: () => void; onDone: (msg: string) => void }) {
  const [ack, setAck] = useState(false)
  return (
    <Modal05F
      title="删除品牌档案"
      meta={<Mock05F />}
      width={500}
      onClose={onClose}
      footer={
        <>
          <span className="ml-auto" />
          <button type="button" className="c05-outline" onClick={onClose}>
            取消
          </button>
          {linked ? (
            <button type="button" className="p02-btn" onClick={async () => (await brandActions05F.setBrief(null))}>
              解除 P01 关联
            </button>
          ) : (
            <button
              type="button"
              className="p02-btn p03-btn-danger"
              disabled={!ack}
              onClick={async () => {
                if (!(await brandActions05F.remove(bd.id))) return
                onDone(`已删除品牌档案「${bd.name}」`)
              }}
            >
              删除档案
            </button>
          )}
        </>
      }
    >
      <div className="flex items-center gap-3">
        <BrandMark05F bd={bd} size={40} />
        <div>
          <div className="serif text-[16px] font-semibold">{bd.name}</div>
          <div className="text-[12px] text-[var(--faint)]">
            {bd.kind} · {bd.files.length} 份参考文案 · {bd.versions.length} 个风格版本
          </div>
        </div>
      </div>
      {linked ? (
        <div role="alert" className="mt-3.5 flex gap-2 rounded-[8px] bg-[rgba(242,196,109,.2)] px-3.5 py-2.5 text-[12.5px] leading-[19px] text-[#6f5114]">
          <Icon name="lock" size={14} className="mt-0.5 shrink-0" />
          <span>
            暂不能删除：P01 创作工作台正在使用此品牌。请先解除关联（P01 将不再使用该品牌风格，已生成的文案不受影响），再删除档案。
          </span>
        </div>
      ) : (
        <>
          <ul className="mt-3.5 flex flex-col gap-1.5 rounded-[8px] bg-[#fdf3ef] px-3.5 py-2.5 text-[12.5px] leading-[19px] text-[#8a3f27]">
            <li>· {bd.files.length} 份参考文案、{bd.versions.length} 个风格版本{bd.draft ? '与未确认草稿' : ''}将一并删除，无法恢复</li>
            <li>· 已生成的作品与历史文案不受影响</li>
            <li>· 删除后释放 1 个品牌额度</li>
          </ul>
          <label className="mt-3 flex items-center gap-2 text-[12.5px]">
            <input type="checkbox" className="size-[14px] accent-[#b5573a]" checked={ack} onChange={(e) => setAck(e.target.checked)} />
            我已了解，删除后无法恢复
          </label>
        </>
      )}
    </Modal05F>
  )
}

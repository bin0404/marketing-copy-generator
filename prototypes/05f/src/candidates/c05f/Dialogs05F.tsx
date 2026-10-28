import { serviceMode05F } from '../../shared/service05f'
import { useStorageNotices } from '../../shared/useStorageNotices'
import { useEffect, useId, useState, type ReactNode } from 'react'
import Icon from '../../shared/Icon'
import { fmtInt } from '../../shared/content'
import { salesActions05F } from './salesStore05f'
import {
  ENTRY_MIN,
  TODAY,
  catById,
  categories05F,
  csvColumns05F,
  md,
  parseSalesCsv,
  productById,
  products05F,
  sampleCsv05F,
  sourceLabel,
  yuan,
  type ImportRow,
  type SaleRecord,
  type SalesState05F,
} from './sales05f'

/* ---------------- modal frame ---------------- */

export function Modal05F({
  title,
  meta,
  width,
  onClose,
  children,
  footer,
}: {
  title: string
  meta?: ReactNode
  width: number
  onClose: () => void
  children: ReactNode
  footer: ReactNode
}) {
  const id = useId()
  const [storageError, setStorageError] = useState('')
  useStorageNotices(setStorageError)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])
  return (
    <div
      className="p02-fade absolute inset-0 z-50 flex items-center justify-center bg-[rgba(6,43,47,.34)]"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={id}
        className="p02-dialog p02-pop flex max-h-[790px] flex-col overflow-hidden rounded-[14px] border border-[var(--line)] bg-white shadow-[0_30px_70px_-30px_rgba(6,43,47,.65)]"
        style={{ width }}
      >
        <header className="flex items-center gap-2.5 border-b border-[var(--line-2)] px-5 py-3.5">
          <h2 id={id} className="serif text-[17px] font-semibold">
            {title}
          </h2>
          {meta}
          <button type="button" className="c05-icon-btn ml-auto hover:bg-[var(--foam)]" aria-label="关闭" onClick={onClose}>
            <Icon name="x" size={17} />
          </button>
        </header>
        <div className="p02-scroll min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}{storageError && <p className="p02-err" role="alert">{storageError}</p>}</div>
        <footer className="flex items-center gap-2 border-t border-[var(--line-2)] bg-[var(--paper)] px-5 py-3">{footer}</footer>
      </div>
    </div>
  )
}

export function Field05F({ label, error, hint, children, htmlFor }: { label: string; error?: string; hint?: ReactNode; children: ReactNode; htmlFor: string }) {
  return (
    <div>
      <label className="p02-field-label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {error ? <p className="p02-err">{error}</p> : hint ? <p className="mt-1 text-[11px] text-[var(--faint)]">{hint}</p> : null}
    </div>
  )
}

export const Mock05F = () => <span className="p02-mock">{serviceMode05F ? '账户数据' : '模拟数据'}</span>

/* ---------------- 手动录入 / 编辑 ---------------- */

type Form = { date: string; productId: string; amount: string; qty: string; orders: string }
type Errors = Partial<Record<keyof Form, string>>

function validate(v: Form): Errors {
  const e: Errors = {}
  if (!v.date) e.date = '请选择销售日期'
  else if (v.date < ENTRY_MIN || v.date > TODAY) e.date = `可录入范围为 ${md(ENTRY_MIN)}–${md(TODAY)}`
  const qty = Number(v.qty)
  const orders = Number(v.orders)
  const amount = Number(v.amount)
  if (!/^\d+$/.test(v.qty)) e.qty = '请输入非负整数'
  if (!/^\d+$/.test(v.orders)) e.orders = '请输入非负整数'
  if (v.amount.trim() === '' || !Number.isFinite(amount) || amount < 0) e.amount = '请输入有效的销售金额'
  if (!e.qty && !e.amount && amount > 0 && qty === 0) e.qty = '有销售金额时销量需大于 0'
  if (!e.qty && !e.orders && orders > qty) e.orders = '订单量不能大于销量'
  if (!e.qty && !e.orders && qty > 0 && orders === 0) e.orders = '有销量时订单量至少为 1'
  return e
}

export function RecordDialog05F({
  data,
  record,
  date,
  onClose,
  onDone,
}: {
  data: SalesState05F
  record: SaleRecord | null
  date?: string
  onClose: () => void
  onDone: (msg: string, date: string) => void
}) {
  const uid = useId()
  const [v, setV] = useState<Form>(() =>
    record
      ? { date: record.date, productId: record.productId, amount: String(record.amount), qty: String(record.qty), orders: String(record.orders) }
      : { date: date ?? TODAY, productId: 'p1', amount: '', qty: '', orders: '' },
  )
  const [tried, setTried] = useState(false)
  const [confirmDel, setConfirmDel] = useState(false)
  const errors = validate(v)
  const show = (k: keyof Form) => (tried ? errors[k] : undefined)
  const p = productById[v.productId]
  const set = (k: keyof Form) => (e: { target: { value: string } }) => setV((s) => ({ ...s, [k]: e.target.value }))
  const qty = Number(v.qty)
  const same = data.records.filter((r) => r.date === v.date && r.productId === v.productId && r.id !== record?.id)
  const closed = data.closed.find((c) => c.date === v.date)

  const save = async () => {
    setTried(true)
    if (Object.keys(errors).length) return
    const input = { date: v.date, productId: v.productId, amount: Math.round(Number(v.amount) * 100) / 100, qty, orders: Number(v.orders) }
    const result = record ? await salesActions05F.update(record.id, input) : await salesActions05F.add(input)
    if (result === null) return
    onDone(`已${record ? '更新' : '新增'} ${md(input.date)} · ${p.short} ${yuan(input.amount)}，指标、图表、日历与明细已同步`, input.date)
  }
  const remove = async () => {
    if (!record) return
    if (!confirmDel) return setConfirmDel(true)
    if ((await salesActions05F.remove(record.id)) === null) return
    onDone(`已删除 ${md(record.date)} · ${productById[record.productId].short} 的记录`, record.date)
  }

  return (
    <Modal05F
      title={record ? '编辑销售记录' : '录入销售数据'}
      meta={record ? <span className="c05-meta">来源 · {sourceLabel[record.source]}</span> : <Mock05F />}
      width={520}
      onClose={onClose}
      footer={
        <>
          {record && (
            <button type="button" onClick={remove} className={`c05-ghost text-[12.5px] ${confirmDel ? 'text-[#b5573a]' : ''}`}>
              {confirmDel ? '再次点击确认删除' : '删除记录'}
            </button>
          )}
          <span className="ml-auto" />
          <button type="button" className="c05-outline" onClick={onClose}>
            取消
          </button>
          <button type="button" className="p02-btn" onClick={save}>
            <Icon name="check" size={15} />
            {record ? '保存修改' : '保存记录'}
          </button>
        </>
      }
    >
      <form
        className="grid grid-cols-2 gap-x-4 gap-y-3.5"
        onSubmit={(e) => {
          e.preventDefault()
          save()
        }}
      >
        <Field05F label="销售日期" htmlFor={`${uid}d`} error={show('date')} hint={`可录入 ${md(ENTRY_MIN)}–${md(TODAY)}`}>
          <input
            id={`${uid}d`}
            type="date"
            className="p02-input mono"
            min={ENTRY_MIN}
            max={TODAY}
            value={v.date}
            onChange={set('date')}
            aria-invalid={!!show('date')}
            autoFocus
          />
        </Field05F>
        <Field05F label="品类" htmlFor={`${uid}c`} hint="由商品自动带出">
          <input id={`${uid}c`} className="p02-input" readOnly value={catById[p.cat].name} />
        </Field05F>
        <div className="col-span-2">
          <Field05F label="商品" htmlFor={`${uid}p`} hint={`${p.spec} · 参考单价 ${yuan(p.price)}`}>
            <select id={`${uid}p`} className="p02-select" value={v.productId} onChange={set('productId')}>
              {categories05F.map((c) => (
                <optgroup key={c.id} label={c.name}>
                  {products05F
                    .filter((x) => x.cat === c.id)
                    .map((x) => (
                      <option key={x.id} value={x.id}>
                        {x.name}
                      </option>
                    ))}
                </optgroup>
              ))}
            </select>
          </Field05F>
        </div>
        <Field05F
          label="销售金额（元）"
          htmlFor={`${uid}a`}
          error={show('amount')}
          hint={
            /^\d+$/.test(v.qty) && qty > 0 ? (
              <button type="button" className="text-[var(--tide)] hover:underline" onClick={() => setV((s) => ({ ...s, amount: String(qty * p.price) }))}>
                按参考单价填入 {yuan(qty * p.price)}
              </button>
            ) : (
              '可填 0，表示已录入但无销售'
            )
          }
        >
          <input id={`${uid}a`} inputMode="decimal" className="p02-input mono" placeholder="例如 1792" value={v.amount} onChange={set('amount')} aria-invalid={!!show('amount')} />
        </Field05F>
        <Field05F label="销量（件）" htmlFor={`${uid}q`} error={show('qty')}>
          <input id={`${uid}q`} inputMode="numeric" className="p02-input mono" placeholder="例如 14" value={v.qty} onChange={set('qty')} aria-invalid={!!show('qty')} />
        </Field05F>
        <Field05F label="订单量（单）" htmlFor={`${uid}o`} error={show('orders')} hint="每单至少 1 件，订单量不大于销量">
          <input id={`${uid}o`} inputMode="numeric" className="p02-input mono" placeholder="例如 12" value={v.orders} onChange={set('orders')} aria-invalid={!!show('orders')} />
        </Field05F>
        <div className="flex flex-col justify-end">
          <div className="rounded-[8px] bg-[var(--foam)] px-3 py-2 text-[11.5px] leading-[18px] text-[var(--mute)]">
            客单价{' '}
            <b className="mono text-[var(--ink)]">
              {Number(v.orders) > 0 && Number(v.amount) >= 0 ? yuan(Number(v.amount) / Number(v.orders)) : '—'}
            </b>
          </div>
        </div>
        <button type="submit" hidden />
      </form>
      {(same.length > 0 || closed) && (
        <div className="mt-3.5 flex flex-col gap-1.5">
          {same.length > 0 && (
            <p className="flex items-start gap-1.5 rounded-[8px] bg-[#f6f1e4] px-3 py-2 text-[11.5px] leading-[18px] text-[#7a5410]">
              <Icon name="info" size={13} className="mt-[2.5px] shrink-0" />
              {md(v.date)} 已有「{p.short}」记录 {same.length} 条（合计 {yuan(same.reduce((a, r) => a + r.amount, 0))}），保存后{record ? '与其并存' : '将新增一条，不会覆盖'}。
            </p>
          )}
          {closed && (
            <p className="flex items-start gap-1.5 rounded-[8px] bg-[#f6f1e4] px-3 py-2 text-[11.5px] leading-[18px] text-[#7a5410]">
              <Icon name="info" size={13} className="mt-[2.5px] shrink-0" />
              {md(v.date)} 当前标记为「实际为 ¥0」（{closed.note}），保存后将改为已录入销售。
            </p>
          )}
        </div>
      )}
    </Modal05F>
  )
}

/* ---------------- 文件上传 ---------------- */

type Picked = { name: string; kind: 'csv' | 'excel' | 'sample' }

export function UploadDialog05F({ data, onClose, onDone }: { data: SalesState05F; onClose: () => void; onDone: (msg: string, dates: string[]) => void }) {
  const inputId = useId()
  const [file, setFile] = useState<Picked | null>(null)
  const [rows, setRows] = useState<ImportRow[]>([])
  const [error, setError] = useState<string | null>(null)
  const [drag, setDrag] = useState(false)

  const load = (picked: Picked, text: string) => {
    const res = parseSalesCsv(text)
    if (res.error) {
      setError(`${picked.name}：${res.error}`)
      return
    }
    setError(null)
    setFile(picked)
    setRows(res.rows)
  }
  const handle = (f: File | undefined) => {
    if (!f) return
    const ext = f.name.split('.').pop()?.toLowerCase() ?? ''
    if (ext === 'csv') f.text().then((t) => load({ name: f.name, kind: 'csv' }, t))
    // No spreadsheet parser is bundled: Excel is simulated with the sample sheet and labelled as such.
    else if (ext === 'xlsx' || ext === 'xls') load({ name: f.name, kind: 'excel' }, sampleCsv05F.text)
    else setError('仅支持 .csv、.xlsx、.xls 文件')
  }
  const template = () => {
    const text = `\uFEFF${csvColumns05F.join(',')}\n2026-10-18,桂花乌龙冷泡茶礼盒,冷泡茶,14,1792,12\n`
    const url = URL.createObjectURL(new Blob([text], { type: 'text/csv;charset=utf-8' }))
    const a = document.createElement('a')
    a.href = url
    a.download = '云笔工坊_销售数据导入模板.csv'
    a.click()
    URL.revokeObjectURL(url)
  }

  const exists = (r: ImportRow) => !!r.record && data.records.some((x) => x.date === r.record!.date && x.productId === r.record!.productId)
  const valid = rows.filter((r) => r.record)
  const bad = rows.length - valid.length
  const estimated = valid.filter((r) => r.note).length
  const dates = [...new Set(valid.map((r) => r.record!.date))].sort()
  const total = valid.reduce((a, r) => a + r.record!.amount, 0)
  const missingDates = dates.filter((d) => !data.records.some((x) => x.date === d) && !data.closed.some((c) => c.date === d))
  const newProducts = [...new Set(valid.flatMap((r) => (r.newProduct ? [r.newProduct.name] : [])))]
  const newCats = [...new Set(valid.flatMap((r) => (r.newCategory && r.newProduct ? [r.newProduct.cat] : [])))]
  const quote = (xs: string[]) => xs.map((x) => `「${x}」`).join('')

  const submit = async () => {
    const n = (await salesActions05F.importRows(valid))
    if (n === null) return
    const created = [newProducts.length ? `新增商品 ${quote(newProducts)}` : '', newCats.length ? `新建品类 ${quote(newCats)}` : ''].filter(Boolean).join('、')
    onDone(`已从「${file!.name}」导入 ${n} 行（${dates.map(md).join('、')}，合计 ${yuan(total)}）${created ? `，${created}` : ''}${bad ? `，跳过 ${bad} 行` : ''}`, dates)
  }

  return (
    <Modal05F
      title="上传销售数据"
      meta={<Mock05F />}
      width={file ? 760 : 560}
      onClose={onClose}
      footer={
        file ? (
          <>
            <span className="text-[11.5px] text-[var(--faint)]">导入后标记为「文件导入」，可在明细中编辑</span>
            <span className="ml-auto" />
            <button type="button" className="c05-outline" onClick={() => setFile(null)}>
              重新选择
            </button>
            <button type="button" className="p02-btn" disabled={!valid.length} onClick={submit}>
              <Icon name="upload" size={15} />
              导入 {valid.length} 行
            </button>
          </>
        ) : (
          <>
            <button type="button" className="c05-ghost text-[12.5px]" onClick={template}>
              <Icon name="download" size={14} />
              下载 CSV 模板
            </button>
            <span className="ml-auto" />
            <button type="button" className="c05-outline" onClick={onClose}>
              取消
            </button>
          </>
        )
      }
    >
      {!file ? (
        <>
          <label
            htmlFor={inputId}
            onDragOver={(e) => {
              e.preventDefault()
              setDrag(true)
            }}
            onDragLeave={() => setDrag(false)}
            onDrop={(e) => {
              e.preventDefault()
              setDrag(false)
              handle(e.dataTransfer.files[0])
            }}
            className={`flex h-[164px] flex-col items-center justify-center gap-2 rounded-[12px] border-[1.5px] border-dashed text-center transition-colors ${
              drag ? 'border-[var(--tide)] bg-[rgba(47,179,163,.08)]' : 'border-[#b9d3ce] bg-[var(--paper)] hover:border-[var(--crest)]'
            }`}
          >
            <span className="flex size-11 items-center justify-center rounded-full bg-[rgba(47,179,163,.14)] text-[var(--tide)]">
              <Icon name="upload" size={20} />
            </span>
            <span className="text-[13.5px] font-medium">
              拖拽文件到此处，或 <span className="text-[var(--tide)]">点击选择文件</span>
            </span>
            <span className="text-[11.5px] text-[var(--faint)]">支持 .csv / .xlsx / .xls · 文件仅在浏览器本地读取，不会上传到服务器</span>
          </label>
          <input
            id={inputId}
            type="file"
            accept=".csv,.xlsx,.xls,text/csv"
            className="sr-only"
            onChange={(e) => {
              handle(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          {error && <p className="p02-err mt-2 text-[12px]">{error}</p>}
          <button
            type="button"
            onClick={() => load({ name: sampleCsv05F.name, kind: 'sample' }, sampleCsv05F.text)}
            className="p02-row mt-3 flex w-full items-center gap-3 rounded-[10px] border border-[var(--line)] px-3.5 py-2.5 text-left"
          >
            <Icon name="fileText" size={18} className="text-[var(--tide)]" />
            <span className="flex-1">
              <span className="block text-[13px] font-medium">使用示例文件</span>
              <span className="block text-[11.5px] text-[var(--faint)]">{sampleCsv05F.name} · 补录未录入的 10/18，含自定义品类「零食」与 1 行需修正的数据</span>
            </span>
            <Icon name="arrowRight" size={15} className="text-[var(--faint)]" />
          </button>
          <div className="mt-4">
            <div className="p02-field-label">列格式</div>
            <div className="overflow-hidden rounded-[8px] border border-[var(--line-2)] text-[11.5px]">
              {[
                ['日期', '必填', '2026-10-18、2026/10/18 或 10/18'],
                ['商品', '必填', '按名称或简称匹配商品库；未匹配的名称确认导入后创建为新商品'],
                ['品类', '新商品必填', '支持自定义品类（如「零食」），导入后加入本地模拟目录；已有商品填写时需与其品类一致'],
                ['销量', '必填', '非负整数'],
                ['销售金额', '必填', '可含 ¥ 与千分位'],
                ['订单量', '可选', '缺失时按件单比估算并标注；不能大于销量'],
              ].map(([k, req, d]) => (
                <div key={k} className="grid grid-cols-[64px_70px_1fr] gap-2 border-b border-[var(--line-2)] px-3 py-1.5 last:border-0">
                  <span className="font-medium">{k}</span>
                  <span className={req === '可选' ? 'text-[var(--faint)]' : 'text-[var(--tide)]'}>{req}</span>
                  <span className="text-[var(--mute)]">{d}</span>
                </div>
              ))}
            </div>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center gap-2.5">
            <Icon name="fileText" size={18} className="text-[var(--tide)]" />
            <span className="text-[13.5px] font-medium">{file.name}</span>
            <span className="rounded-[4px] bg-[var(--foam)] px-1.5 text-[11px] leading-[18px] text-[var(--mute)]">
              {file.kind === 'excel' ? 'Excel · 模拟解析' : file.kind === 'sample' ? '示例文件' : 'CSV · 本地解析'}
            </span>
          </div>
          {file.kind === 'excel' && (
            <p className="mt-2.5 flex items-start gap-1.5 rounded-[8px] bg-[#f6f1e4] px-3 py-2 text-[11.5px] leading-[18px] text-[#7a5410]">
              <Icon name="info" size={13} className="mt-[2.5px] shrink-0" />
              原型未接入 Excel 解析：以下为示例工作表的模拟解析结果，并未读取所选文件的实际内容。CSV 文件会按真实内容解析。
            </p>
          )}
          <div className="mt-3 grid grid-cols-4 gap-2">
            {[
              ['数据行', fmtInt(rows.length), 'var(--ink)'],
              ['可导入', fmtInt(valid.length), 'var(--tide)'],
              ['需修正（跳过）', fmtInt(bad), bad ? '#b5573a' : 'var(--ink)'],
              ['订单量已估算', fmtInt(estimated), estimated ? '#9a7425' : 'var(--ink)'],
            ].map(([k, n, c]) => (
              <div key={k} className="rounded-[8px] bg-[var(--foam)] px-3 py-2">
                <div className="text-[10.5px] text-[var(--faint)]">{k}</div>
                <div className="mono text-[16px] font-semibold" style={{ color: c }}>
                  {n}
                </div>
              </div>
            ))}
          </div>
          {dates.length > 0 && (
            <p className="mt-2.5 text-[12px] text-[var(--mute)]">
              涉及日期 <b className="mono text-[var(--ink)]">{dates.map(md).join('、')}</b> · 合计 <b className="mono text-[var(--ink)]">{yuan(total)}</b>
              {missingDates.length > 0 && <span>（其中 {missingDates.map(md).join('、')} 当前为「未录入」，导入后变为已录入）</span>}
            </p>
          )}
          {newProducts.length > 0 && (
            <p className="mt-2 flex items-start gap-1.5 rounded-[8px] bg-[rgba(47,179,163,.1)] px-3 py-2 text-[11.5px] leading-[18px] text-[var(--deep)]">
              <Icon name="plus" size={13} className="mt-[2.5px] shrink-0 text-[var(--tide)]" />
              <span>
                确认导入后将新增商品 <b className="font-medium">{quote(newProducts)}</b>
                {newCats.length > 0 && (
                  <>
                    ，并新建自定义品类 <b className="font-medium">{quote(newCats)}</b>
                  </>
                )}
                ，加入本地模拟目录，可在品类筛选、图表与明细中查看。取消或重新选择不会创建。
              </span>
            </p>
          )}
          <div className="mt-3 overflow-hidden rounded-[8px] border border-[var(--line)]">
            <div className="grid grid-cols-[34px_78px_minmax(0,1fr)_64px_44px_70px_44px_128px] gap-2 bg-[var(--paper)] px-3 py-1.5 text-[10.5px] text-[var(--faint)]">
              <span>行</span>
              <span>日期</span>
              <span>商品</span>
              <span>品类</span>
              <span className="text-right">销量</span>
              <span className="text-right">金额</span>
              <span className="text-right">订单</span>
              <span>校验</span>
            </div>
            {rows.map((r) => {
              const dup = exists(r)
              const status = r.issue
                ? `✕ 需修正 · ${r.issues?.length ?? 1} 项`
                : r.newCategory
                  ? '新建品类 · 可导入'
                  : r.newProduct
                    ? '新商品 · 可导入'
                    : r.note
                      ? '订单量已估算'
                      : dup
                        ? '同日已有，追加'
                        : '可导入'
              const detail = r.newProduct ? `将创建商品「${r.newProduct.name}」（${r.newCategory ? '新品类' : '品类'}「${r.newProduct.cat}」）${r.note ? `；${r.note}` : ''}` : r.note
              return (
                <div
                  key={r.line}
                  className={`grid grid-cols-[34px_78px_minmax(0,1fr)_64px_44px_70px_44px_128px] items-center gap-2 border-t border-[var(--line-2)] px-3 py-[7px] text-[12px] ${
                    r.issue ? 'bg-[#fdf3ef]' : ''
                  }`}
                >
                  <span className="mono text-[11px] text-[var(--faint)]">{r.line}</span>
                  <span className="mono text-[11.5px]">{r.cells.date || '—'}</span>
                  <span className="truncate">{r.cells.product || '—'}</span>
                  <span className="truncate text-[var(--mute)]">{r.cells.cat || (r.record && !r.newProduct ? catById[productById[r.record.productId].cat].name : '—')}</span>
                  <span className="mono text-right">{r.cells.qty || '—'}</span>
                  <span className="mono text-right">{r.cells.amount || '—'}</span>
                  <span className={`mono text-right ${r.note ? 'text-[#9a7425]' : ''}`}>{r.record ? r.record.orders : r.cells.orders || '—'}</span>
                  <span
                    className={`truncate text-[11.5px] ${r.issue ? 'text-[#b5573a]' : r.newProduct ? 'font-medium text-[var(--tide)]' : r.note || dup ? 'text-[#9a7425]' : 'text-[var(--tide)]'}`}
                    title={r.issue ?? detail}
                  >
                    {status}
                  </span>
                  {r.issues && (
                    <ul className="col-span-8 -mt-0.5 flex flex-wrap gap-x-3 gap-y-0.5 pl-[42px] text-[11.5px] leading-[17px] text-[#b5573a]">
                      {r.issues.map((x) => (
                        <li key={x}>· {x}</li>
                      ))}
                    </ul>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}
    </Modal05F>
  )
}

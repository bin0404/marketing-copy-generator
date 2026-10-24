import { useId, useState } from 'react'
import Icon from '../../shared/Icon'
import { Field05F, Modal05F } from './Dialogs05F'
import { nextVer, textOf, type Editor05F, type Work05F } from './library05f'

const TITLE_MAX = 60
/** One paragraph per non-empty line, so blank lines between paragraphs are optional. */
const linesOf = (s: string) =>
  s
    .split('\n')
    .map((t) => t.trim())
    .filter(Boolean)

/**
 * Lightweight P01 editor for the letter's title and body. It works on a local copy: 取消 / Esc leaves the
 * editor untouched, 完成编辑 hands the text to the store, which marks it unsaved.
 */
export default function EditCopy05F({
  ed,
  work,
  onClose,
  onApply,
}: {
  ed: Editor05F
  work?: Work05F
  onClose: () => void
  onApply: (title: string, lines: string[]) => void
}) {
  const id = useId()
  const [title, setTitle] = useState(ed.title)
  const [body, setBody] = useState(() => textOf(ed.paragraphs).join('\n\n'))
  const [tried, setTried] = useState(false)
  const t = title.trim()
  const lines = linesOf(body)
  const chars = lines.join('').replace(/\s/g, '').length
  const own = !!work && work.role === 'owner'
  const copied = !own && ed.reason.startsWith('复制自')
  const submit = () => {
    setTried(true)
    if (t && lines.length) onApply(t, lines)
  }
  return (
    <Modal05F
      title="编辑标题与正文"
      meta={
        <span className="p04-pill" data-tone={own ? 'real' : 'lock'}>
          {own ? `作品库 ${ed.baseLabel}` : copied ? '个人草稿 · 复制件' : '个人草稿'}
        </span>
      }
      width={600}
      onClose={onClose}
      footer={
        <>
          <span className="text-[11.5px] text-[var(--faint)]">只改本页内容，保存到作品库后才生成版本</span>
          <button type="button" className="c05-ghost p04-hbtn ml-auto" onClick={onClose}>
            取消
          </button>
          <button type="submit" form={id} className="p02-btn">
            <Icon name="check" size={14} stroke={2.2} />
            完成编辑
          </button>
        </>
      }
    >
      <form
        id={id}
        className="space-y-3.5"
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <Field05F label="标题" htmlFor={`${id}-t`} error={tried && !t ? '请填写标题' : undefined} hint={`${t.length} / ${TITLE_MAX}`}>
          <input
            id={`${id}-t`}
            className="p02-input p04-edit-title serif"
            value={title}
            maxLength={TITLE_MAX}
            aria-invalid={tried && !t}
            autoFocus
            onChange={(e) => setTitle(e.target.value)}
          />
        </Field05F>
        <Field05F
          label="正文"
          htmlFor={`${id}-b`}
          error={tried && !lines.length ? '正文不能为空' : undefined}
          hint={`换行即分段 · ${lines.length} 段 · ${chars} 字`}
        >
          <textarea
            id={`${id}-b`}
            className="p04-edit-body serif"
            value={body}
            aria-invalid={tried && !lines.length}
            onChange={(e) => setBody(e.target.value)}
          />
        </Field05F>
        <div className="p04-note space-y-1">
          <div className="flex gap-1.5">
            <Icon name="lock" size={13} className="mt-[3px] shrink-0" />
            <span>
              保持不变：商品「{ed.product}」· 配图 {ed.images.length} 张 · 标签 {ed.tags.length} 个 · 品牌「山野茶事」· 活动「{ed.campaign}」
            </span>
          </div>
          <div className="flex gap-1.5">
            <Icon name="history" size={13} className="mt-[3px] shrink-0" />
            <span>
              {own
                ? `完成后标记为未保存；保存到作品库时追加为 ${nextVer(work)}，${ed.baseLabel} 及更早版本保持原样。`
                : copied
                  ? '这是只读共享作品的个人复制件，修改不会影响原作；保存后成为你的新作品 v1。'
                  : '完成后标记为未保存；保存到作品库时成为新作品 v1。'}
            </span>
          </div>
        </div>
      </form>
    </Modal05F>
  )
}

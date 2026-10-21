import { useEffect, useState } from "react"
import type { CG } from "../lib/copyGen"
import { AUDIENCES, GOALS, STYLES, IMG_STYLES, RATIOS } from "../lib/copyGen"
import { GenImage, Ic, Lightbox, Spinner, Toast } from "../lib/ui"

const G = "#1D3B32"
const GOLD = "#A86B14"
const ERR = "#B3341F"
const SUB = "#47625A"

const field = "w-full rounded-xl border border-[#1D3B32]/25 bg-white/80 px-3.5 py-2.5 text-[15px] leading-6 text-[#1D3B32] placeholder:text-[#6B8179] transition-colors hover:border-[#1D3B32]/50 focus:border-[#1D3B32] focus:bg-white"

const Lbl = ({ children, right }: { children: React.ReactNode; right?: React.ReactNode }) => (
  <div className="mb-1.5 flex items-center justify-between text-[13px] font-medium" style={{ color: SUB }}>
    <span>{children}</span>
    {right && <span className="text-xs font-normal">{right}</span>}
  </div>
)

const Inline = ({ value, onChange, list }: { value: string; onChange: (v: string) => void; list: string[] }) => (
  <select value={value} onChange={(e) => onChange(e.target.value)} className="cursor-pointer appearance-none rounded border-b-2 border-dashed bg-transparent px-0.5 font-serifsc font-bold transition-colors hover:bg-[#1D3B32]/8 focus:bg-[#1D3B32]/8" style={{ borderColor: GOLD, color: G }}>
    {list.map((o) => <option key={o}>{o}</option>)}
  </select>
)

type BtnProps = { children: React.ReactNode; onClick?: () => void; disabled?: boolean; kind?: "solid" | "ghost" | "quiet"; title?: string }
const Btn = ({ children, onClick, disabled, kind = "ghost", title }: BtnProps) => (
  <button onClick={onClick} disabled={disabled} title={title} className={`inline-flex items-center gap-1.5 rounded-full text-[13px] font-medium whitespace-nowrap transition-all ${kind === "solid" ? "px-5 py-2.5 text-white hover:-translate-y-px hover:shadow-md" : kind === "quiet" ? "px-2.5 py-1.5 hover:bg-[#1D3B32]/8" : "border border-[#1D3B32]/25 px-3.5 py-1.5 hover:border-[#1D3B32] hover:bg-white"}`} style={kind === "solid" ? { background: G } : { color: G }}>
    {children}
  </button>
)

function Chip({ on, children, onClick }: { on: boolean; children: React.ReactNode; onClick: () => void }) {
  return <button onClick={onClick} className={`rounded-full px-3 py-1 text-[13px] transition-colors ${on ? "font-medium text-white" : "border border-[#1D3B32]/25 hover:border-[#1D3B32] hover:bg-white"}`} style={on ? { background: G } : { color: G }}>{children}</button>
}

export default function DesignD({ c, shot }: { c: CG; shot?: number | null }) {
  const [view, setView] = useState<"edit" | "full">("edit")
  const [tagIn, setTagIn] = useState("")
  const [done, setDone] = useState<string | null>(null)
  const [vw, setVw] = useState(window.innerWidth)
  useEffect(() => {
    const f = () => setVw(window.innerWidth)
    window.addEventListener("resize", f)
    return () => window.removeEventListener("resize", f)
  }, [])
  const width = shot ?? vw
  const desktop = width >= 1280
  const wide = width >= 1560

  const tags = c.tagsOut ? c.tagsOut.split(" ").map((t) => t.slice(1)) : []
  const addTag = (text = tagIn) => {
    const parts = text.split(/[\s,,、]+/).map((t) => t.replace(/^#+/, "")).filter(Boolean)
    if (parts.length) c.setTagsRaw([...tags, ...parts.filter((p) => !tags.includes(p))].join(" "))
    setTagIn("")
  }
  const cp = async (key: string, text: string, label: string) => {
    const succeeded = await c.copy(text, label)
    if (!succeeded) return
    setDone(key)
    window.setTimeout(() => setDone(null), 1600)
  }
  const Copy = ({ k, text, label, text2 = "复制", kind = "ghost" as const }: { k: string; text: string; label: string; text2?: string; kind?: "ghost" | "quiet" | "solid" }) => (
    <Btn kind={kind} onClick={() => cp(k, text, label)}>{done === k ? <Ic n="check" s={14} /> : <Ic n="copy" s={14} />}{done === k ? "已复制" : text2}</Btn>
  )

  const running = !!c.busy
  const lenErr = c.errors.range ?? c.errors.min ?? c.errors.max
  const bodyBusy = ["body", "all", "expand", "shrink"].includes(c.busy ?? "")
  const scroll = shot || !desktop ? "" : "min-h-0 overflow-y-auto"

  return (
    <div className="bg-[#E6ECE5] font-sans2 text-[#1D3B32]">
      <div className={`mx-auto flex flex-col ${shot ? "" : desktop ? "h-screen min-h-[780px]" : "min-h-screen"}`} style={{ width: shot ?? undefined, maxWidth: shot ? undefined : 1760 }}>
        {/* 顶部:品牌 + 主操作 */}
        <header className="flex min-h-[68px] shrink-0 flex-wrap items-center gap-4 px-4 py-2 sm:px-8 xl:px-10">
          <div className="flex items-baseline gap-3">
            <h1 className="font-serifsc text-[24px] font-bold tracking-wide">营销文案生成器</h1>
            <span className="rounded-full bg-[#1D3B32]/10 px-2.5 py-0.5 text-xs font-medium" style={{ color: SUB }}>{c.demoMode ? "演示内容 · 模拟数据" : "AI 文案 · 请核对事实"}</span>
          </div>
          <div className="ml-auto flex flex-wrap items-center justify-end gap-2.5">
            <button type="button" onClick={c.toggleSound} aria-pressed={c.soundEnabled}
              aria-label={c.soundEnabled ? "关闭提示音" : "开启提示音"}
              title={c.soundEnabled ? "点击静音" : "点击开启提示音"}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1D3B32]/25 px-3 py-1.5 text-[13px] transition-colors hover:border-[#1D3B32] hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D3B32]">
              <Ic n={c.soundEnabled ? "volume" : "mute"} s={15} />
              {c.soundEnabled ? "提示音：开" : "提示音：关"}
            </button>
            <Copy k="all" text={c.fullText} label="完整文案" text2="复制全文" />
            <Btn onClick={c.downloadTxt}><Ic n="file" s={14} />下载 TXT</Btn>
            <button onClick={c.genAll} disabled={running} className="ml-1 inline-flex min-w-[132px] items-center justify-center gap-2 rounded-full py-2.5 text-[14px] font-medium text-white transition-all hover:-translate-y-px hover:shadow-lg" style={{ background: G }}>
              {c.busy === "all" ? <><Spinner />正在生成…</> : <><Ic n="spark" />生成文案</>}
            </button>
          </div>
        </header>

        {c.error && (
          <div role="alert" className="mx-4 mb-3 flex shrink-0 flex-wrap items-center gap-3 rounded-xl border px-4 py-2.5 text-sm sm:mx-8 xl:mx-10" style={{ borderColor: ERR, color: ERR, background: "#FBEDE9" }}>
            <Ic n="alert" /><span className="flex-1">{c.error}</span>
            {c.failedAction && <Btn kind="quiet" onClick={c.retryLast} disabled={running}>重试刚才操作</Btn>}
            <button onClick={() => c.setError(null)} aria-label="关闭提示"><Ic n="x" s={15} /></button>
          </div>
        )}

        <div className={`grid flex-1 gap-5 px-4 pb-8 sm:px-8 xl:gap-10 xl:px-10 ${desktop && !shot ? "min-h-0" : ""}`} style={{ gridTemplateColumns: desktop ? wide ? "400px minmax(0,1fr) 340px" : "360px minmax(0,1fr) 300px" : "minmax(0,1fr)" }}>
          {/* 左:简报 */}
          <section className={`${scroll} space-y-5 pr-1 pb-2`} aria-label="输入">
            <p className="font-serifsc text-[18px] leading-[2.1] font-semibold">
              为 <Inline value={c.audience} onChange={c.setAudience} list={AUDIENCES} /> 撰写一篇 <Inline value={c.style} onChange={c.setStyle} list={STYLES} /> 的 <Inline value={c.goal} onChange={c.setGoal} list={GOALS} /> 文案
            </p>

            <div>
              <Lbl right={c.errors.topic ? <span style={{ color: ERR }}>{c.errors.topic}</span> : undefined}>营销主题</Lbl>
              <textarea rows={2} value={c.topic} onChange={(e) => c.setTopic(e.target.value)} placeholder="例如:新品上市、课程招生、双十一促销…" className={`${field} resize-none`} style={c.errors.topic ? { borderColor: ERR } : undefined} />
            </div>

            <div>
              <Lbl right={`${c.keywords.length} / 10`}>关键词</Lbl>
              <div className="flex flex-wrap items-center gap-1.5">
                {c.keywords.map((k, i) => (
                  <span key={k} className="flex items-center gap-0.5 rounded-full bg-white py-1 pr-1 pl-3 text-[13.5px]">{k}
                    <button onClick={() => c.removeKeyword(i)} className="grid h-5 w-5 place-items-center rounded-full opacity-60 hover:bg-[#1D3B32] hover:text-white hover:opacity-100" aria-label={`删除关键词 ${k}`}><Ic n="x" s={11} /></button>
                  </span>
                ))}
                <input value={c.kwInput} onChange={(e) => c.setKwInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && c.addKeyword()} onBlur={c.addKeyword} placeholder="+ 添加关键词" className="w-28 rounded-full border border-dashed border-[#1D3B32]/40 bg-transparent px-3 py-1 text-[13.5px] placeholder:text-[#6B8179] focus:border-[#1D3B32] focus:bg-white" />
              </div>
            </div>

            <div>
              <Lbl right="合法范围 10–300 字">正文字数</Lbl>
              <div className="flex items-center gap-2.5">
                <input inputMode="numeric" value={c.minLen} onChange={(e) => c.setMinLen(e.target.value)} aria-label="最少字数" placeholder="最少" className={`${field} text-center font-medium tabular-nums`} style={c.errors.min || c.errors.range ? { borderColor: ERR } : undefined} />
                <span style={{ color: SUB }}>至</span>
                <input inputMode="numeric" value={c.maxLen} onChange={(e) => c.setMaxLen(e.target.value)} aria-label="最多字数" placeholder="最多" className={`${field} text-center font-medium tabular-nums`} style={c.errors.max || c.errors.range ? { borderColor: ERR } : undefined} />
                <span className="text-sm" style={{ color: SUB }}>字</span>
              </div>
              {lenErr && <p className="mt-1.5 flex items-center gap-1 text-[13px]" style={{ color: ERR }}><Ic n="alert" s={13} />{lenErr}</p>}
            </div>

            <div>
              <Lbl right="可留空">话题标签</Lbl>
              <div className="flex flex-wrap items-center gap-1.5 rounded-xl border border-[#1D3B32]/25 bg-white/80 p-2 focus-within:border-[#1D3B32] focus-within:bg-white">
                {tags.map((t) => (
                  <span key={t} className="flex items-center gap-0.5 rounded-full py-0.5 pr-1 pl-2.5 text-[13.5px] font-medium" style={{ background: "#F3E5CC", color: "#6B4208" }}>#{t}
                    <button onClick={() => c.setTagsRaw(tags.filter((x) => x !== t).join(" "))} className="grid h-5 w-5 place-items-center rounded-full hover:bg-[#6B4208] hover:text-white" aria-label={`删除标签 ${t}`}><Ic n="x" s={11} /></button>
                  </span>
                ))}
                <input value={tagIn} onChange={(e) => (/[\s,,、]$/.test(e.target.value) ? addTag(e.target.value) : setTagIn(e.target.value))} onKeyDown={(e) => { if (e.key === "Enter") addTag(); if (e.key === "Backspace" && !tagIn && tags.length) c.setTagsRaw(tags.slice(0, -1).join(" ")) }} onBlur={() => addTag()} placeholder={tags.length ? "继续添加…" : "自由输入标签,回车确认;留空则不输出"} className="min-w-[120px] flex-1 bg-transparent px-1.5 py-1 text-[14px] placeholder:text-[#6B8179]" />
              </div>
            </div>

            <div>
              <Lbl>补充说明</Lbl>
              <textarea rows={3} value={c.notes} onChange={(e) => c.setNotes(e.target.value)} placeholder="品牌禁忌、必须出现的信息、语气偏好…" className={`${field} resize-none`} />
            </div>
          </section>

          {/* 中:稿纸 */}
          <article className={`flex min-w-0 flex-col rounded-[26px] bg-white px-5 pt-7 pb-5 shadow-[0_1px_0_rgba(29,59,50,.08),0_24px_60px_-34px_rgba(29,59,50,.4)] sm:px-10 xl:px-12 ${shot || !desktop ? "min-h-[640px]" : "min-h-0"}`} aria-label="文案编辑">
            <div className="mb-4 flex items-center justify-between">
              <div className="flex rounded-full bg-[#E6ECE5] p-0.5 text-[13px]">
                {([["edit", "编辑"], ["full", "完整文案"]] as const).map(([k, t]) => (
                  <button key={k} onClick={() => setView(k)} className={`rounded-full px-4 py-1 transition-colors ${view === k ? "bg-white font-medium shadow-sm" : "opacity-70 hover:opacity-100"}`}>{t}</button>
                ))}
              </div>
              <span className="text-xs" style={{ color: SUB }}>标题 · 空行 · 正文 · 空行 · 标签</span>
            </div>

            {view === "full" ? (
              <div className="flex min-h-0 flex-1 flex-col">
                <pre className="min-h-[300px] flex-1 overflow-auto rounded-2xl bg-[#F1F5F0] p-7 font-serifsc text-[17px] leading-[2] whitespace-pre-wrap">{c.fullText || "(暂无内容)"}</pre>
              </div>
            ) : (
              <div className="flex min-h-0 flex-1 flex-col">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] font-medium" style={{ color: SUB }}>标题 · 仅 1 个</span>
                  <div className="flex flex-wrap gap-1"><Copy k="t" text={c.title} label="标题" kind="quiet" /><Btn kind="quiet" onClick={c.regenTitle} disabled={running}><Ic n="refresh" s={14} />重新生成</Btn></div>
                </div>
                <div className="relative">
                  {(c.busy === "title" || c.busy === "all") && <div className="absolute inset-0 z-10 grid place-items-center rounded-lg bg-white/85"><Spinner s={22} /></div>}
                  <textarea rows={2} value={c.title} readOnly={c.busy === "title" || c.busy === "all"} aria-busy={c.busy === "title" || c.busy === "all"} onChange={(e) => c.setTitle(e.target.value)} className="w-full resize-none rounded-lg bg-transparent py-1 font-serifsc text-[32px] leading-[1.35] font-black tracking-tight hover:bg-[#F1F5F0]/60 focus:bg-[#F1F5F0]/60" aria-label="标题" />
                </div>

                <div className="my-4 h-px bg-[#1D3B32]/12" />

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] font-medium" style={{ color: SUB }}>正文</span>
                  <div className="flex flex-wrap gap-1">
                    <Copy k="b" text={c.body} label="正文" kind="quiet" />
                    <Btn kind="quiet" onClick={c.regenBody} disabled={running}><Ic n="refresh" s={14} />重新生成</Btn>
                    <Btn kind="quiet" onClick={c.expand} disabled={running}><Ic n="expand" s={14} />扩写</Btn>
                    <Btn kind="quiet" onClick={c.shrink} disabled={running}><Ic n="shrink" s={14} />精简</Btn>
                  </div>
                </div>
                <div className="relative flex min-h-[240px] flex-1 flex-col">
                  {bodyBusy && <div className="absolute inset-0 z-10 grid place-items-center rounded-lg bg-white/85"><div className="flex items-center gap-2 font-serifsc"><Spinner s={20} />{c.busy === "expand" ? "正在扩写…" : c.busy === "shrink" ? "正在精简…" : "正在写作…"}</div></div>}
                  <textarea value={c.body} readOnly={bodyBusy} aria-busy={bodyBusy} onChange={(e) => c.setBody(e.target.value)} className="w-full flex-1 resize-none rounded-lg bg-transparent py-1 font-serifsc text-[18px] leading-[1.95] hover:bg-[#F1F5F0]/60 focus:bg-[#F1F5F0]/60" aria-label="正文" />
                </div>
              </div>
            )}

            {c.contentStale && <p role="status" className="mt-2 rounded-lg bg-[#FFF1D7] px-3 py-2 text-[13px] text-[#70500F]">创作设置已修改，当前标题与正文可能仍基于旧设置。请点击“生成文案”更新。</p>}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#1D3B32]/12 pt-3.5">
              <p className="text-[14px]" style={{ color: c.inRange ? G : ERR }}>
                <b className="font-frau text-[26px] leading-none tabular-nums">{c.bodyLen}</b> 字
                <span className="ml-2 text-[13px]">{c.inRange ? `在 ${c.minLen}–${c.maxLen} 字范围内` : c.lenValid ? (c.bodyLen < c.nMin ? `低于最少 ${c.minLen} 字` : `超出最多 ${c.maxLen} 字`) : "字数范围设置有误"}</span>
              </p>
              <p className="max-w-[45%] truncate text-[13.5px] font-medium" style={{ color: GOLD }}>{c.tagsOut || "未设置话题标签"}</p>
            </div>
          </article>

          {/* 右:配图 */}
          <aside className={`${scroll} pb-2`} aria-label="AI 配图">
            <div className="flex items-baseline justify-between">
              <h2 className="font-serifsc text-[19px] font-bold">AI 配图</h2>
              <span className="text-xs" style={{ color: SUB }}>{c.demoMode ? "演示图 · 模拟生成" : "等待商用授权"}</span>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <span className="text-[13px] font-medium" style={{ color: SUB }}>数量 (0–9)</span>
              <div className="flex items-center gap-1">
                <button className="grid h-8 w-8 place-items-center rounded-full border border-[#1D3B32]/25 hover:border-[#1D3B32] hover:bg-white disabled:opacity-30" disabled={c.imgCount <= 0} onClick={() => c.setImgCount(c.imgCount - 1)} aria-label="减少数量"><Ic n="minus" s={14} /></button>
                <span className="w-9 text-center font-frau text-[26px] font-semibold tabular-nums">{c.imgCount}</span>
                <button className="grid h-8 w-8 place-items-center rounded-full border border-[#1D3B32]/25 hover:border-[#1D3B32] hover:bg-white disabled:opacity-30" disabled={c.imgCount >= 9} onClick={() => c.setImgCount(c.imgCount + 1)} aria-label="增加数量"><Ic n="plus" s={14} /></button>
              </div>
            </div>
            <div className="mt-3"><Lbl>风格</Lbl><div className="flex flex-wrap gap-1.5">{IMG_STYLES.map((s) => <Chip key={s} on={c.imgStyle === s} onClick={() => c.setImgStyle(s)}>{s}</Chip>)}</div></div>
            <div className="mt-3"><Lbl>比例</Lbl><div className="flex flex-wrap gap-1.5">{RATIOS.map((s) => <Chip key={s} on={c.ratio === s} onClick={() => c.setRatio(s)}>{s}</Chip>)}</div></div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <Btn onClick={c.regenImages} disabled={running || c.imgCount === 0}><Ic n="refresh" s={14} />重新生成</Btn>
              <Btn onClick={c.downloadAll} disabled={!c.demoMode || !c.imgCount || running}><Ic n="download" s={14} />全部下载</Btn>
              {c.demoMode && <Btn kind="quiet" onClick={c.simulateError} disabled={running} title="仅用于原型测试，不调用真实 API">演示：下次生成失败</Btn>}
            </div>

            {!c.demoMode && <p className="mt-3 text-[13px]" role="status">免费图片服务尚未取得营销用途的商用授权，已暂停接入。不会自动调用收费模型。</p>}
            {c.imgCount === 0 ? (
              <p className="mt-5 rounded-2xl border border-dashed border-[#1D3B32]/30 py-9 text-center text-sm" style={{ color: SUB }}>配图数量为 0,本次不生成配图</p>
            ) : (
              <div className={`mt-4 grid items-start gap-2.5 ${c.imgCount <= 4 ? "grid-cols-2" : "grid-cols-3"}`}>
                {Array.from({ length: c.imgCount }, (_, i) => (
                  <div key={i} className="group relative overflow-hidden rounded-xl bg-white/60">
                    {c.demoMode && (c.busy === "images" || c.busy === "all") ? <div className="shimmer bg-gradient-to-r from-[#DCE5DB] via-white to-[#DCE5DB]" style={{ aspectRatio: c.ratio.replace(":", "/") }} /> : <GenImage c={c} i={i} />}
                    <div className="absolute inset-0 flex items-end justify-center gap-1.5 bg-gradient-to-t from-[#1D3B32]/75 via-transparent p-1.5 opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
                      <button disabled={running || !c.demoMode} className="grid h-8 w-8 place-items-center rounded-full bg-white disabled:opacity-40" onClick={() => c.setPreview(i)} aria-label={`预览第 ${i + 1} 张`}><Ic n="eye" s={14} /></button>
                      <button disabled={running || !c.demoMode} className="grid h-8 w-8 place-items-center rounded-full bg-white disabled:opacity-40" onClick={() => c.download(i)} aria-label={`下载第 ${i + 1} 张`}><Ic n="download" s={14} /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </aside>
        </div>
      </div>
      <Lightbox c={c} round="22px" />
      <Toast c={c} className="rounded-full bg-[#1D3B32] text-white" />
    </div>
  )
}

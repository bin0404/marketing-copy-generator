import { useEffect, useMemo, useRef } from "react"
import { artUrl, type CG } from "./copyGen"

const P: Record<string, React.ReactNode> = {
  copy: <><rect x="9" y="9" width="13" height="13" rx="2" /><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" /></>,
  refresh: <><path d="M3 12a9 9 0 0 1 15-6.7L21 8" /><path d="M21 3v5h-5" /><path d="M21 12a9 9 0 0 1-15 6.7L3 16" /><path d="M8 16H3v5" /></>,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  x: <path d="M18 6 6 18M6 6l12 12" />,
  download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><path d="m7 10 5 5 5-5" /><path d="M12 15V3" /></>,
  expand: <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />,
  shrink: <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" />,
  check: <path d="M20 6 9 17l-5-5" />,
  image: <><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="9" cy="9" r="2" /><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" /></>,
  spark: <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" />,
  alert: <><circle cx="12" cy="12" r="10" /><path d="M12 8v4M12 16h.01" /></>,
  volume: <><path d="M11 5 6 9H2v6h4l5 4V5Z" /><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" /></>,
  mute: <><path d="M11 5 6 9H2v6h4l5 4V5Z" /><path d="m17 9 6 6m0-6-6 6" /></>,
  back: <path d="m12 19-7-7 7-7M19 12H5" />,
  file: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><path d="M14 2v6h6" /></>,
  eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  left: <path d="m15 18-6-6 6-6" />,
  right: <path d="m9 18 6-6-6-6" />,
}

export function Ic({ n, s = 16, w = 2, className = "" }: { n: keyof typeof P; s?: number; w?: number; className?: string }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {P[n]}
    </svg>
  )
}

export function Spinner({ s = 16 }: { s?: number }) {
  return (
    <svg width={s} height={s} viewBox="0 0 24 24" fill="none" className="anim-spin" aria-hidden>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity=".25" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

export function GenImage({ c, i, className = "" }: { c: CG; i: number; className?: string }) {
  const src = useMemo(() => artUrl(c.imgStyle, c.imgSeed * 9 + i, c.ratio), [c.imgStyle, c.imgSeed, c.ratio, i])
  if (!c.demoMode) return <div className="grid min-h-24 place-items-center p-4 text-center text-sm text-[#47625A]" style={{ aspectRatio: c.ratio.replace(":", "/") }}>尚未生成配图</div>
  return <img src={src} alt={`示例配图 ${i + 1}(模拟生成)`} className={`block w-full h-full object-cover ${className}`} style={{ aspectRatio: c.ratio.replace(":", "/") }} />
}

export function Lightbox({ c, round = "0px" }: { c: CG; round?: string }) {
  const i = c.preview
  const active = i !== null && i >= 0 && i < c.imgCount
  const dialogRef = useRef<HTMLDivElement>(null)
  const indexRef = useRef(i)
  const countRef = useRef(c.imgCount)
  indexRef.current = i
  countRef.current = c.imgCount

  useEffect(() => {
    if (!active) return
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    dialogRef.current?.focus()
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        c.setPreview(null)
      } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault()
        const current = indexRef.current
        const total = countRef.current
        if (current !== null && total > 0) c.setPreview((current + (event.key === "ArrowLeft" ? -1 : 1) + total) % total)
      } else if (event.key === "Tab") {
        const dialog = dialogRef.current
        if (!dialog) return
        const controls = Array.from(dialog.querySelectorAll<HTMLElement>('button:not([disabled]),a[href]'))
        if (!controls.length) {
          event.preventDefault()
          dialog.focus()
          return
        }
        const first = controls[0]
        const last = controls[controls.length - 1]
        if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
          event.preventDefault()
          first.focus()
        }
      }
    }
    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("keydown", onKey)
      previouslyFocused?.focus()
    }
  }, [active, c.setPreview])

  if (!active || i === null) return null
  const go = (delta: number) => c.setPreview((current) => {
    if (current === null || c.imgCount === 0) return null
    return (current + delta + c.imgCount) % c.imgCount
  })
  return (
    <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 backdrop-blur-sm anim-fade" onClick={() => c.setPreview(null)}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-label="配图预览" tabIndex={-1} className="relative flex max-h-[88vh] max-w-[80vw] flex-col items-center gap-4 outline-none" onClick={(e) => e.stopPropagation()}>
        <div className="overflow-hidden bg-white" style={{ borderRadius: round, maxHeight: "74vh" }}>
          <GenImage c={c} i={i} className="!h-auto max-h-[74vh] !w-auto max-w-[70vw]" />
        </div>
        <div className="flex items-center gap-2 text-sm text-white">
          <button className="rounded-full bg-white/15 p-2 hover:bg-white/25" onClick={() => go(-1)} aria-label="上一张"><Ic n="left" /></button>
          <span className="min-w-24 text-center tabular-nums">{i + 1} / {c.imgCount} · 示例图</span>
          <button className="rounded-full bg-white/15 p-2 hover:bg-white/25" onClick={() => go(1)} aria-label="下一张"><Ic n="right" /></button>
          <button className="ml-3 flex items-center gap-1.5 rounded-full bg-white px-4 py-2 font-medium text-black hover:bg-white/90" disabled={!!c.busy} onClick={() => c.download(i)}><Ic n="download" s={14} />下载</button>
          <button className="ml-1 rounded-full bg-white/15 p-2 hover:bg-white/25" onClick={() => c.setPreview(null)} aria-label="关闭"><Ic n="x" /></button>
        </div>
      </div>
    </div>
  )
}

export function Toast({ c, className = "" }: { c: CG; className?: string }) {
  if (!c.toast) return null
  return <div role="status" aria-live="polite" className={`anim-pop fixed bottom-8 left-1/2 z-[90] -translate-x-1/2 px-5 py-2.5 text-sm shadow-xl ${className}`}>{c.toast}</div>
}

import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import Icon from './Icon'

export const DESKTOP = { w: 1440, h: 900 }
export const FRAME_H = 44

type ArtboardProps = {
  children: ReactNode
  width?: number
  height?: number
  /** Wrap in a Safari-style window (Mac browser first). */
  frame?: boolean
  tone?: 'light' | 'dark'
  url?: string
  title?: string
  favicon?: ReactNode
  maxScale?: number
  className?: string
}

/**
 * Renders a fixed-size desktop design (default 1440×900) and scales it to the available
 * width so every candidate is reviewed at the same nominal size. Off-screen boards pause
 * their animations via data-inview.
 */
export default function Artboard({
  children,
  width = DESKTOP.w,
  height = DESKTOP.h,
  frame = true,
  tone = 'light',
  url = 'yunbi.studio',
  title = '云笔工坊AI',
  favicon,
  maxScale = 1,
  className,
}: ArtboardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const [box, setBox] = useState({ scale: 0, offset: 0 })
  const [inView, setInView] = useState(true)
  const totalH = height + (frame ? FRAME_H : 0)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = (w: number) => {
      const s = Math.min(maxScale, w / width)
      setBox({ scale: s, offset: Math.max(0, (w - width * s) / 2) })
    }
    measure(el.getBoundingClientRect().width)
    const ro = new ResizeObserver(([entry]) => measure(entry.contentRect.width))
    ro.observe(el)
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: '160px' })
    io.observe(el)
    return () => {
      ro.disconnect()
      io.disconnect()
    }
  }, [width, maxScale])

  return (
    <div ref={ref} className={className} style={{ width: '100%' }}>
      <div style={{ position: 'relative', height: totalH * box.scale }}>
        <div
          data-inview={inView}
          style={{
            position: 'absolute',
            top: 0,
            left: box.offset,
            width,
            height: totalH,
            transform: `scale(${box.scale})`,
            transformOrigin: 'top left',
            visibility: box.scale ? 'visible' : 'hidden',
          }}
        >
          {frame ? (
            <BrowserFrame width={width} height={height} tone={tone} url={url} title={title} favicon={favicon}>
              {children}
            </BrowserFrame>
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  )
}

function BrowserFrame({
  children,
  width,
  height,
  tone,
  url,
  title,
  favicon,
}: {
  children: ReactNode
  width: number
  height: number
  tone: 'light' | 'dark'
  url: string
  title: string
  favicon?: ReactNode
}) {
  const dark = tone === 'dark'
  const bar = dark ? 'bg-[#1d2026] text-white/55 border-white/5' : 'bg-[#ebeae7] text-black/45 border-black/8'
  const pill = dark ? 'bg-white/[0.07] text-white/80' : 'bg-black/[0.055] text-black/75'
  return (
    <div
      className="overflow-hidden rounded-[14px]"
      style={{
        width,
        height: height + FRAME_H,
        boxShadow: '0 40px 90px -30px rgba(15,15,20,.45), 0 0 0 1px rgba(0,0,0,.10)',
      }}
    >
      <div className={`flex items-center gap-5 border-b px-5 ${bar}`} style={{ height: FRAME_H }}>
        <div className="flex gap-2">
          <span className="size-3 rounded-full bg-[#ff5f57]" />
          <span className="size-3 rounded-full bg-[#febc2e]" />
          <span className="size-3 rounded-full bg-[#28c840]" />
        </div>
        <Icon name="panelLeft" size={16} stroke={1.6} />
        <div className="flex gap-3">
          <Icon name="chevronLeft" size={17} stroke={1.6} />
          <Icon name="chevronRight" size={17} stroke={1.6} className="opacity-50" />
        </div>
        <div className="flex flex-1 justify-center">
          <div className={`flex h-[30px] w-[600px] items-center justify-center gap-2 rounded-[9px] text-[13px] ${pill}`}>
            <span className="flex size-4 items-center justify-center overflow-hidden rounded-[4px]">{favicon}</span>
            <span className="font-medium">{title}</span>
            <span className="opacity-40">—</span>
            <Icon name="lock" size={11} stroke={2} className="opacity-50" />
            <span className="opacity-55">{url}</span>
            <Icon name="refresh" size={12} stroke={1.8} className="ml-2 opacity-40" />
          </div>
        </div>
        <div className="flex gap-4">
          <Icon name="share" size={16} stroke={1.6} />
          <Icon name="plus" size={17} stroke={1.6} />
          <Icon name="copy" size={15} stroke={1.6} />
        </div>
      </div>
      <div className="relative overflow-hidden" style={{ width, height }}>
        {children}
      </div>
    </div>
  )
}

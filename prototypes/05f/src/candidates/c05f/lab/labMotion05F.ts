import { createContext, useContext, useEffect, useRef, useState, type RefObject } from 'react'
import { useMotion } from '../../../shared/motion'

/**
 * The lab's local, non-persistent quality tier. The global switch (TopBar · MotionToggle, OS
 * "reduce motion") always wins: when it is off, every specimen rests on its final static frame.
 * - full: everything
 * - lite: ambient + living layers hold still, feedback keeps its key frames, transitions shorten
 * - off:  no animation at all; states switch instantly
 */
export type LabTier = 'full' | 'lite' | 'off'

export const LabTierContext = createContext<LabTier>('full')

export function useLabMotion() {
  const { enabled } = useMotion()
  const tier = useContext(LabTierContext)
  const level: LabTier = enabled ? tier : 'off'
  return { level, play: level !== 'off', full: level === 'full' }
}

/** Device hints that usually mean a low-power machine; used only as a suggestion. */
export function lowPowerHint(): string | null {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  if (nav.connection?.saveData) return '系统开启了省流量模式'
  if ((nav.deviceMemory ?? 8) <= 2) return `设备内存约 ${nav.deviceMemory} GB`
  if ((nav.hardwareConcurrency ?? 8) <= 2) return `处理器仅 ${nav.hardwareConcurrency} 核`
  return null
}

/**
 * Samples ~1.2s of frames once (only while the tab is visible). Reports the measured fps so the
 * lab can fall back to 精简 on real jank instead of guessing from hardware.
 */
export function useFrameProbe(active: boolean, onResult: (fps: number) => void) {
  const done = useRef(false)
  const cb = useRef(onResult)
  cb.current = onResult
  useEffect(() => {
    if (!active || done.current || document.visibilityState !== 'visible') return
    let raf = 0
    let start = 0
    let frames = 0
    const tick = (t: number) => {
      if (!start) start = t
      frames++
      if (t - start < 1200) {
        raf = requestAnimationFrame(tick)
        return
      }
      done.current = true
      if (document.visibilityState === 'visible') cb.current((frames * 1000) / (t - start))
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [active])
}

/** Marks a block data-inview so index.css pauses its loops while it is scrolled away. */
export function useInView<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => el.setAttribute('data-inview', String(e.isIntersecting)), { rootMargin: '120px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return ref
}

/** Remount key for one-shot effects: bump() replays, the value is stable otherwise. */
export function useReplay() {
  const [n, setN] = useState(0)
  return [n, () => setN((x) => x + 1)] as const
}

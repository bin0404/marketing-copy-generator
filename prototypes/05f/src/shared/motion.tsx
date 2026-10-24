import { saveStorage } from './storage'
import { createContext, useCallback, useContext, useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'

const STORAGE_KEY = 'yunbi-v2-motion'

type MotionState = {
  /** Effective state: animations are playing. */
  enabled: boolean
  /** The OS asks for reduced motion. */
  systemReduced: boolean
  /** The user has explicitly chosen on/off (otherwise we follow the system). */
  userChoice: 'on' | 'off' | null
  setEnabled: (on: boolean) => boolean
  toggle: () => boolean
  /** Drop the explicit choice and follow the OS "reduce motion" setting again. */
  followSystem: () => boolean
}

const MotionContext = createContext<MotionState>({
  enabled: true,
  systemReduced: false,
  userChoice: null,
  setEnabled: () => false,
  toggle: () => false,
  followSystem: () => false,
})

function readChoice(): 'on' | 'off' | null {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY)
    return v === 'on' || v === 'off' ? v : null
  } catch {
    return null
  }
}

export function MotionProvider({ children }: { children: ReactNode }) {
  const [systemReduced, setSystemReduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [userChoice, setUserChoice] = useState<'on' | 'off' | null>(() =>
    typeof window === 'undefined' ? null : readChoice(),
  )

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setSystemReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.storageArea && event.storageArea !== window.localStorage) return
      if (event.key === STORAGE_KEY || event.key === null) setUserChoice(readChoice())
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  const enabled = userChoice ? userChoice === 'on' : !systemReduced

  useEffect(() => {
    document.documentElement.dataset.motion = enabled ? 'on' : 'off'
  }, [enabled])

  const setEnabled = useCallback((on: boolean) => {
    const v = on ? 'on' : 'off'
    if (!saveStorage('localStorage', STORAGE_KEY, v)) return false
    setUserChoice(v)
    return true
  }, [])

  const followSystem = useCallback(() => {
    if (!saveStorage('localStorage', STORAGE_KEY, null)) return false
    setUserChoice(null)
    return true
  }, [])

  const value = useMemo<MotionState>(
    () => ({ enabled, systemReduced, userChoice, setEnabled, toggle: () => setEnabled(!enabled), followSystem }),
    [enabled, systemReduced, userChoice, setEnabled, followSystem],
  )

  return <MotionContext.Provider value={value}>{children}</MotionContext.Provider>
}

export function useMotion() {
  return useContext(MotionContext)
}

export type GenPhase = 'idle' | 'generating' | 'reveal' | 'done'

/**
 * Mock generation timeline used by every workbench's 生成 button. No model or network
 * call is made — it only drives the visual states (loader → reveal → completion).
 */
export function useGenerationDemo(timing: { generating?: number; reveal?: number; done?: number } = {}) {
  const { enabled } = useMotion()
  const [phase, setPhase] = useState<GenPhase>('idle')
  const [runId, setRunId] = useState(0)
  const timers = useRef<number[]>([])

  const clear = () => {
    timers.current.forEach((t) => window.clearTimeout(t))
    timers.current = []
  }
  useEffect(() => clear, [])

  const { generating = 2400, reveal = 1500, done = 1700 } = timing

  const run = useCallback(() => {
    clear()
    const g = enabled ? generating : 700
    const r = enabled ? reveal : 0
    const d = enabled ? done : 1200
    setPhase('generating')
    timers.current.push(
      window.setTimeout(() => {
        setRunId((x) => x + 1)
        setPhase(r ? 'reveal' : 'done')
      }, g),
    )
    if (r) timers.current.push(window.setTimeout(() => setPhase('done'), g + r))
    timers.current.push(window.setTimeout(() => setPhase('idle'), g + r + d))
  }, [enabled, generating, reveal, done])

  return { phase, runId, run, busy: phase !== 'idle' }
}

export type GenDemo = ReturnType<typeof useGenerationDemo>

/**
 * Cycles through demo phases while motion is enabled (used by the motion boards).
 * With motion off it holds `rest`, so the board shows a complete static state.
 */
export function usePhaseLoop<T extends string>(steps: readonly { id: T; ms: number }[], rest: T) {
  const { enabled } = useMotion()
  const [n, setN] = useState(0)
  const i = n % steps.length
  useEffect(() => {
    if (!enabled) return
    const t = window.setTimeout(() => setN((x) => x + 1), steps[i].ms)
    return () => window.clearTimeout(t)
  }, [enabled, i, steps])
  return { phase: enabled ? steps[i].id : rest, step: n, cycle: Math.floor(n / steps.length), restart: () => setN(0) }
}

/** Unique, CSS-safe id for SVG defs (gradients, clip paths). */
export function useSvgId(prefix = 's') {
  return `${prefix}${useId().replace(/[^a-zA-Z0-9]/g, '')}`
}

/** Increments every `ms` while motion is enabled; used to re-key looping micro demos. */
export function useTicker(ms: number) {
  const { enabled } = useMotion()
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!enabled) return
    const t = window.setInterval(() => setN((x) => x + 1), ms)
    return () => window.clearInterval(t)
  }, [enabled, ms])
  return n
}

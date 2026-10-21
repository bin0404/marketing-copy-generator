/**
 * Small, local-only UI notification sounds.
 * No audio assets, third-party service, network access, or API key required.
 * Browsers require a user interaction before Web Audio can start.
 */
export type NoticeSound = "start" | "error"

const SOUND_STORAGE_KEY = "marketing-copy-generator.sound-enabled"

export function storedSoundEnabled(value: string | null): boolean {
  return value !== "off" // default on, user can turn it off
}

export function readSoundEnabled(): boolean {
  try {
    return typeof window === "undefined"
      ? true
      : storedSoundEnabled(window.localStorage.getItem(SOUND_STORAGE_KEY))
  } catch {
    return true // Storage may be unavailable in private mode
  }
}

export function saveSoundEnabled(enabled: boolean): void {
  try {
    if (typeof window !== "undefined") {
      window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? "on" : "off")
    }
  } catch {
    // Sound preferences are optional; storage failures cannot block generation.
  }
}

type Tone = { at: number; hz: number; seconds: number }

export function soundPattern(kind: NoticeSound): Tone[] {
  return kind === "start"
    ? [
        { at: 0, hz: 620, seconds: 0.11 },
        { at: 0.08, hz: 780, seconds: 0.11 },
      ]
    : [
        { at: 0, hz: 420, seconds: 0.15 },
        { at: 0.16, hz: 330, seconds: 0.19 },
      ]
}

let audioContext: AudioContext | null = null
const lastPlayed: Record<NoticeSound, number> = { start: 0, error: 0 }

export function playUiSound(kind: NoticeSound, enabled: boolean): void {
  if (!enabled || typeof window === "undefined") return
  const now = Date.now()
  if (now - lastPlayed[kind] < 280) return // Don't stack sounds on rapid clicks
  lastPlayed[kind] = now

  try {
    const Context = window.AudioContext
      ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Context) return
    if (!audioContext || audioContext.state === "closed") audioContext = new Context()
    const context = audioContext

    const schedule = () => {
      const origin = context.currentTime + 0.01
      for (const tone of soundPattern(kind)) {
        const start = origin + tone.at
        const osc = context.createOscillator()
        const gain = context.createGain()
        osc.type = "sine"
        osc.frequency.setValueAtTime(tone.hz, start)
        gain.gain.setValueAtTime(0.0001, start)
        gain.gain.exponentialRampToValueAtTime(kind === "error" ? 0.04 : 0.03, start + 0.012)
        gain.gain.exponentialRampToValueAtTime(0.0001, start + tone.seconds)
        osc.connect(gain)
        gain.connect(context.destination)
        osc.start(start)
        osc.stop(start + tone.seconds + 0.02)
      }
    }

    if (context.state === "suspended") {
      // Must be initiated from the user's click. Errors later use the unlocked context.
      void context.resume().then(schedule).catch(() => {})
    } else {
      schedule()
    }
  } catch {
    // Audio is a progressive enhancement. All text/visual feedback still works.
  }
}

import { getPrefs05F } from './accountStore05f'

/**
 * P05 feedback cues, synthesised locally with Web Audio — no audio files, no network. Cues only
 * play in response to a user action (browsers block audio before the first interaction).
 */
export type Cue05F = 'success' | 'info' | 'error'

type Note = { f: number; at: number; dur: number; type: OscillatorType }
const notes: Record<Cue05F, { gain: number; seq: Note[] }> = {
  // bright rising fifth
  success: {
    gain: 0.16,
    seq: [
      { f: 659.25, at: 0, dur: 0.16, type: 'sine' },
      { f: 987.77, at: 0.1, dur: 0.26, type: 'sine' },
    ],
  },
  // one soft bell tone
  info: { gain: 0.14, seq: [{ f: 783.99, at: 0, dur: 0.3, type: 'triangle' }] },
  // low, rough triple pulse that reads as a warning
  error: {
    gain: 0.07,
    seq: [
      { f: 233.08, at: 0, dur: 0.14, type: 'square' },
      { f: 233.08, at: 0.18, dur: 0.14, type: 'square' },
      { f: 174.61, at: 0.36, dur: 0.3, type: 'square' },
    ],
  },
}

type AudioCtor = typeof AudioContext
const ctorOf = (): AudioCtor | undefined =>
  typeof window === 'undefined' ? undefined : (window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext)

let ctx: AudioContext | null = null
function audio(): AudioContext | null {
  const Ctor = ctorOf()
  if (!Ctor) return null
  try {
    ctx ??= new Ctor()
    if (ctx.state === 'suspended') void ctx.resume().catch(() => {})
    return ctx
  } catch {
    return null
  }
}

function play(cue: Cue05F) {
  const ac = audio()
  if (!ac) return false
  try {
    const t0 = ac.currentTime + 0.02
    const out = ac.createGain()
    out.gain.value = notes[cue].gain
    out.connect(ac.destination)
    for (const n of notes[cue].seq) {
      const osc = ac.createOscillator()
      const env = ac.createGain()
      osc.type = n.type
      osc.frequency.value = n.f
      env.gain.setValueAtTime(0.0001, t0 + n.at)
      env.gain.exponentialRampToValueAtTime(1, t0 + n.at + 0.015)
      env.gain.exponentialRampToValueAtTime(0.0001, t0 + n.at + n.dur)
      osc.connect(env)
      env.connect(out)
      osc.start(t0 + n.at)
      osc.stop(t0 + n.at + n.dur + 0.03)
    }
    return true
  } catch {
    return false
  }
}

export const soundSupported05F = () => !!ctorOf()

/** Plays a cue if the master switch and that cue's switch are on. */
export function playCue05F(cue: Cue05F) {
  const p = getPrefs05F()
  return p.sound && p[cue] ? play(cue) : false
}

/** 试听: always plays, regardless of the switches. */
export const previewCue05F = (cue: Cue05F) => play(cue)

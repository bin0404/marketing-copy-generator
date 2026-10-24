import { useMotion } from '../shared/motion'

/** Global animation switch. Defaults to the OS "reduce motion" setting until the user chooses. */
export default function MotionToggle() {
  const { enabled, systemReduced, userChoice, toggle } = useMotion()
  const state = enabled ? '开' : !userChoice && systemReduced ? '关 · 跟随系统' : '关'
  return (
    <button
      type="button"
      role="switch"
      aria-checked={enabled}
      aria-label="页面动效"
      onClick={toggle}
      className="pg-focus inline-flex h-9 items-center gap-2.5 rounded-full border border-[var(--pg-line)] bg-[var(--pg-panel)] pl-3.5 pr-1.5 text-[13px]"
    >
      <span aria-hidden="true">动效</span>
      <span aria-hidden="true" className="text-[12px] text-[var(--pg-sub)]">
        {state}
      </span>
      <span
        aria-hidden="true"
        className={`relative h-6 w-10 rounded-full transition-colors ${enabled ? 'bg-[var(--pg-accent)]' : 'bg-[var(--pg-line)]'}`}
      >
        <span
          className={`absolute left-0.5 top-0.5 size-5 rounded-full bg-[var(--pg-panel)] shadow-[0_1px_3px_rgba(0,0,0,.25)] transition-transform ${
            enabled ? 'translate-x-4' : 'translate-x-0'
          }`}
        />
      </span>
    </button>
  )
}

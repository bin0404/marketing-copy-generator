import Icon from '../../shared/Icon'
import type { GenDemo } from '../../shared/motion'
import { Star4 } from '../c06/Logo06'
import { STAR06 } from '../c06/theme06'
import type { Plan05F } from './channels05f'

/** A star circling a dotted orbit — 06's OrbitLoader06 (1.2s linear spin), kept local and recoloured. */
function OrbitLoader05F() {
  return (
    <span className="relative inline-block size-[20px] shrink-0 text-[var(--foam)]" aria-hidden="true">
      <svg className="absolute inset-0" width="20" height="20" viewBox="0 0 20 20">
        <circle cx="10" cy="10" r="7" fill="none" stroke="currentColor" strokeOpacity=".6" strokeWidth="1.3" strokeDasharray="1.5 2.6" />
      </svg>
      <span className="c05f-orbit absolute inset-0">
        <svg className="absolute left-[5px] top-[-2px]" width="10" height="10" viewBox="0 0 24 24">
          <path d={STAR06} fill="var(--sand)" />
        </svg>
      </span>
    </span>
  )
}

/**
 * 06's print-block button (dark outline, 3px offset shadow, press-in, four-point star, orbit
 * loader) on 05's primary tide face. Every count comes from the live batch plan.
 * After the first run, each phase's icon pops in with 06's c06-pop curve and the label
 * eases in, so done → idle is animated too; motion-off rests on the final pose.
 */
export default function Generate05F({ gen, plan }: { gen: GenDemo; plan: Plan05F }) {
  const label =
    gen.phase === 'generating'
      ? `生成中 · ${plan.platforms} 平台 × ${plan.versions} 版`
      : gen.phase === 'idle'
        ? '起笔·生成'
        : `已生成 ${plan.total} 篇`
  // Done and reveal share one look, so the check doesn't pop twice.
  const look = gen.phase === 'reveal' ? 'done' : gen.phase
  const played = gen.runId > 0
  return (
    <button type="button" onClick={gen.run} disabled={gen.busy} className="c05f-gen" data-phase={gen.phase}>
      <span className="relative grid size-[20px] shrink-0 place-items-center" aria-hidden="true">
        <span key={`${look}${gen.runId}`} className={played ? 'c05f-gen-pop grid place-items-center' : 'grid place-items-center'}>
          {look === 'generating' ? (
            <OrbitLoader05F />
          ) : look === 'idle' ? (
            <Star4 size={18} className="text-[var(--sand)]" />
          ) : (
            <Icon name="check" size={18} stroke={2.4} className="text-[var(--sand)]" />
          )}
        </span>
        {look === 'done' && <span key={`ping${gen.runId}`} className="c05f-gen-ping" />}
      </span>
      <span key={`${look}${gen.runId}`} className={`${played ? 'c05f-gen-label ' : ''}${look === 'idle' ? 'tracking-[0.12em]' : ''}`}>
        {label}
      </span>
      {gen.phase === 'idle' && <span className="c05f-kbd">⌘ ↵</span>}
      <svg className="c05f-gen-spark" width="15" height="15" viewBox="-3 -3 30 30" aria-hidden="true">
        <g className="c05f-twinkle">
          <path d={STAR06} fill="#F2C46D" stroke="#062B2F" strokeWidth="2.4" strokeLinejoin="round" />
        </g>
      </svg>
    </button>
  )
}

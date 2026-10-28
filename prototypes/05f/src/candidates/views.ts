import type { ComponentType } from 'react'
import type { GenDemo } from '../shared/motion'
import type { CandidateId, LogoProps } from './registry'
import Analytics05 from './c05/Analytics05'
import Logo05 from './c05/Logo05'
import Motion05 from './c05/Motion05'
import Storyboard05 from './c05/Storyboard05'
import Workbench05 from './c05/Workbench05'
import Analytics06 from './c06/Analytics06'
import Logo06 from './c06/Logo06'
import Motion06 from './c06/Motion06'
import Storyboard06 from './c06/Storyboard06'
import Workbench06 from './c06/Workbench06'
import Analytics07 from './c07/Analytics07'
import Logo07 from './c07/Logo07'
import Motion07 from './c07/Motion07'
import Storyboard07 from './c07/Storyboard07'
import Workbench07 from './c07/Workbench07'
import Logo08 from './c08/Logo08'
import Workbench08 from './c08/Workbench08'

export type CandidateViews = {
  Logo: ComponentType<LogoProps>
  Workbench: ComponentType<{ demo?: GenDemo }>
  /** Optional while a candidate is in progress; CandidateBoard shows a pending card instead. */
  Analytics?: ComponentType
  Motion?: ComponentType
  Storyboard?: ComponentType
}

/** Rendered views per candidate; metadata lives in registry.ts. */
export const views: Partial<Record<CandidateId, CandidateViews>> = {
  '05': { Logo: Logo05, Workbench: Workbench05, Analytics: Analytics05, Motion: Motion05, Storyboard: Storyboard05 },
  '06': { Logo: Logo06, Workbench: Workbench06, Analytics: Analytics06, Motion: Motion06, Storyboard: Storyboard06 },
  '07': { Logo: Logo07, Workbench: Workbench07, Analytics: Analytics07, Motion: Motion07, Storyboard: Storyboard07 },
  '08': { Logo: Logo08, Workbench: Workbench08 },
}

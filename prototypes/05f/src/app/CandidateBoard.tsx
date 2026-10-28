import type { ComponentType } from 'react'
import Artboard, { DESKTOP, FRAME_H } from '../shared/Artboard'
import { candidateById, detailTabs, type CandidateId, type DetailTab } from '../candidates/registry'
import { views } from '../candidates/views'

const urls: Record<DetailTab, string> = {
  workbench: 'yunbi.studio/create',
  analytics: 'yunbi.studio/analytics',
  motion: '',
  storyboard: '',
}

/**
 * One candidate view on its artboard. Product screens (workbench, analytics) sit in a
 * browser window; presentation boards (motion, storyboard) use a plain rounded board.
 */
export default function CandidateBoard({ id, view }: { id: CandidateId; view: DetailTab }) {
  const c = candidateById[id]
  const v = views[id]
  const framed = view === 'workbench' || view === 'analytics'
  const label = detailTabs.find((t) => t.id === view)?.label ?? ''
  if (!v) return <Pending framed={framed} name={c.name} />
  const View: ComponentType | undefined = { workbench: v.Workbench, analytics: v.Analytics, motion: v.Motion, storyboard: v.Storyboard }[view]
  // A candidate in progress registers its views one at a time.
  if (!View) return <Pending framed={framed} name={`${c.name} · ${label}`} />
  return (
    <Artboard
      frame={framed}
      tone={c.frame}
      url={urls[view]}
      title={`云笔工坊AI · ${label}`}
      favicon={<v.Logo variant="mark" size={16} tile />}
    >
      {framed ? (
        <View />
      ) : (
        <div
          className="overflow-hidden rounded-[20px]"
          style={{
            width: DESKTOP.w,
            height: DESKTOP.h,
            boxShadow: '0 40px 90px -30px rgba(15,15,20,.45), 0 0 0 1px rgba(0,0,0,.10)',
          }}
        >
          <View />
        </div>
      )}
    </Artboard>
  )
}

function Pending({ framed, name }: { framed: boolean; name: string }) {
  return (
    <div
      className="flex w-full items-center justify-center rounded-[14px] border border-dashed border-[var(--pg-line)] text-[14px] text-[var(--pg-sub)]"
      style={{ aspectRatio: `${DESKTOP.w} / ${DESKTOP.h + (framed ? FRAME_H : 0)}` }}
    >
      {name} · 设计稿制作中
    </div>
  )
}

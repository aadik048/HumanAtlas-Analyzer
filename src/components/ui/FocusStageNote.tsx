import { ChevronRight, Info } from 'lucide-react'
import { ORGAN_BY_ID } from '../../data/organs'
import { useAnatomyStore } from '../../store/anatomyStore'
import type { OrganId } from '../../types/anatomy'
import { organHasModel } from '../../utils/organAvailability'
import { getOrganIcon } from './organIcons'

interface FocusStageNoteProps {
  organId: OrganId
}

/**
 * Stage placeholder for structures without a separate 3D mesh. It keeps focus
 * mode honest: the panels still provide full notes, sources and chat, and a
 * related 3D model can be opened when one exists.
 */
export function FocusStageNote({ organId }: FocusStageNoteProps) {
  const bodySex = useAnatomyStore((state) => state.bodySex)
  const focusOrganInPlace = useAnatomyStore((state) => state.focusOrganInPlace)
  const organ = ORGAN_BY_ID[organId]
  if (!organ) return null

  const Icon = getOrganIcon(organ.id)
  const related = organ.relatedOrganId ? ORGAN_BY_ID[organ.relatedOrganId] : null
  const relatedAvailable = Boolean(related && related.id !== organ.id && organHasModel(related.id, bodySex))

  return (
    <div
      className="focus-note"
      data-ui-panel
      style={{ '--accent': organ.accentColor } as React.CSSProperties}
      role="note"
      aria-label={`${organ.name} model note`}
    >
      <span className="focus-note__icon" aria-hidden="true">
        <Icon size={24} />
      </span>
      <div className="eyebrow eyebrow--tight">
        <Info size={12} aria-hidden="true" />
        Detailed notes · no separate 3D mesh
      </div>
      <h2 className="focus-note__title">{organ.name}</h2>
      <p className="focus-note__text">{organ.detailNote}</p>
      {relatedAvailable && related && (
        <button
          type="button"
          className="focus-note__related"
          onClick={() => focusOrganInPlace(related.id)}
        >
          <span>
            Open related 3D model
            <strong>{related.name}</strong>
          </span>
          <ChevronRight size={15} aria-hidden="true" />
        </button>
      )}
      <p className="focus-note__hint">
        Read the sourced facts, browse the curated questions, or ask the {organ.shortName ?? organ.name} guide.
      </p>
    </div>
  )
}

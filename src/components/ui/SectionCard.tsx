import { ArrowRight, ChevronLeft, ChevronRight, ExternalLink, X } from 'lucide-react'
import { ORGAN_BY_ID } from '../../data/organs'
import { getSubregion, getSubregionsForSex, getSubregionSource } from '../../data/subregions'
import { useAnatomyStore } from '../../store/anatomyStore'

/**
 * Floating card shown in the full-body view when a glowing section marker is
 * selected. It stays on the right on desktop and becomes a bottom card on
 * compact screens. "Open guide" keeps the selected section so the focus panel
 * can show its description and highlight the matching part of the model.
 */
export function SectionCard() {
  const selectedSection = useAnatomyStore((state) => state.selectedSection)
  const bodySex = useAnatomyStore((state) => state.bodySex)

  if (!selectedSection) return null
  const organ = ORGAN_BY_ID[selectedSection.organId]
  const section = getSubregion(selectedSection.organId, selectedSection.sectionId, bodySex)
  if (!organ || !section) return null

  const sections = getSubregionsForSex(organ.id, bodySex)
  const index = sections.findIndex((item) => item.id === section.id)
  const source = getSubregionSource(organ.id, section)
  const total = sections.length
  const goTo = (offset: number) => {
    if (total < 2) return
    const next = sections[(index + offset + total) % total]
    useAnatomyStore.getState().selectSection(organ.id, next.id)
  }
  const close = () => useAnatomyStore.getState().clearSection()
  const openGuide = () => {
    useAnatomyStore.getState().setHoveredOrgan(null)
    useAnatomyStore.getState().selectOrgan(organ.id)
  }

  return (
    <aside
      className="section-card glass-panel"
      data-ui-panel
      style={{ '--accent': organ.accentColor } as React.CSSProperties}
      aria-label={`${section.name}, section of the ${organ.name}`}
    >
      <div className="section-card__top">
        <span className="section-card__eyebrow">
          <span className="section-card__dot" aria-hidden="true" />
          <span>{organ.name}</span>
          <span className="section-card__sep" aria-hidden="true">
            /
          </span>
          <span className="section-card__count mono">
            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
        </span>
        <button type="button" className="section-card__close" aria-label="Close section details" onClick={close}>
          <X size={15} aria-hidden="true" />
        </button>
      </div>

      <h2 className="section-card__title">{section.name}</h2>
      <p className="section-card__desc">{section.description}</p>
      {section.outsideModel && <p className="section-card__note">This part is not shown in the 3D model.</p>}

      <a className="section-card__source" href={source.url} target="_blank" rel="noopener noreferrer">
        <span>{source.label}</span>
        <ExternalLink size={11} aria-hidden="true" />
      </a>

      <div className="section-card__actions">
        <div className="section-card__nav">
          <button
            type="button"
            className="section-card__step"
            aria-label="Previous section"
            onClick={() => goTo(-1)}
            disabled={total < 2}
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="section-card__step"
            aria-label="Next section"
            onClick={() => goTo(1)}
            disabled={total < 2}
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
        </div>
        <button type="button" className="section-card__open" onClick={openGuide}>
          <span>Open {organ.shortName ?? organ.name} guide</span>
          <ArrowRight size={13} aria-hidden="true" />
        </button>
      </div>
    </aside>
  )
}

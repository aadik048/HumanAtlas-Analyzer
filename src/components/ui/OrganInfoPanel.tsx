import { ArrowLeft, ExternalLink, X } from 'lucide-react'
import { BODY_SEX_LABEL, getOrgansForSex, ORGAN_BY_ID } from '../../data/organs'
import { getSubregionSource, getSubregionsForSex } from '../../data/subregions'
import { useAnatomyStore } from '../../store/anatomyStore'
import type { OrganId } from '../../types/anatomy'
import { cn } from '../../utils/cn'

interface OrganInfoPanelProps {
  organId: OrganId
  embedded?: boolean
  onBack?: () => void
}

/**
 * Educational overview for the focused organ: name, system, description,
 * three sourced facts and every named section. A selected section shows its
 * description here and highlights the matching part of the 3D model.
 * All medical copy comes from src/data/organs.ts and src/data/sections*.ts.
 */
export function OrganInfoPanel({ organId, embedded = false, onBack }: OrganInfoPanelProps) {
  const bodySex = useAnatomyStore((state) => state.bodySex)
  const selectedSection = useAnatomyStore((state) => state.selectedSection)
  const organ = ORGAN_BY_ID[organId]
  const visibleOrgans = getOrgansForSex(bodySex)
  const organIndex = visibleOrgans.findIndex((item) => item.id === organId)
  const sections = getSubregionsForSex(organId, bodySex)
  const activeSection =
    selectedSection && selectedSection.organId === organId
      ? sections.find((section) => section.id === selectedSection.sectionId)
      : undefined
  const source = activeSection ? getSubregionSource(organId, activeSection) : null

  const toggleSection = (sectionId: string) => {
    const store = useAnatomyStore.getState()
    if (activeSection?.id === sectionId) store.clearSection()
    else store.selectSection(organId, sectionId)
  }

  return (
    <section
      className={embedded ? 'organ-info organ-info--embedded' : 'organ-info glass-panel'}
      style={{ '--accent': organ.accentColor } as React.CSSProperties}
      aria-label={`${organ.name} information`}
    >
      <div className="organ-info__top">
        <span className="organ-info__chips">
          <span className="system-chip">
            <span className="system-chip__dot" aria-hidden="true" />
            {organ.systemLabel}
          </span>
          {organ.sex !== 'all' && (
            <span className={`sex-chip sex-chip--${organ.sex}`}>{BODY_SEX_LABEL[organ.sex]} only</span>
          )}
        </span>
        <span className="organ-info__index mono">
          {String(Math.max(organIndex, 0) + 1).padStart(2, '0')} / {String(visibleOrgans.length).padStart(2, '0')}
        </span>
      </div>

      <h1 className="organ-info__name">{organ.name}</h1>
      <p className="organ-info__tagline">{organ.tagline}</p>
      <p className="organ-info__desc">{organ.description}</p>

      <div className="panel-divider" />

      <div className="section-label">
        <span>Three things to know</span>
        <span className="section-label__meta mono">SOURCED</span>
      </div>

      <ol className="fact-list">
        {organ.funFacts.map((fact, index) => (
          <li key={index} className="fact-item">
            <div className="fact-item__head">
              <span className="fact-item__num mono">{String(index + 1).padStart(2, '0')}</span>
              <span className="fact-item__rule" aria-hidden="true" />
            </div>
            <p className="fact-item__text">{fact.text}</p>
            <a
              className="fact-item__source"
              href={fact.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>{fact.sourceLabel}</span>
              <ExternalLink size={10} aria-hidden="true" />
            </a>
          </li>
        ))}
      </ol>

      {sections.length > 0 && (
        <>
          <div className="panel-divider" />
          <div className="section-label">
            <span>Named sections</span>
            <span className="section-label__meta mono">{String(sections.length).padStart(2, '0')}</span>
          </div>
          <p className="organ-info__sections-hint">
            Select a section to read about it. Its part of the 3D model above glows, and the rest of the organ fades so you can see inside.
          </p>
          <div className="section-chip-grid" role="group" aria-label={`Sections of the ${organ.name.toLowerCase()}`}>
            {sections.map((section) => {
              const active = activeSection?.id === section.id
              return (
                <button
                  key={section.id}
                  type="button"
                  className={cn('section-chip', active && 'is-active')}
                  aria-pressed={active}
                  onClick={() => toggleSection(section.id)}
                >
                  <span className="section-chip__dot" aria-hidden="true" />
                  {section.name}
                </button>
              )
            })}
          </div>

          {activeSection && source && (
            <div className="section-detail" role="region" aria-label={`${activeSection.name} description`}>
              <div className="section-detail__head">
                <span className="section-detail__name">{activeSection.name}</span>
                <button
                  type="button"
                  className="section-detail__close"
                  aria-label="Close section description"
                  onClick={() => useAnatomyStore.getState().clearSection()}
                >
                  <X size={13} aria-hidden="true" />
                </button>
              </div>
              <p className="section-detail__text">{activeSection.description}</p>
              {activeSection.outsideModel && (
                <p className="section-detail__note">This part is not shown in the 3D model above.</p>
              )}
              <a
                className="section-card__source"
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>{source.label}</span>
                <ExternalLink size={11} aria-hidden="true" />
              </a>
            </div>
          )}
        </>
      )}

      <p className="organ-info__asset">{organ.detailNote}</p>

      {embedded && onBack && (
        <button type="button" className="text-back" onClick={onBack}>
          <ArrowLeft size={13} />
          Back to full body
        </button>
      )}
    </section>
  )
}

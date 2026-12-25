import { useMemo } from 'react'
import { ChevronRight, Library } from 'lucide-react'
import {
  BODY_SEX_LABEL,
  getFeaturedOrgans,
  getOrgansForSex,
  ORGAN_BY_ID,
  SYSTEM_ORDER,
} from '../../data/organs'
import { useAnatomyStore } from '../../store/anatomyStore'
import type { BodySex, OrganId } from '../../types/anatomy'
import { bodyTriangles, libraryStatsForSex } from '../../utils/organAvailability'
import { QUALITY_SETTINGS } from '../../utils/performance'
import { prefetchOrganDetail } from '../../utils/organDetailLoader'

function handleOrganHover(organId: OrganId, sex: BodySex) {
  useAnatomyStore.getState().setHoveredOrgan(organId)
  prefetchOrganDetail(organId, sex)
}

function clearOrganHover(organId: OrganId) {
  if (useAnatomyStore.getState().hoveredOrganId === organId) {
    useAnatomyStore.getState().setHoveredOrgan(null)
  }
}

function selectOrganFromPanel(organId: OrganId) {
  clearOrganHover(organId)
  useAnatomyStore.getState().selectOrgan(organId)
}

interface OverviewPanelProps {
  onOpenLibrary: () => void
}

/**
 * Desktop overview panel: editorial heading, the complete Explore list for the
 * active body (every structure for quick navigation), a library entry point
 * and layer overlays. Hovering a list item highlights the matching structure
 * once it is visible; selecting one opens its focus view.
 */
export function OrganIndexPanel({ onOpenLibrary }: OverviewPanelProps) {
  const hoveredOrganId = useAnatomyStore((state) => state.hoveredOrganId)
  const overlays = useAnatomyStore((state) => state.overlays)
  const quality = useAnatomyStore((state) => state.quality)
  const bodySex = useAnatomyStore((state) => state.bodySex)
  const setOverlay = useAnatomyStore((state) => state.setOverlay)
  const allowOverlays = QUALITY_SETTINGS[quality].allowOverlays
  const entries = useMemo(() => {
    const list = getOrgansForSex(bodySex)
    return [...list].sort((a, b) => {
      const systemOrder = SYSTEM_ORDER.indexOf(a.system) - SYSTEM_ORDER.indexOf(b.system)
      return systemOrder !== 0 ? systemOrder : a.name.localeCompare(b.name)
    })
  }, [bodySex])
  const stats = libraryStatsForSex(bodySex)
  const triangles = `~${(bodyTriangles(bodySex) / 1_000_000).toFixed(2)}M`
  const sexLabel = BODY_SEX_LABEL[bodySex]

  return (
    <aside className="overview-panel glass-panel" data-ui-panel aria-label="Explore structures">
      <div className="eyebrow">
        <span className="eyebrow__dot" />
        Interactive anatomy · {sexLabel} body
      </div>
      <h1 className="overview-title">
        The human body,
        <br />
        <span>layer by layer.</span>
      </h1>
      <p className="overview-copy">
        Peel back skin, muscle and bone to explore {stats.structures} organs and structures. Switch
        between male and female bodies, isolate any structure, run live simulations and ask
        questions as you go.
      </p>

      <div className="panel-divider" />

      <div className="section-label">
        <span>Explore all structures</span>
        <span className="section-label__meta mono">{String(entries.length).padStart(2, '0')}</span>
      </div>
      <div className="organ-index organ-index--all" role="list" aria-label={`All structures (${sexLabel})`}>
        {entries.map((organ, index) => {
          const hovered = hoveredOrganId === organ.id
          return (
            <button
              key={`${bodySex}:${organ.id}`}
              type="button"
              role="listitem"
              className={`organ-index__item ${hovered ? 'is-hovered' : ''}`}
              style={{ '--accent': organ.accentColor } as React.CSSProperties}
              onClick={() => selectOrganFromPanel(organ.id)}
              onPointerEnter={() => handleOrganHover(organ.id, bodySex)}
              onPointerLeave={() => clearOrganHover(organ.id)}
              onFocus={() => handleOrganHover(organ.id, bodySex)}
              onBlur={() => clearOrganHover(organ.id)}
            >
              <span className="organ-index__num mono">{String(index + 1).padStart(2, '0')}</span>
              <span className="organ-index__dot" aria-hidden="true" />
              <span className="organ-index__text">
                <span className="organ-index__name">{organ.shortName ?? organ.name}</span>
                <span className="organ-index__system">{organ.systemLabel}</span>
              </span>
              {organ.sex !== 'all' && (
                <span className={`organ-index__sex organ-index__sex--${organ.sex}`}>
                  {organ.sex === 'male' ? 'Male only' : 'Female only'}
                </span>
              )}
              <ChevronRight size={14} className="organ-index__arrow" aria-hidden="true" />
            </button>
          )
        })}
      </div>

      <button type="button" className="library-open-btn" onClick={onOpenLibrary}>
        <span className="library-open-btn__icon" aria-hidden="true">
          <Library size={15} />
        </span>
        <span className="library-open-btn__text">
          <span className="library-open-btn__title">Open the structure library</span>
          <span className="library-open-btn__meta">
            Search all {stats.structures} entries · {stats.modelled} with 3D
          </span>
        </span>
        <ChevronRight size={15} className="library-open-btn__arrow" aria-hidden="true" />
      </button>

      <div className="panel-divider" />

      <div className="overview-overlays">
        <span className="overview-overlays__label">Optional systems</span>
        <div className="overview-overlays__row">
          <button
            type="button"
            className={`overlay-chip ${allowOverlays && overlays.vessels ? 'is-on' : ''}`}
            aria-pressed={allowOverlays && overlays.vessels}
            disabled={!allowOverlays}
            title={allowOverlays ? 'Show arteries and veins from the skeleton depth onward' : 'Optional systems are disabled on Low quality'}
            onClick={() => setOverlay('vessels', !overlays.vessels)}
          >
            <span className="overlay-chip__swatch overlay-chip__swatch--vessels" aria-hidden="true" />
            Vessels
          </button>
          <button
            type="button"
            className={`overlay-chip ${allowOverlays && overlays.nerves ? 'is-on' : ''}`}
            aria-pressed={allowOverlays && overlays.nerves}
            disabled={!allowOverlays}
            title={allowOverlays ? 'Show the spinal cord and nerves from the skeleton depth onward' : 'Optional systems are disabled on Low quality'}
            onClick={() => setOverlay('nerves', !overlays.nerves)}
          >
            <span className="overlay-chip__swatch overlay-chip__swatch--nerves" aria-hidden="true" />
            Nerves
          </button>
        </div>
      </div>

      <div className="overview-stats">
        <div>
          <span className="overview-stats__value mono">{stats.structures}</span>
          <span className="overview-stats__label">structures</span>
        </div>
        <div>
          <span className="overview-stats__value mono">{stats.modelled}</span>
          <span className="overview-stats__label">with 3D</span>
        </div>
        <div>
          <span className="overview-stats__value mono">{triangles}</span>
          <span className="overview-stats__label">triangles</span>
        </div>
      </div>
    </aside>
  )
}

/** Compact organ switcher shown on phones and narrow tablets. */
export function MobileOrganBar({ onOpenLibrary }: OverviewPanelProps) {
  const hoveredOrganId = useAnatomyStore((state) => state.hoveredOrganId)
  const bodySex = useAnatomyStore((state) => state.bodySex)
  const featured = getFeaturedOrgans(bodySex)
  const stats = libraryStatsForSex(bodySex)

  return (
    <div className="mobile-organ-bar glass-panel" data-ui-panel aria-label="Explore structures">
      <div className="mobile-organ-bar__head">
        <span className="section-label__text">Explore · {BODY_SEX_LABEL[bodySex]} body</span>
        <span className="mobile-organ-bar__hint">Tap to isolate</span>
      </div>
      <div className="mobile-organ-bar__scroll">
        <button type="button" className="mobile-organ-chip mobile-organ-chip--all" onClick={onOpenLibrary}>
          <Library size={13} aria-hidden="true" />
          All {stats.structures}
        </button>
        {featured.map((organ) => {
          const hovered = hoveredOrganId === organ.id
          return (
            <button
              key={`${bodySex}:${organ.id}`}
              type="button"
              className={`mobile-organ-chip ${hovered ? 'is-hovered' : ''}`}
              style={{ '--accent': organ.accentColor } as React.CSSProperties}
              onClick={() => selectOrganFromPanel(organ.id)}
              onPointerEnter={() => handleOrganHover(organ.id, bodySex)}
              onPointerLeave={() => clearOrganHover(organ.id)}
            >
              <span className="mobile-organ-chip__dot" aria-hidden="true" />
              {organ.shortName ?? organ.name}
            </button>
          )
        })}
      </div>
    </div>
  )
}

export function getOrganDisplayName(organId: OrganId): string {
  return ORGAN_BY_ID[organId]?.name ?? organId
}

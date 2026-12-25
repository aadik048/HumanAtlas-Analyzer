import { ArrowLeft, BookOpen, Gauge, Info } from 'lucide-react'
import { ORGAN_BY_ID } from '../../data/organs'
import { useAnatomyStore } from '../../store/anatomyStore'
import type { BodySex, QualityPreference } from '../../types/anatomy'
import { QUALITY_LABELS } from '../../utils/performance'
import { BrandMark } from './BrandMark'

interface NavigationProps {
  onOpenGuide: () => void
  onOpenCredits: () => void
}

/** Persistent top bar: brand, back-to-body control, guide, credits, quality. */
export function Navigation({ onOpenGuide, onOpenCredits }: NavigationProps) {
  const mode = useAnatomyStore((state) => state.mode)
  const bodySex = useAnatomyStore((state) => state.bodySex)
  const setBodySex = useAnatomyStore((state) => state.setBodySex)
  const selectedOrganId = useAnatomyStore((state) => state.selectedOrganId)
  const qualityPreference = useAnatomyStore((state) => state.qualityPreference)
  const quality = useAnatomyStore((state) => state.quality)
  const setQualityPreference = useAnatomyStore((state) => state.setQualityPreference)
  const exitOrganFocus = useAnatomyStore((state) => state.exitOrganFocus)

  const focusVisible = mode !== 'overview' && selectedOrganId !== null
  const organ = selectedOrganId ? ORGAN_BY_ID[selectedOrganId] : null
  const backDisabled = mode !== 'organ_focus'

  return (
    <header className="atlas-nav" data-ui-panel>
      <div className="atlas-nav__left">
        <div className="atlas-nav__brand" aria-label="ATLAS — Human Anatomy Explorer">
          <BrandMark size={30} />
          <span className="atlas-nav__wordmark">ATLAS</span>
          <span className="atlas-nav__divider" aria-hidden="true" />
          <span className="atlas-nav__tagline">Human Anatomy Explorer</span>
        </div>

        {focusVisible && organ && (
          <div className="atlas-nav__focus">
            <button
              type="button"
              className="nav-back"
              onClick={exitOrganFocus}
              disabled={backDisabled}
              style={{ '--accent': organ.accentColor } as React.CSSProperties}
            >
              <ArrowLeft size={15} />
              <span className="nav-back__label">Back to full body</span>
              <span className="nav-back__label-short">Body</span>
              <kbd className="nav-back__kbd">Esc</kbd>
            </button>
            <span className="atlas-nav__crumb" aria-hidden="true">
              <span className="atlas-nav__crumb-dot" style={{ background: organ.accentColor }} />
              {organ.name}
            </span>
          </div>
        )}
      </div>

      <div className="atlas-nav__right">
        <div className="body-switch" role="tablist" aria-label="Choose body model">
          {(['male', 'female'] as BodySex[]).map((sex) => {
            const active = bodySex === sex
            return (
              <button
                key={sex}
                type="button"
                role="tab"
                data-sex={sex}
                aria-selected={active}
                className={`body-switch__tab ${active ? 'is-active' : ''}`}
                disabled={mode === 'transitioning'}
                onClick={() => setBodySex(sex)}
                title={`Show the ${sex} body`}
              >
                {sex === 'male' ? 'Male' : 'Female'}
              </button>
            )
          })}
        </div>

        <label className="quality-select" title="Rendering quality. Auto adapts to this device.">
          <Gauge size={14} aria-hidden="true" />
          <span className="quality-select__label">Quality</span>
          <select
            aria-label="Rendering quality"
            value={qualityPreference}
            onChange={(event) => setQualityPreference(event.target.value as QualityPreference)}
          >
            <option value="auto">Auto · {QUALITY_LABELS[quality]}</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>
        </label>

        <button type="button" className="nav-ghost" onClick={onOpenGuide} aria-label="Open the exploration guide">
          <BookOpen size={15} />
          <span className="nav-ghost__label">Guide</span>
        </button>
        <button type="button" className="nav-ghost nav-ghost--credits" onClick={onOpenCredits} aria-label="Open credits and sources">
          <Info size={15} />
          <span className="nav-ghost__label">Credits</span>
        </button>
      </div>
    </header>
  )
}

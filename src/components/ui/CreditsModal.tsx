import { useEffect, useRef } from 'react'
import { ExternalLink, X } from 'lucide-react'
import { ORGAN_ATTRIBUTION } from '../../data/organs'
import { BrandMark } from './BrandMark'

interface CreditsModalProps {
  open: boolean
  onClose: () => void
}

const SOURCE_LINKS = [
  { label: 'BodyParts3D — DBCLS', href: 'https://dbarchive.biosciencedbc.jp/en/bodyparts3d/desc.html' },
  { label: 'open-anatomy-3d (GitHub)', href: 'https://github.com/MervinR07/open-anatomy-3d' },
  { label: 'Human Reference Atlas — HuBMAP', href: 'https://humanatlas.io/3d-reference-library' },
  { label: 'NIH 3D — Realistic Stomach', href: 'https://3d.nih.gov/entries/3DPX-020754' },
]

/**
 * Attribution and source notes for the 3D assets, medical facts and server
 * privacy model. Kept separate from the onboarding modal so it is easy to find.
 */
export function CreditsModal({ open, onClose }: CreditsModalProps) {
  const closeRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    const timer = window.setTimeout(() => closeRef.current?.focus(), 60)
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKey, true)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', handleKey, true)
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="modal-backdrop modal-backdrop--credits"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="modal-card credits-card" role="dialog" aria-modal="true" aria-labelledby="credits-title">
        <button ref={closeRef} type="button" className="modal-close" onClick={onClose} aria-label="Close credits">
          <X size={17} />
        </button>

        <div className="credits-head">
          <BrandMark size={30} />
          <div>
            <div className="eyebrow eyebrow--tight">About this atlas</div>
            <h2 id="credits-title" className="credits-title">
              Credits, sources &amp; data
            </h2>
          </div>
        </div>

        <div className="credits-scroll">
          <section className="credits-section">
            <h3>3D anatomy &amp; focus models</h3>
            {ORGAN_ATTRIBUTION.slice(0, 3).map((line, index) => (
              <p key={index}>{line}</p>
            ))}
            <ul className="credits-links">
              {SOURCE_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer">
                    {link.label}
                    <ExternalLink size={11} />
                  </a>
                </li>
              ))}
            </ul>
            <p className="credits-note">
              Work derived from CC BY 4.0 material is shared under the same license. Full notices are in{' '}
              <a href="/models/ATTRIBUTION.md" target="_blank" rel="noopener noreferrer">
                models/ATTRIBUTION.md
              </a>{' '}
              and{' '}
              <a href="/models/LICENSE-MODELS.md" target="_blank" rel="noopener noreferrer">
                models/LICENSE-MODELS.md
              </a>
              .
            </p>
          </section>

          <section className="credits-section">
            <h3>Medical information</h3>
            <p>{ORGAN_ATTRIBUTION[3]}</p>
            <p className="credits-note">
              Each organ panel links its three facts directly to the source. Numerical values are
              simplified for teaching. Nothing in ATLAS is medical advice or a diagnosis.
            </p>
          </section>

          <section className="credits-section">
            <h3>How the assistant handles data</h3>
            <p>
              Chat messages are sent to this app’s own <code>/api/chat</code> endpoint. Any LLM provider
              key stays in server environment variables and is never sent to the browser.
            </p>
            <p className="credits-note">
              If no LLM key is configured, the endpoint streams answers from a built-in offline guide
              built from the curated notes. Offline answers are always labelled in the chat panel.
              Conversations and slider settings are saved only in this browser’s localStorage.
            </p>
          </section>

          <section className="credits-section">
            <h3>Limitations</h3>
            <ul className="credits-plain-list">
              <li>The male and female bodies are generalised anatomical datasets, not patient scans. The female body is shorter than the male body and has its own sex-specific organs (uterus, ovaries, fallopian tubes, cervix, vagina, vulva, clitoris and mammary glands); the male body has the prostate, seminal vesicles, vas deferens and external genitals. Shared organs appear on both bodies.</li>
              <li>Some structures, such as capillaries, hair follicles, the thyroid, parathyroid glands, penis, scrotum, testes, seminal vesicles, vas deferens, vulva, clitoris, mouth, ears, nose, rectum and mesentery, have no separate mesh in the datasets. They open detailed notes, sourced facts and a guide, with a link to the nearest related 3D model where one exists.</li>
              <li>Some focus models show a reference sample, not the complete structure: Lymph nodes shows one reference node, Joints shows the knee joints, the ureter models include the renal pelvis and calyces, the prostate model includes the seminal vesicles and vas deferens, and the Cervix view uses the whole uterus model.</li>
              <li>Animations (heartbeat, breathing, glow, mixing waves) are illustrative approximations. The full-body heart and lungs pump slowly with the simulator values. Only the heart, lungs, brain, liver, kidneys and stomach have adjustable simulators.</li>
              <li>Named sections are teaching aids. Their markers sit on each organ’s outline, not on the exact surface of every small part. In focus view a selected section glows when the model has separately named parts for it; on single-mesh models and notes-only entries the description shows without a glow.</li>
              <li>Organ detail meshes load on demand; until they arrive, the lower-detail body mesh is shown. The lung detail model comes from the male reference dataset and is shared by both bodies. The brain, eye and spinal cord detail models are large files (about 12–28 MB each) and can take a moment to load on slower devices.</li>
              <li>Optional vessel and nerve overlays are hidden on Low quality to keep frame rates usable.</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  )
}

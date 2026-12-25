import { useEffect, useRef } from 'react'
import { Layers, MessageCircle, ScanLine, X } from 'lucide-react'
import { BrandMark } from './BrandMark'

interface OnboardingProps {
  open: boolean
  onClose: () => void
  onOpenCredits: () => void
}

const STEPS = [
  {
    icon: Layers,
    title: 'Pick a body, peel the layers',
    body: 'Choose the Male or Female body tab, then scroll or drag the depth rail to fade skin, muscle and bone. Scroll over any organ to zoom toward it (up to 320%) and reach small parts like the gallbladder. Zoom close to an organ and its named sections appear as glowing labels.',
    accent: '#8FB8F5',
  },
  {
    icon: ScanLine,
    title: 'Isolate any structure',
    body: 'Click a glowing label or highlighted organ, or use Explore, which lists every structure for the active body. Click a section label to read its description, then open the organ guide. Many organs load their own detailed 3D model; some entries have detailed notes instead of a separate mesh.',
    accent: '#E2A554',
  },
  {
    icon: MessageCircle,
    title: 'Simulate and ask',
    body: 'Change heart rate, breathing or blood flow in real time. Every organ and structure has its own AI guide and saved chat.',
    accent: '#D45A5A',
  },
]

/**
 * First-visit guide. Can be reopened from the navigation bar at any time.
 * Three short steps explain depth peeling, organ focus and simulation/chat.
 */
export function Onboarding({ open, onClose, onOpenCredits }: OnboardingProps) {
  const primaryRef = useRef<HTMLButtonElement>(null)
  const previousFocusRef = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (!open) return
    previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const focusTimer = window.setTimeout(() => primaryRef.current?.focus(), 60)

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKey, true)
    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', handleKey, true)
      previousFocusRef.current?.focus?.()
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="modal-backdrop modal-backdrop--onboarding"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="modal-card onboarding-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onboarding-title"
      >
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close guide">
          <X size={17} />
        </button>

        <div className="onboarding-hero">
          <div className="onboarding-hero__glow" aria-hidden="true" />
          <div className="onboarding-brand">
            <BrandMark size={34} />
            <span className="onboarding-brand__name">ATLAS</span>
            <span className="onboarding-brand__tag">First look</span>
          </div>
          <h2 id="onboarding-title" className="onboarding-title">
            Explore the human body
            <br />
            <span>from skin to organ.</span>
          </h2>
          <p className="onboarding-lead">
            A layer-by-layer 3D atlas with live biology simulations and an organ-specific tutor.
            Everything here is built for learning, not diagnosis.
          </p>
        </div>

        <div className="onboarding-steps">
          {STEPS.map((step, index) => {
            const Icon = step.icon
            return (
              <div
                key={step.title}
                className="onboarding-step"
                style={{ '--step-accent': step.accent } as React.CSSProperties}
              >
                <div className="onboarding-step__top">
                  <span className="onboarding-step__icon">
                    <Icon size={17} />
                  </span>
                  <span className="onboarding-step__num mono">0{index + 1}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            )
          })}
        </div>

        <div className="onboarding-legend">
          <span>
            <kbd>Drag</kbd> orbit
          </span>
          <span>
            <kbd>Scroll</kbd> zoom at pointer &amp; peel
          </span>
          <span>
            <kbd>Shift</kbd> + drag pan
          </span>
          <span>
            <kbd>Esc</kbd> back to body
          </span>
        </div>

        <div className="onboarding-actions">
          <button ref={primaryRef} type="button" className="btn-primary onboarding-start" onClick={onClose}>
            Start exploring
          </button>
          <button type="button" className="btn-secondary" onClick={onOpenCredits}>
            Credits &amp; sources
          </button>
        </div>

        <p className="onboarding-footnote">
          No account needed. Chats and settings stay in this browser. Model and medical sources are
          listed under Credits.
        </p>
      </div>
    </div>
  )
}

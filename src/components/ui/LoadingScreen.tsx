import { useEffect, useState } from 'react'
import { AlertTriangle, RefreshCw } from 'lucide-react'
import type { AssetLoadProgress } from '../../utils/assetLoader'
import { BODY_MODEL_MANIFEST } from '../../data/modelManifest'
import { BrandMark } from './BrandMark'

interface LoadingScreenProps {
  ready: boolean
  error: string | null
  progress: AssetLoadProgress
  onRetry: () => void
}

const PHASE_COPY: Record<AssetLoadProgress['phase'], string> = {
  downloading: 'Downloading anatomical model',
  preparing: 'Preparing anatomical structures',
  ready: 'Preparing the scene',
}

/**
 * Polished full-screen loading experience with real byte-level progress,
 * the asset name, a percentage and a clear error/retry state.
 */
export function LoadingScreen({ ready, error, progress, onRetry }: LoadingScreenProps) {
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    if (!ready || error) {
      setHidden(false)
      return
    }
    const timer = window.setTimeout(() => setHidden(true), 720)
    return () => window.clearTimeout(timer)
  }, [ready, error])

  if (hidden) return null

  const percent = Math.max(0, Math.min(100, Math.round(progress.percent)))
  const fileName = progress.assetPath.split('/').pop() ?? 'anatomy-male.glb'
  const exiting = ready && !error

  return (
    <div
      className={`loading-screen ${exiting ? 'is-exiting' : ''}`}
      role="status"
      aria-live="polite"
      aria-busy={!ready}
    >
      <div className="loading-screen__glow loading-screen__glow--one" aria-hidden="true" />
      <div className="loading-screen__glow loading-screen__glow--two" aria-hidden="true" />

      <div className="loading-screen__grid" aria-hidden="true">
        <span className="loading-orbit loading-orbit--outer" />
        <span className="loading-orbit loading-orbit--inner" />
        <span className="loading-orbit__axis" />
      </div>

      <div className="loading-screen__inner">
        <div className="loading-brand">
          <BrandMark size={46} />
          <div>
            <div className="loading-brand__name">ATLAS</div>
            <div className="loading-brand__sub">Human Anatomy Explorer</div>
          </div>
        </div>

        {error ? (
          <div className="loading-error" role="alert">
            <div className="loading-error__icon">
              <AlertTriangle size={20} />
            </div>
            <h1>The anatomy model could not be loaded</h1>
            <p>{error}</p>
            <div className="loading-error__meta">
              <span className="mono">Expected asset</span>
              <code>{BODY_MODEL_MANIFEST.path}</code>
              <span>glTF 2.0 binary (.glb), metres, Y-up, feet on y = 0. The server must allow at least 8 MB static files.</span>
            </div>
            <button type="button" className="btn-primary" onClick={onRetry}>
              <RefreshCw size={15} />
              Retry loading
            </button>
          </div>
        ) : (
          <div className="loading-content">
            <div className="loading-eyebrow">
              <span className="loading-eyebrow__dot" />
              Initializing interactive atlas
            </div>
            <h1 className="loading-title">The human body,<br />ready to explore.</h1>

            <div className="loading-progress" aria-label="Model loading progress">
              <div className="loading-progress__row">
                <div className="loading-progress__asset">
                  <span className="loading-progress__label">{progress.assetName}</span>
                  <span className="loading-progress__file mono">{fileName}</span>
                </div>
                <span className="loading-progress__percent mono">{percent}%</span>
              </div>
              <div
                className="loading-progress__track"
                role="progressbar"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={percent}
                aria-valuetext={`${PHASE_COPY[progress.phase]}: ${percent}%`}
              >
                <span className="loading-progress__fill" style={{ width: `${percent}%` }} />
                <span className="loading-progress__spark" style={{ left: `${percent}%` }} />
              </div>
              <div className="loading-progress__status">
                <span>{exiting ? 'Entering scene' : PHASE_COPY[progress.phase]}</span>
                <span className="mono">
                  {progress.total > 0
                    ? `${(Math.min(progress.loaded, progress.total) / 1_048_576).toFixed(1)} / ${(progress.total / 1_048_576).toFixed(1)} MB`
                    : 'streaming'}
                </span>
              </div>
            </div>

            <div className="loading-meta">
              <span>128 anatomical structures</span>
              <span className="loading-meta__sep" />
              <span>6 explore organs</span>
              <span className="loading-meta__sep" />
              <span>Meshopt compressed GLB</span>
            </div>
          </div>
        )}
      </div>

      <div className="loading-screen__footer">
        <span>BodyParts3D © DBCLS · CC BY 4.0 · adapted by open-anatomy-3d</span>
        <span className="mono">WEBGL 2 · THREE.JS</span>
      </div>
    </div>
  )
}

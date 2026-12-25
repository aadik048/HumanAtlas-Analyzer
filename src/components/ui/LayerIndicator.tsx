import { useCallback, useRef } from 'react'
import { ANATOMICAL_LAYERS, MAX_ZOOM, MIN_ZOOM } from '../../data/anatomy'
import { useIsCompact } from '../../hooks/useMediaQuery'
import { useAnatomyStore } from '../../store/anatomyStore'
import { clamp } from '../../utils/animations'

/**
 * Continuous anatomical depth indicator. On desktop it is a vertical rail that
 * can be clicked, dragged or driven with the keyboard. On mobile it becomes a
 * compact four-stop strip below the navigation bar.
 */
export function LayerIndicator() {
  const isCompact = useIsCompact()

  if (isCompact) return <MobileLayerStrip />
  return <DesktopLayerRail />
}

function DesktopLayerRail() {
  const zoomLevel = useAnatomyStore((state) => state.zoomLevel)
  const activeLayer = useAnatomyStore((state) => state.activeLayer)
  const setZoomLevel = useAnatomyStore((state) => state.setZoomLevel)
  const setActiveLayer = useAnatomyStore((state) => state.setActiveLayer)
  const hitRef = useRef<HTMLDivElement>(null)
  const draggingRef = useRef(false)

  const updateFromPointer = useCallback(
    (clientY: number) => {
      const element = hitRef.current
      if (!element) return
      const rect = element.getBoundingClientRect()
      if (rect.height <= 0) return
      const ratio = clamp((clientY - rect.top) / rect.height, 0, 1)
      setZoomLevel(ratio, 'ui')
    },
    [setZoomLevel],
  )

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return
    draggingRef.current = true
    event.currentTarget.setPointerCapture(event.pointerId)
    updateFromPointer(event.clientY)
  }

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return
    updateFromPointer(event.clientY)
  }

  const endDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    draggingRef.current = false
    try {
      event.currentTarget.releasePointerCapture(event.pointerId)
    } catch {
      /* pointer capture may already be released */
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    let next: number | null = null
    if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = zoomLevel + 0.05
    else if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = zoomLevel - 0.05
    else if (event.key === 'Home') next = MIN_ZOOM
    else if (event.key === 'End') next = MAX_ZOOM
    if (next !== null) {
      event.preventDefault()
      setZoomLevel(clamp(next, MIN_ZOOM, MAX_ZOOM), 'ui')
    }
  }

  const percent = Math.round(zoomLevel * 100)
  // The rail represents depth 0–100%; deeper camera zoom pins it at the bottom.
  const railFraction = clamp(zoomLevel, 0, 1)
  const railPercent = Math.round(railFraction * 100)
  const deepZoom = zoomLevel > 1.001

  return (
    <aside className="layer-rail glass-panel" data-ui-panel aria-label="Anatomical depth indicator">
      <div className="layer-rail__header">
        <span className="layer-rail__eyebrow">Depth</span>
        <span className="layer-rail__percent mono">{percent}%</span>
      </div>

      <div className="layer-rail__stage">
        <div className="layer-rail__line" aria-hidden="true">
          <span className="layer-rail__line-fill" style={{ height: `${railFraction * 100}%` }} />
        </div>

        <div
          ref={hitRef}
          className="layer-rail__hit"
          role="slider"
          tabIndex={0}
          aria-label="Exploration depth"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={railPercent}
          aria-valuetext={`${activeLayer} layer, ${percent} percent zoom${deepZoom ? ', deep zoom' : ''}`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onKeyDown={handleKeyDown}
        >
          <span className="layer-rail__thumb" style={{ top: `${railFraction * 100}%` }} aria-hidden="true" />
        </div>

        {ANATOMICAL_LAYERS.map((layer) => {
          const active = layer.id === activeLayer
          return (
            <button
              key={layer.id}
              type="button"
              className={`layer-rail__stop ${active ? 'is-active' : ''}`}
              style={{ top: `${layer.depth * 100}%`, '--layer-accent': layer.accent } as React.CSSProperties}
              onClick={() => setActiveLayer(layer.id)}
              aria-pressed={active}
              title={`${layer.label} — ${layer.description}`}
            >
              <span className="layer-rail__dot" aria-hidden="true" />
              <span className="layer-rail__label">
                <span className="layer-rail__name">{layer.shortLabel}</span>
                <span className="layer-rail__code mono">
                  {String(Math.round(layer.depth * 100)).padStart(2, '0')}
                </span>
              </span>
            </button>
          )
        })}
      </div>

      <div className="layer-rail__hint">{deepZoom ? 'Deep zoom' : 'Drag to peel'}</div>
    </aside>
  )
}

function MobileLayerStrip() {
  const activeLayer = useAnatomyStore((state) => state.activeLayer)
  const setActiveLayer = useAnatomyStore((state) => state.setActiveLayer)

  return (
    <div className="layer-strip glass-panel" data-ui-panel role="group" aria-label="Anatomical depth layers">
      {ANATOMICAL_LAYERS.map((layer) => {
        const active = layer.id === activeLayer
        return (
          <button
            key={layer.id}
            type="button"
            className={`layer-strip__stop ${active ? 'is-active' : ''}`}
            style={{ '--layer-accent': layer.accent } as React.CSSProperties}
            onClick={() => setActiveLayer(layer.id)}
            aria-pressed={active}
          >
            <span className="layer-strip__dot" aria-hidden="true" />
            {layer.shortLabel}
          </button>
        )
      })}
    </div>
  )
}

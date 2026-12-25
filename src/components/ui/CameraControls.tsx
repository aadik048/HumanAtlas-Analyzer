import { Minus, Plus, RotateCcw } from 'lucide-react'
import { MAX_ZOOM } from '../../data/anatomy'
import { cameraControlApi, useCameraZoom } from '../../hooks/useCameraZoom'
import { useAnatomyStore } from '../../store/anatomyStore'
import { organHasModel } from '../../utils/organAvailability'

/**
 * On-screen zoom/reset controls. Overview buttons drive the store zoom (with
 * damped camera motion); focus buttons move the independent focus camera.
 */
export function CameraControls() {
  const mode = useAnatomyStore((state) => state.mode)
  const selectedOrganId = useAnatomyStore((state) => state.selectedOrganId)
  const bodySex = useAnatomyStore((state) => state.bodySex)
  const { zoomLevel, zoomBy, reset } = useCameraZoom()

  if (mode === 'transitioning') return null

  if (mode === 'organ_focus') {
    // Structures without a 3D model show a stage note; camera buttons would
    // only move around an empty stage.
    if (!selectedOrganId || !organHasModel(selectedOrganId, bodySex)) return null
    return (
      <div className="camera-dock" data-ui-panel>
        <div className="camera-controls glass-panel" role="group" aria-label="Organ camera controls">
          <button
            type="button"
            className="camera-btn"
            aria-label="Zoom out from organ"
            title="Zoom out"
            onClick={() => cameraControlApi.focusZoomBy(1.15)}
          >
            <Minus size={17} />
          </button>
          <button type="button" className="camera-btn camera-btn--reset" onClick={reset} title="Reset organ view">
            <RotateCcw size={14} />
            <span>Reset view</span>
          </button>
          <button
            type="button"
            className="camera-btn"
            aria-label="Zoom in on organ"
            title="Zoom in"
            onClick={() => cameraControlApi.focusZoomBy(0.87)}
          >
            <Plus size={17} />
          </button>
        </div>
        <p className="camera-hint">Drag to rotate · Scroll to zoom at the pointer · Pinch to zoom</p>
      </div>
    )
  }

  return (
    <div className="camera-dock" data-ui-panel>
      <div className="camera-controls glass-panel" role="group" aria-label="Body camera controls">
        <button
          type="button"
          className="camera-btn"
          aria-label="Zoom out — show outer layers"
          title="Zoom out"
          onClick={() => zoomBy(zoomLevel > 1.02 ? -0.25 : -0.12)}
          disabled={zoomLevel <= 0.005}
        >
          <Minus size={17} />
        </button>
        <button
          type="button"
          className="camera-btn camera-btn--reset"
          onClick={reset}
          title="Reset camera and depth"
          aria-label="Reset camera and depth"
        >
          <RotateCcw size={14} />
          <span>Reset</span>
        </button>
        <button
          type="button"
          className="camera-btn"
          aria-label="Zoom in — peel layers and move closer"
          title="Zoom in"
          onClick={() => zoomBy(zoomLevel < 0.99 ? 0.12 : 0.25)}
          disabled={zoomLevel >= MAX_ZOOM - 0.005}
        >
          <Plus size={17} />
        </button>
      </div>
      <p className="camera-hint">Drag to orbit · Scroll to zoom at the pointer &amp; peel layers · Shift + drag to pan</p>
    </div>
  )
}

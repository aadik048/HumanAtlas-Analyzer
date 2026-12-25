import { useState } from 'react'
import { Bug, ChevronDown, ChevronUp } from 'lucide-react'
import { ORGAN_IDS } from '../../data/organs'
import { useAnatomyStore } from '../../store/anatomyStore'
import { countLoadedOrganDetails } from '../../utils/organDetailLoader'
import { organHasModel } from '../../utils/organAvailability'

interface DebugRow {
  label: string
  value: string
  accent?: boolean
}

/**
 * Developer-only diagnostics overlay. It is loaded dynamically and rendered
 * only when import.meta.env.DEV is true, so production bundles stay clean.
 */
export default function DebugPanel() {
  const [open, setOpen] = useState(false)
  const mode = useAnatomyStore((state) => state.mode)
  const bodySex = useAnatomyStore((state) => state.bodySex)
  const selectedOrganId = useAnatomyStore((state) => state.selectedOrganId)
  const cameraDistance = useAnatomyStore((state) => state.cameraDistance)
  const zoomLevel = useAnatomyStore((state) => state.zoomLevel)
  const activeLayer = useAnatomyStore((state) => state.activeLayer)
  const fps = useAnatomyStore((state) => state.fps)
  const modelsLoaded = useAnatomyStore((state) => state.modelsLoaded)
  const quality = useAnatomyStore((state) => state.quality)
  const qualityPreference = useAnatomyStore((state) => state.qualityPreference)
  const motionActive = useAnatomyStore((state) => state.motionActive)
  const hoveredOrganId = useAnatomyStore((state) => state.hoveredOrganId)
  const transitionProgress = useAnatomyStore((state) => state.transitionProgress)
  const chatHistories = useAnatomyStore((state) => state.chatHistories)

  const chatSummary =
    ORGAN_IDS.filter((id) => (chatHistories[id]?.length ?? 0) > 0)
      .map((id) => `${id}:${chatHistories[id]?.length ?? 0}`)
      .join(' ') || 'none'
  const bodyLoaded = modelsLoaded > 0
  const detailCount = countLoadedOrganDetails()
  const assetsLoaded = (bodyLoaded ? 1 : 0) + detailCount
  const rows: DebugRow[] = [
    { label: 'mode', value: mode, accent: true },
    { label: 'bodySex', value: bodySex, accent: true },
    { label: 'selectedOrganId', value: selectedOrganId ?? 'null', accent: selectedOrganId !== null },
    { label: 'organHas3D', value: selectedOrganId ? String(organHasModel(selectedOrganId, bodySex)) : 'n/a' },

    { label: 'activeLayer', value: activeLayer, accent: true },
    { label: 'zoomLevel', value: zoomLevel.toFixed(3) },
    { label: 'cameraDistance', value: `${cameraDistance.toFixed(2)} m` },
    { label: 'transition', value: `${Math.round(transitionProgress * 100)}%` },
    { label: 'hoveredOrganId', value: hoveredOrganId ?? 'null' },
    { label: 'fps', value: String(fps) },
    { label: 'loadedModels', value: `${assetsLoaded} assets · ${bodyLoaded ? 'body' : 'no body'} + ${detailCount} detail` },
    { label: 'quality', value: `${quality} (${qualityPreference})` },
    { label: 'frameloop', value: motionActive || mode !== 'overview' || hoveredOrganId ? 'always' : 'demand' },
    { label: 'chats', value: chatSummary },
  ]

  return (
    <div className="debug-panel" data-ui-panel>
      {open && (
        <div className="debug-panel__body glass-panel" role="region" aria-label="Developer diagnostics">
          <div className="debug-panel__head">
            <span>ATLAS debug</span>
            <span className="debug-panel__env mono">DEV</span>
          </div>
          <dl className="debug-panel__grid">
            {rows.map((row) => (
              <div key={row.label} className="debug-panel__row">
                <dt>{row.label}</dt>
                <dd className={row.accent ? 'is-accent mono' : 'mono'}>{row.value}</dd>
              </div>
            ))}
          </dl>
          <p className="debug-panel__note">
            State transitions are logged to the console with timestamps and previous/next values.
          </p>
        </div>
      )}
      <button
        type="button"
        className="debug-panel__toggle"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-label="Toggle developer diagnostics"
      >
        <Bug size={13} />
        <span>Debug</span>
        {open ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
      </button>
    </div>
  )
}

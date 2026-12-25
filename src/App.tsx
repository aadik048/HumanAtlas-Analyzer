import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { CameraControls } from './components/ui/CameraControls'
import { CreditsModal } from './components/ui/CreditsModal'
import { ErrorBoundary } from './components/ui/ErrorBoundary'
import { FocusStageNote } from './components/ui/FocusStageNote'
import { LayerIndicator } from './components/ui/LayerIndicator'
import { LoadingScreen } from './components/ui/LoadingScreen'
import { MobileSheet } from './components/ui/MobileSheet'
import { Navigation } from './components/ui/Navigation'
import { Onboarding } from './components/ui/Onboarding'
import { ChatPanel } from './components/ui/ChatPanel'
import { MobileOrganBar, OrganIndexPanel } from './components/ui/OrganIndexPanel'
import { OrganInfoPanel } from './components/ui/OrganInfoPanel'
import { OrganTooltip } from './components/ui/OrganTooltip'
import { ParameterPanel } from './components/ui/ParameterPanel'
import { SectionCard } from './components/ui/SectionCard'
import { StructureLibrary } from './components/ui/StructureLibrary'
import { BrandMark } from './components/ui/BrandMark'
import { ORGAN_BY_ID } from './data/organs'
import { useBodyModel } from './hooks/useBodyModel'
import { useIsCompact } from './hooks/useMediaQuery'
import { SceneCanvas } from './components/scene/SceneCanvas'
import { useAnatomyStore } from './store/anatomyStore'
import { organHasModel } from './utils/organAvailability'
import { isWebGLAvailable } from './utils/performance'

const DebugPanel = import.meta.env.DEV ? lazy(() => import('./components/ui/DebugPanel')) : null
const ONBOARDING_KEY = 'atlas:onboarding:v1'

function WebGLFallback() {
  return (
    <div className="crash-screen">
      <div className="crash-card glass-panel">
        <div className="crash-head">
          <BrandMark size={34} />
          <span className="crash-head__name">ATLAS</span>
        </div>
        <div className="eyebrow eyebrow--tight">WebGL 2 required</div>
        <h1>This browser cannot show the 3D atlas</h1>
        <p>
          ATLAS renders full-body anatomical models with WebGL. Enable hardware acceleration or
          open the app in a current version of Chrome, Edge, Firefox or Safari on a device with
          WebGL 2 support.
        </p>
        <ul className="credits-plain-list">
          <li>On desktop, check that hardware acceleration is turned on in browser settings.</li>
          <li>On mobile, close other heavy tabs and try a recent browser version.</li>
          <li>Remote desktop sessions sometimes disable graphics acceleration.</li>
        </ul>
      </div>
    </div>
  )
}

/**
 * ATLAS application shell. It wires the 3D scene to the responsive interface:
 * a male/female body switch, overview panels on desktop, compact structure
 * strips on mobile, a searchable structure library, and a focus layout
 * (left info + simulation, right chat) or mobile bottom sheet.
 */
export default function App() {
  const bodySex = useAnatomyStore((state) => state.bodySex)
  const selectedOrganId = useAnatomyStore((state) => state.selectedOrganId)
  const mode = useAnatomyStore((state) => state.mode)
  const { gltf, progress, error, loading, retry } = useBodyModel(bodySex)
  const isCompact = useIsCompact()
  const [webglOk] = useState(() => isWebGLAvailable())
  const [guideOpen, setGuideOpen] = useState(false)
  const [creditsOpen, setCreditsOpen] = useState(false)
  const [libraryOpen, setLibraryOpen] = useState(false)

  const openGuide = useCallback(() => setGuideOpen(true), [])
  const closeGuide = useCallback(() => setGuideOpen(false), [])
  const openCredits = useCallback(() => setCreditsOpen(true), [])
  const closeCredits = useCallback(() => setCreditsOpen(false), [])
  const openLibrary = useCallback(() => setLibraryOpen(true), [])
  const closeLibrary = useCallback(() => setLibraryOpen(false), [])

  // A body switch closes the library so its list always reopens in sync.
  useEffect(() => {
    setLibraryOpen(false)
  }, [bodySex])

  // Show the guide once, shortly after the scene appears. The flag is written
  // when the guide opens, so a reload does not show it again.
  useEffect(() => {
    if (!gltf || !webglOk) return
    let seen = false
    try {
      seen = window.localStorage.getItem(ONBOARDING_KEY) === '1'
    } catch {
      seen = false
    }
    if (seen) return
    const timer = window.setTimeout(() => {
      setGuideOpen(true)
      try {
        window.localStorage.setItem(ONBOARDING_KEY, '1')
      } catch {
        /* private mode or storage disabled: guide simply opens once per load */
      }
    }, 1050)
    return () => window.clearTimeout(timer)
  }, [gltf, webglOk])

  // Escape closes an open section card in the full-body view, or exits organ
  // focus. Open modals handle Escape themselves (capture phase) and close
  // first, so this listener only runs when no modal is open.
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return
      if (guideOpen || creditsOpen || libraryOpen) return
      const state = useAnatomyStore.getState()
      if (state.mode === 'overview' && state.selectedSection) {
        state.clearSection()
        return
      }
      if (state.mode === 'organ_focus') state.exitOrganFocus()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [guideOpen, creditsOpen, libraryOpen])

  if (!webglOk) return <WebGLFallback />

  const sceneReady = Boolean(gltf) && !loading
  const showFocusUi = sceneReady && mode === 'organ_focus' && selectedOrganId !== null
  const focusHasModel = selectedOrganId ? organHasModel(selectedOrganId, bodySex) : false
  const focusOrgan = selectedOrganId ? ORGAN_BY_ID[selectedOrganId] : null

  return (
    <div className={`atlas-app mode-${mode} ${isCompact ? 'is-compact' : 'is-desktop'}`}>
      <ErrorBoundary>
        {gltf && <SceneCanvas key={bodySex} gltf={gltf} sex={bodySex} />}
      </ErrorBoundary>

      {gltf && <Navigation onOpenGuide={openGuide} onOpenCredits={openCredits} />}

      {sceneReady && mode === 'overview' && <LayerIndicator />}
      {sceneReady && mode === 'overview' && !isCompact && <OrganIndexPanel onOpenLibrary={openLibrary} />}
      {sceneReady && mode === 'overview' && isCompact && <MobileOrganBar onOpenLibrary={openLibrary} />}
      {sceneReady && (mode === 'overview' || mode === 'organ_focus') && <CameraControls />}
      {sceneReady && mode === 'overview' && <OrganTooltip />}
      {sceneReady && mode === 'overview' && <SectionCard />}

      {showFocusUi && selectedOrganId && focusOrgan && !focusHasModel && <FocusStageNote organId={selectedOrganId} />}

      {showFocusUi && selectedOrganId && (
        isCompact ? (
          <MobileSheet organId={selectedOrganId} />
        ) : (
          <div className="focus-layout">
            <div className="focus-left">
              <OrganInfoPanel organId={selectedOrganId} />
              <ParameterPanel organId={selectedOrganId} />
            </div>
            <div className="focus-right">
              <ChatPanel organId={selectedOrganId} />
            </div>
          </div>
        )
      )}

      {sceneReady && !isCompact && (
        <div className="atlas-credit">
          <span>BodyParts3D · HRA · CC BY 4.0</span>
          <span className="atlas-credit__dot" aria-hidden="true" />
          <span>Simplified educational models · not medical advice</span>
        </div>
      )}

      <Onboarding open={guideOpen && sceneReady} onClose={closeGuide} onOpenCredits={openCredits} />
      <CreditsModal open={creditsOpen} onClose={closeCredits} />
      <StructureLibrary open={libraryOpen && sceneReady} onClose={closeLibrary} />
      <LoadingScreen ready={sceneReady} error={error} progress={progress} onRetry={retry} />

      {DebugPanel && sceneReady && (
        <Suspense fallback={null}>
          <DebugPanel />
        </Suspense>
      )}
    </div>
  )
}

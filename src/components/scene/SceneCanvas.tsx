import { Suspense, useCallback, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { Canvas, useThree } from '@react-three/fiber'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import {
  CAMERA_FOV,
  INITIAL_ZOOM,
  OVERVIEW_DIRECTION,
  overviewDistanceForZoom,
  overviewTargetY,
} from '../../data/anatomy'
import { useAnatomyStore } from '../../store/anatomyStore'
import type { BodySex } from '../../types/anatomy'
import { QUALITY_SETTINGS } from '../../utils/performance'
import { CameraController } from './CameraController'
import { HumanBody } from './HumanBody'
import { LayerController } from './LayerController'
import { OrganFocus } from './OrganFocus'
import { OrganMarkers } from './OrganMarkers'
import { OverviewCoarseSpotlight } from './OverviewCoarseSpotlight'
import { OverviewDetailOrgans } from './OverviewDetailOrgans'
import { PerformanceMonitor } from './PerformanceMonitor'
import { PostEffects } from './PostEffects'
import { SceneLighting } from './SceneLighting'
import { SceneStage } from './SceneStage'
import { VitalStructures } from './VitalStructures'

interface SceneCanvasProps {
  gltf: GLTF
  sex: BodySex
}

const initialDirection = new THREE.Vector3(...OVERVIEW_DIRECTION).normalize()
const initialDistance = overviewDistanceForZoom(INITIAL_ZOOM)

/** Opening camera pose for one body; CameraController keeps it in sync after mount. */
function initialCameraPosition(sex: BodySex): [number, number, number] {
  const targetY = overviewTargetY(INITIAL_ZOOM, sex)
  return [
    initialDirection.x * initialDistance,
    targetY + initialDirection.y * initialDistance,
    initialDirection.z * initialDistance,
  ]
}

/** Keeps renderer settings in sync with the active quality tier. */
function RendererTuning() {
  const gl = useThree((state) => state.gl)
  const quality = useAnatomyStore((state) => state.quality)

  useEffect(() => {
    const settings = QUALITY_SETTINGS[quality]
    gl.toneMappingExposure = 1.0
    gl.shadowMap.enabled = settings.shadows
    gl.shadowMap.type = THREE.PCFSoftShadowMap
    gl.shadowMap.autoUpdate = true
    gl.shadowMap.needsUpdate = true
  }, [gl, quality])

  return null
}

/**
 * The single React Three Fiber canvas. It hosts every scene system and handles
 * background clicks (pointer-miss) that exit organ focus. A miss only counts
 * as a background click when the preceding pointerdown landed on the canvas
 * and the pointer barely moved, so orbiting never exits focus by accident.
 * Clicks on DOM panels never reach the canvas at all.
 */
export function SceneCanvas({ gltf, sex }: SceneCanvasProps) {
  const mode = useAnatomyStore((state) => state.mode)
  const selectedOrganId = useAnatomyStore((state) => state.selectedOrganId)
  const selectedSection = useAnatomyStore((state) => state.selectedSection)
  const motionActive = useAnatomyStore((state) => state.motionActive)
  const hoveredOrganId = useAnatomyStore((state) => state.hoveredOrganId)
  const quality = useAnatomyStore((state) => state.quality)
  const settings = QUALITY_SETTINGS[quality]

  const pointerDownRef = useRef<{ x: number; y: number; time: number } | null>(null)
  const cameraPosition = initialCameraPosition(sex)

  // Keep animating while a section glows so its pulse stays alive.
  const frameloop: 'always' | 'demand' =
    mode !== 'overview' || motionActive || hoveredOrganId !== null || selectedSection !== null ? 'always' : 'demand'

  const handlePointerDownCapture = useCallback((event: React.PointerEvent<HTMLDivElement>) => {
    if (event.target instanceof HTMLCanvasElement) {
      pointerDownRef.current = { x: event.clientX, y: event.clientY, time: performance.now() }
    } else {
      // Pointer started on a DOM overlay (panel, hotspot, button): not a background click.
      pointerDownRef.current = null
    }
  }, [])

  const handlePointerMissed = useCallback((event: MouseEvent) => {
    const down = pointerDownRef.current
    pointerDownRef.current = null
    if (!down) return
    const target = event.target as Element | null
    if (target && typeof target.closest === 'function' && target.closest('[data-ui-panel]')) return
    const moved = Math.hypot(event.clientX - down.x, event.clientY - down.y)
    const elapsed = performance.now() - down.time
    if (moved > 6 || elapsed > 900) return
    const state = useAnatomyStore.getState()
    if (state.mode === 'organ_focus') state.exitOrganFocus()
    else if (state.mode === 'overview' && state.selectedSection) state.clearSection()
  }, [])

  return (
    <div
      className="scene-canvas"
      data-scene-canvas
      onPointerDownCapture={handlePointerDownCapture}
      aria-label="Interactive 3D anatomy scene"
    >
      <Canvas
        frameloop={frameloop}
        dpr={[1, settings.maxDpr]}
        shadows={settings.shadows}
        camera={{ fov: CAMERA_FOV, near: 0.05, far: 70, position: cameraPosition }}
        gl={{
          antialias: settings.antialias,
          alpha: false,
          stencil: false,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.0,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor('#080B12', 1)
          gl.outputColorSpace = THREE.SRGBColorSpace
        }}
        onPointerMissed={handlePointerMissed}
        fallback={
          <div className="scene-fallback">
            <p>WebGL is not available in this browser, so the 3D view cannot start.</p>
          </div>
        }
      >
        <Suspense fallback={null}>
          <RendererTuning />
          <SceneLighting />
          <CameraController />
          <LayerController />
          <HumanBody gltf={gltf} sex={sex} />
          <VitalStructures />
          {mode === 'overview' && <OverviewDetailOrgans />}
          {selectedOrganId && mode !== 'overview' && <OrganFocus organId={selectedOrganId} />}
          <SceneStage />
          {mode === 'overview' && <OverviewCoarseSpotlight />}
          {mode === 'overview' && <OrganMarkers />}
          <PerformanceMonitor />
          {settings.bloom && <PostEffects />}
        </Suspense>
      </Canvas>
    </div>
  )
}

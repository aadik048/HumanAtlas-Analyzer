import { useCallback } from 'react'
import * as THREE from 'three'
import {
  CAMERA_FOV,
  FOCUS_DIRECTION,
  FOCUS_TARGET,
  INITIAL_ZOOM,
  MAX_ZOOM,
  MIN_ZOOM,
  OVERVIEW_DIRECTION,
  overviewDistanceForZoom,
  overviewTargetY,
} from '../data/anatomy'
import type { BodySex } from '../types/anatomy'
import { useAnatomyStore } from '../store/anatomyStore'
import { clamp } from '../utils/animations'

export const OVERVIEW_DIRECTION_VEC = new THREE.Vector3(...OVERVIEW_DIRECTION).normalize()
export const FOCUS_DIRECTION_VEC = new THREE.Vector3(...FOCUS_DIRECTION).normalize()
export const FOCUS_TARGET_VEC = new THREE.Vector3(...FOCUS_TARGET)

/**
 * Bridge for focus-mode zoom buttons. CameraController registers the real
 * implementation while it is mounted; the default is a no-op.
 */
export const cameraControlApi: { focusZoomBy: (factor: number) => void } = {
  focusZoomBy: () => undefined,
}

/** Scratch vectors reused by camera code to avoid per-frame allocations. */
export const cameraScratch = {
  target: new THREE.Vector3(),
  offset: new THREE.Vector3(),
  position: new THREE.Vector3(),
  delta: new THREE.Vector3(),
}

export function computeOverviewTarget(
  zoom: number,
  panOffset: THREE.Vector3,
  out: THREE.Vector3,
  sex: BodySex = 'male',
): THREE.Vector3 {
  return out.set(panOffset.x, overviewTargetY(zoom, sex) + panOffset.y, panOffset.z)
}

/** Overview pose for a given zoom, given an optional orbit direction override. */
export function computeOverviewPose(
  zoom: number,
  panOffset: THREE.Vector3,
  outPosition: THREE.Vector3,
  outTarget: THREE.Vector3,
  orbitDirection?: THREE.Vector3,
): void {
  computeOverviewTarget(zoom, panOffset, outTarget)
  const direction = orbitDirection ?? OVERVIEW_DIRECTION_VEC
  outPosition.copy(outTarget).addScaledVector(direction, overviewDistanceForZoom(zoom))
}

/**
 * Hook used by camera control buttons. Keeps UI components free of direct store
 * plumbing and centralises clamping of incremental zoom steps.
 */
export function useCameraZoom() {
  const zoomLevel = useAnatomyStore((state) => state.zoomLevel)

  const zoomBy = useCallback((delta: number) => {
    const store = useAnatomyStore.getState()
    if (store.mode !== 'overview') return
    store.setZoomLevel(clamp(store.zoomLevel + delta, MIN_ZOOM, MAX_ZOOM), 'ui')
  }, [])

  const zoomTo = useCallback((zoom: number) => {
    const store = useAnatomyStore.getState()
    if (store.mode !== 'overview') return
    store.setZoomLevel(clamp(zoom, MIN_ZOOM, MAX_ZOOM), 'ui')
  }, [])

  const reset = useCallback(() => {
    useAnatomyStore.getState().resetCamera()
  }, [])

  const resetToInitial = useCallback(() => {
    useAnatomyStore.getState().setZoomLevel(INITIAL_ZOOM, 'ui')
  }, [])

  return { zoomLevel, zoomBy, zoomTo, reset, resetToInitial, fov: CAMERA_FOV }
}

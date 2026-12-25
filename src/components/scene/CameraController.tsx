import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import {
  BODY_HEIGHT_SCALE,
  computeFocusDistance,
  ENTER_DURATION_MS,
  EXIT_DURATION_MS,
  FOCUS_MAX_DISTANCE_FACTOR,
  FOCUS_MIN_DISTANCE_FACTOR,
  FOCUS_RESET_DURATION_MS,
  INITIAL_ZOOM,
  OVERVIEW_DEEPEST_DISTANCE,
  OVERVIEW_MAX_DISTANCE,
  RESET_DURATION_MS,
  overviewDistanceForZoom,
  overviewTargetY,
  zoomForOverviewDistance,
} from '../../data/anatomy'
import type { BodySex } from '../../types/anatomy'
import { useAnatomyStore } from '../../store/anatomyStore'
import { clamp, clamp01, easeInOutCubic, lerp, transitionDurationForDelta } from '../../utils/animations'
import { FpsSampler } from '../../utils/performance'
import {
  cameraControlApi,
  computeOverviewTarget,
  FOCUS_DIRECTION_VEC,
  FOCUS_TARGET_VEC,
  OVERVIEW_DIRECTION_VEC,
} from '../../hooks/useCameraZoom'

// World-space limits for the overview orbit target. Zoom-to-cursor can move the
// aim anywhere on the body (for example onto the brain), so limits are absolute
// instead of being relative to the automatic target height.
const TARGET_X_LIMIT = 0.55
const TARGET_Z_LIMIT = 0.42
const TARGET_MIN_Y = 0.12
const TARGET_MAX_Y = 1.7
const MOBILE_BREAKPOINT = 1024

/**
 * Stable prop objects for <OrbitControls>. React Three Fiber only skips
 * re-applying props whose reference is unchanged. With inline objects, every
 * scene re-render (for example when a drag flips the frameloop) re-applied
 * LEFT: ROTATE and cancelled Shift + drag panning mid-gesture.
 */
const OVERVIEW_MOUSE_BUTTONS = {
  LEFT: THREE.MOUSE.ROTATE,
  MIDDLE: THREE.MOUSE.DOLLY,
  RIGHT: THREE.MOUSE.PAN,
}
const OVERVIEW_TOUCHES = {
  ONE: THREE.TOUCH.ROTATE,
  TWO: THREE.TOUCH.DOLLY_PAN,
}
const FOCUS_TOUCHES = {
  ONE: THREE.TOUCH.ROTATE,
  TWO: THREE.TOUCH.DOLLY_ROTATE,
}

interface SavedOverviewPose {
  position: THREE.Vector3
  target: THREE.Vector3
  zoom: number
  panOffset: THREE.Vector3
}

interface TransitionAnim {
  transitionId: string
  startTime: number
  fromPosition: THREE.Vector3
  fromTarget: THREE.Vector3
  toPosition: THREE.Vector3
  toTarget: THREE.Vector3
}

interface ZoomAnim {
  startTime: number
  duration: number
  fromZoom: number
  toZoom: number
}

interface ResetAnim {
  startTime: number
  duration: number
  fromPosition: THREE.Vector3
  fromTarget: THREE.Vector3
  toPosition: THREE.Vector3
  toTarget: THREE.Vector3
  fromZoom: number
  toZoom: number
}

interface FocusResetAnim {
  startTime: number
  duration: number
  fromPosition: THREE.Vector3
  fromTarget: THREE.Vector3
  toPosition: THREE.Vector3
  toTarget: THREE.Vector3
}

function createDefaultOverviewPose(sex: BodySex = 'male'): SavedOverviewPose {
  const target = new THREE.Vector3(0, overviewTargetY(INITIAL_ZOOM, sex), 0)
  const position = target.clone().addScaledVector(OVERVIEW_DIRECTION_VEC, overviewDistanceForZoom(INITIAL_ZOOM))
  return { position, target, zoom: INITIAL_ZOOM, panOffset: new THREE.Vector3() }
}

/**
 * Owns the overview and organ-focus cameras, OrbitControls instances, camera
 * transitions, programmatic zoom/reset animation and Canvas view offset.
 *
 * Overview and focus controls are mounted conditionally. During the 1.2 second
 * enter/exit transition no OrbitControls instance exists, so camera input is
 * physically locked. All async completions carry a transition id.
 */
export function CameraController() {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera
  const size = useThree((state) => state.size)
  const mode = useAnatomyStore((state) => state.mode)

  const overviewRef = useRef<OrbitControlsImpl | null>(null)
  const focusRef = useRef<OrbitControlsImpl | null>(null)

  const panOffsetRef = useRef(new THREE.Vector3())
  const savedOverviewRef = useRef<SavedOverviewPose | null>(null)
  const enterAnimRef = useRef<TransitionAnim | null>(null)
  const exitAnimRef = useRef<TransitionAnim | null>(null)
  const zoomAnimRef = useRef<ZoomAnim | null>(null)
  const resetAnimRef = useRef<ResetAnim | null>(null)
  const focusResetRef = useRef<FocusResetAnim | null>(null)
  const programmaticRef = useRef(false)
  const lastHandledZoomRef = useRef(useAnatomyStore.getState().zoomLevel)
  const lastTargetRef = useRef(new THREE.Vector3(0, overviewTargetY(useAnatomyStore.getState().zoomLevel), 0))
  const handledNonceRef = useRef(useAnatomyStore.getState().cameraResetNonce)
  const lastActivityRef = useRef(0)
  const statsTimerRef = useRef(0)
  const fpsSampler = useMemo(() => new FpsSampler(), [])
  const viewShiftRef = useRef(0)
  const appliedShiftRef = useRef(0)
  const initializedRef = useRef(false)
  const modeRef = useRef(mode)
  const sizeRef = useRef(size)
  sizeRef.current = size
  modeRef.current = mode

  // Reusable objects owned by this controller instance.
  const scratchRef = useRef({
    target: new THREE.Vector3(),
    position: new THREE.Vector3(),
    direction: new THREE.Vector3(),
    focusPosition: new THREE.Vector3(),
    focusTarget: new THREE.Vector3(),
    delta: new THREE.Vector3(),
    defaultTarget: new THREE.Vector3(),
    defaultPosition: new THREE.Vector3(),
    pointerTarget: new THREE.Vector3(),
  })

  const computeFocusPose = (outPosition: THREE.Vector3, outTarget: THREE.Vector3) => {
    const { width, height } = sizeRef.current
    const distance = computeFocusDistance(width, height)
    outTarget.copy(FOCUS_TARGET_VEC)
    outPosition.copy(FOCUS_TARGET_VEC).addScaledVector(FOCUS_DIRECTION_VEC, distance)
    return distance
  }

  /** Moves the camera along its current orbit direction to the distance for `zoom`. */
  const applyOverviewZoom = (zoom: number) => {
    const controls = overviewRef.current
    const scratch = scratchRef.current
    computeOverviewTarget(zoom, panOffsetRef.current, scratch.target, useAnatomyStore.getState().bodySex)
    const currentTarget = controls?.target ?? scratch.target
    scratch.direction.copy(camera.position).sub(currentTarget)
    if (scratch.direction.lengthSq() < 1e-6) scratch.direction.copy(OVERVIEW_DIRECTION_VEC)
    scratch.direction.normalize()
    scratch.position.copy(scratch.target).addScaledVector(scratch.direction, overviewDistanceForZoom(zoom))
    camera.position.copy(scratch.position)
    if (controls) controls.target.copy(scratch.target)
    lastTargetRef.current.copy(scratch.target)
    camera.lookAt(scratch.target)
  }

  // ---------------------------------------------------------------------------
  // Initial overview camera pose
  // ---------------------------------------------------------------------------
  useLayoutEffect(() => {
    if (initializedRef.current) return
    initializedRef.current = true
    const state = useAnatomyStore.getState()
    const scratch = scratchRef.current
    computeOverviewTarget(state.zoomLevel, panOffsetRef.current, scratch.target, state.bodySex)
    camera.position.copy(scratch.target).addScaledVector(OVERVIEW_DIRECTION_VEC, overviewDistanceForZoom(state.zoomLevel))
    camera.lookAt(scratch.target)
    if (overviewRef.current) {
      overviewRef.current.target.copy(scratch.target)
      overviewRef.current.update()
    }
    lastTargetRef.current.copy(scratch.target)
    lastHandledZoomRef.current = state.zoomLevel
    lastActivityRef.current = performance.now()
  }, [camera])

  // ---------------------------------------------------------------------------
  // Controls lifecycle. Conditional rendering means no controls exist mid-transition.
  // ---------------------------------------------------------------------------
  useEffect(() => {
    if (mode !== 'overview') {
      document.body.classList.remove('atlas-pan-mode')
      return
    }
    const controls = overviewRef.current
    if (!controls) return
    const state = useAnatomyStore.getState()
    const scratch = scratchRef.current

    const handleChange = () => {
      if (programmaticRef.current || resetAnimRef.current) return
      lastActivityRef.current = performance.now()
      const state = useAnatomyStore.getState()
      const target = controls.target
      const scale = BODY_HEIGHT_SCALE[state.bodySex]
      // Keep the aim inside the body volume after zoom-to-cursor or panning.
      const clampedX = clamp(target.x, -TARGET_X_LIMIT, TARGET_X_LIMIT)
      const clampedY = clamp(target.y, TARGET_MIN_Y * scale, TARGET_MAX_Y * scale)
      const clampedZ = clamp(target.z, -TARGET_Z_LIMIT, TARGET_Z_LIMIT)
      if (clampedX !== target.x || clampedY !== target.y || clampedZ !== target.z) {
        scratch.delta.set(clampedX - target.x, clampedY - target.y, clampedZ - target.z)
        target.add(scratch.delta)
        camera.position.add(scratch.delta)
      }
      const derived = zoomForOverviewDistance(camera.position.distanceTo(target))
      const autoY = overviewTargetY(derived, state.bodySex)
      // Remember the aim relative to the automatic target height. UI zoom
      // buttons and layer stops keep this aim; Reset clears it.
      panOffsetRef.current.set(target.x, target.y - autoY, target.z)
      lastTargetRef.current.copy(target)
      state.syncZoomFromCamera(derived)
    }

    const handleStart = () => {
      lastActivityRef.current = performance.now()
      if (resetAnimRef.current) {
        // Input during reset is ignored until the reset animation finishes.
        controls.enabled = false
        return
      }
      programmaticRef.current = false
      zoomAnimRef.current = null
      lastHandledZoomRef.current = useAnatomyStore.getState().zoomLevel
      useAnatomyStore.getState().setMotionActive(true)
    }

    const handleEnd = () => {
      lastActivityRef.current = performance.now()
      useAnatomyStore.getState().setMotionActive(true)
    }

    controls.addEventListener('change', handleChange)
    controls.addEventListener('start', handleStart)
    controls.addEventListener('end', handleEnd)
    controls.target.copy(
      computeOverviewTarget(state.zoomLevel, panOffsetRef.current, scratch.target, state.bodySex),
    )
    lastTargetRef.current.copy(controls.target)
    controls.minDistance = OVERVIEW_DEEPEST_DISTANCE
    controls.maxDistance = OVERVIEW_MAX_DISTANCE
    controls.enabled = true
    controls.update()
    lastHandledZoomRef.current = state.zoomLevel

    // OrbitControls already maps Shift + left-drag to pan (and Shift + an
    // explicit PAN button back to rotate), so only the cursor-state class is
    // toggled here. Changing mouseButtons.LEFT while Shift is held would invert
    // that built-in mapping and turn the gesture back into a rotation.
    const handleShift = (event: KeyboardEvent) => {
      const active = event.type === 'keydown' && event.key === 'Shift'
      document.body.classList.toggle('atlas-pan-mode', active)
    }
    const releaseShift = () => {
      document.body.classList.remove('atlas-pan-mode')
    }
    window.addEventListener('keydown', handleShift)
    window.addEventListener('keyup', handleShift)
    window.addEventListener('blur', releaseShift)

    return () => {
      controls.removeEventListener('change', handleChange)
      controls.removeEventListener('start', handleStart)
      controls.removeEventListener('end', handleEnd)
      window.removeEventListener('keydown', handleShift)
      window.removeEventListener('keyup', handleShift)
      window.removeEventListener('blur', releaseShift)
      releaseShift()
    }
  }, [mode, camera])

  // Focus controls lifecycle and resize limits.
  useEffect(() => {
    if (mode !== 'organ_focus') return
    const controls = focusRef.current
    if (!controls) return
    const distance = computeFocusDistance(size.width, size.height)
    controls.target.copy(FOCUS_TARGET_VEC)
    controls.minDistance = distance * FOCUS_MIN_DISTANCE_FACTOR
    controls.maxDistance = distance * FOCUS_MAX_DISTANCE_FACTOR
    controls.enabled = !focusResetRef.current
    controls.update()
  }, [mode, size.width, size.height])

  // Focus controls interaction cancels a running reset.
  useEffect(() => {
    if (mode !== 'organ_focus') return
    const controls = focusRef.current
    if (!controls) return
    const handleStart = () => {
      focusResetRef.current = null
      controls.enabled = true
      lastActivityRef.current = performance.now()
    }
    controls.addEventListener('start', handleStart)
    return () => controls.removeEventListener('start', handleStart)
  }, [mode])

  // Bridge for the on-screen focus zoom buttons.
  useEffect(() => {
    cameraControlApi.focusZoomBy = (factor: number) => {
      const controls = focusRef.current
      const state = useAnatomyStore.getState()
      if (!controls || state.mode !== 'organ_focus') return
      focusResetRef.current = null
      const offset = scratchRef.current.delta.copy(camera.position).sub(controls.target)
      const currentDistance = offset.length()
      if (currentDistance < 1e-4) return
      const nextDistance = clamp(currentDistance * factor, controls.minDistance, controls.maxDistance)
      offset.multiplyScalar(nextDistance / currentDistance)
      camera.position.copy(controls.target).add(offset)
      controls.update()
      lastActivityRef.current = performance.now()
      state.setMotionActive(true)
    }
    return () => {
      cameraControlApi.focusZoomBy = () => undefined
    }
  }, [camera])

  // When entering focus finishes, keep the view offset clean on desktop.
  useEffect(() => {
    if (mode !== 'organ_focus' || size.width >= MOBILE_BREAKPOINT) {
      viewShiftRef.current = 0
      if (size.width >= MOBILE_BREAKPOINT && appliedShiftRef.current > 0) {
        camera.clearViewOffset()
        appliedShiftRef.current = 0
      }
    }
  }, [mode, size.width, camera])

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05)
    const now = performance.now()
    const state = useAnatomyStore.getState()
    const scratch = scratchRef.current
    const width = sizeRef.current.width

    fpsSampler.sample(rawDelta)
    statsTimerRef.current += delta
    if (statsTimerRef.current >= 0.5) {
      statsTimerRef.current = 0
      const controls = modeRef.current === 'organ_focus' ? focusRef.current : overviewRef.current
      const refPoint = controls?.target ?? FOCUS_TARGET_VEC
      state.setCameraStats(camera.position.distanceTo(refPoint), fpsSampler.fps)
    }

    // -------------------------------------------------------------------------
    // Transitioning: camera path is driven exclusively here.
    // -------------------------------------------------------------------------
    if (state.mode === 'transitioning' && state.transition) {
      const transition = state.transition
      if (transition.direction === 'enter') {
        if (!enterAnimRef.current || enterAnimRef.current.transitionId !== transition.id) {
          const fromPosition = camera.position.clone()
          const fromTarget =
            overviewRef.current?.target.clone() ??
            computeOverviewTarget(state.zoomLevel, panOffsetRef.current, new THREE.Vector3(), state.bodySex).clone()
          const savedTarget = fromTarget.clone()
          savedOverviewRef.current = {
            position: fromPosition.clone(),
            target: savedTarget,
            zoom: state.zoomLevel,
            panOffset: panOffsetRef.current.clone(),
          }
          computeFocusPose(scratch.focusPosition, scratch.focusTarget)
          enterAnimRef.current = {
            transitionId: transition.id,
            startTime: now,
            fromPosition,
            fromTarget,
            toPosition: scratch.focusPosition.clone(),
            toTarget: scratch.focusTarget.clone(),
          }
          exitAnimRef.current = null
          zoomAnimRef.current = null
          resetAnimRef.current = null
          focusResetRef.current = null
          programmaticRef.current = false
          viewShiftRef.current = 0
          appliedShiftRef.current = 0
          camera.clearViewOffset()
          lastActivityRef.current = now
        }
        const anim = enterAnimRef.current
        const t = clamp01((now - anim.startTime) / ENTER_DURATION_MS)
        const eased = easeInOutCubic(t)
        state.setTransitionProgress(transition.id, t)
        camera.position.lerpVectors(anim.fromPosition, anim.toPosition, eased)
        camera.position.y += Math.sin(Math.PI * eased) * 0.16
        scratch.target.lerpVectors(anim.fromTarget, anim.toTarget, eased)
        camera.lookAt(scratch.target)
        if (t >= 1) {
          camera.position.copy(anim.toPosition)
          camera.lookAt(anim.toTarget)
          camera.clearViewOffset()
          state.completeTransition(transition.id)
        }
        return
      }

      // Exit transition
      if (!exitAnimRef.current || exitAnimRef.current.transitionId !== transition.id) {
        const saved = savedOverviewRef.current ?? createDefaultOverviewPose(state.bodySex)
        const fromPosition = camera.position.clone()
        // While focus controls are unmounted, the last known target is the focus centre.
        const fromTarget = FOCUS_TARGET_VEC.clone()
        exitAnimRef.current = {
          transitionId: transition.id,
          startTime: now,
          fromPosition,
          fromTarget,
          toPosition: saved.position.clone(),
          toTarget: saved.target.clone(),
        }
        enterAnimRef.current = null
        zoomAnimRef.current = null
        focusResetRef.current = null
        viewShiftRef.current = 0
        lastActivityRef.current = now
        if (focusRef.current) focusRef.current.enabled = false
      }
      const anim = exitAnimRef.current
      const t = clamp01((now - anim.startTime) / EXIT_DURATION_MS)
      const eased = easeInOutCubic(t)
      state.setTransitionProgress(transition.id, t)
      camera.position.lerpVectors(anim.fromPosition, anim.toPosition, eased)
      camera.position.y += Math.sin(Math.PI * eased) * 0.12
      scratch.target.lerpVectors(anim.fromTarget, anim.toTarget, eased)
      camera.lookAt(scratch.target)
      // Smoothly fade out mobile view shift while flying back.
      if (appliedShiftRef.current > 0.5) {
        const nextShift = lerp(appliedShiftRef.current, 0, 1 - Math.exp(-10 * delta))
        appliedShiftRef.current = nextShift < 0.3 ? 0 : nextShift
        if (appliedShiftRef.current > 0) {
          camera.setViewOffset(sizeRef.current.width, sizeRef.current.height, 0, appliedShiftRef.current, sizeRef.current.width, sizeRef.current.height)
        } else {
          camera.clearViewOffset()
        }
      }
      if (t >= 1) {
        camera.position.copy(anim.toPosition)
        camera.lookAt(anim.toTarget)
        camera.clearViewOffset()
        appliedShiftRef.current = 0
        viewShiftRef.current = 0
        const saved = savedOverviewRef.current
        if (saved) {
          panOffsetRef.current.copy(saved.panOffset)
          lastHandledZoomRef.current = saved.zoom
        }
        state.completeTransition(transition.id)
      }
      return
    }

    // -------------------------------------------------------------------------
    // Organ focus: OrbitControls owns orbit/zoom. We handle reset + view offset.
    // -------------------------------------------------------------------------
    if (state.mode === 'organ_focus') {
      if (state.cameraResetNonce !== handledNonceRef.current) {
        handledNonceRef.current = state.cameraResetNonce
        const fromPosition = camera.position.clone()
        const fromTarget = focusRef.current?.target.clone() ?? FOCUS_TARGET_VEC.clone()
        computeFocusPose(scratch.focusPosition, scratch.focusTarget)
        focusResetRef.current = {
          startTime: now,
          duration: FOCUS_RESET_DURATION_MS,
          fromPosition,
          fromTarget,
          toPosition: scratch.focusPosition.clone(),
          toTarget: scratch.focusTarget.clone(),
        }
        if (focusRef.current) focusRef.current.enabled = false
        lastActivityRef.current = now
      }

      const anim = focusResetRef.current
      if (anim) {
        const t = clamp01((now - anim.startTime) / anim.duration)
        const eased = easeInOutCubic(t)
        camera.position.lerpVectors(anim.fromPosition, anim.toPosition, eased)
        scratch.target.lerpVectors(anim.fromTarget, anim.toTarget, eased)
        camera.lookAt(scratch.target)
        const controls = focusRef.current
        if (controls) controls.target.copy(scratch.target)
        if (t >= 1) {
          camera.position.copy(anim.toPosition)
          camera.lookAt(anim.toTarget)
          focusResetRef.current = null
          if (controls) {
            controls.target.copy(FOCUS_TARGET_VEC)
            controls.enabled = true
            controls.update()
          }
        }
      }

      // Shift the image upward on compact screens while the bottom sheet is open.
      const compact = width < MOBILE_BREAKPOINT
      const desiredShift = compact ? sizeRef.current.height * (state.mobileSheetOpen ? 0.15 : 0.02) : 0
      viewShiftRef.current += (desiredShift - viewShiftRef.current) * (1 - Math.exp(-8 * delta))
      const shift = viewShiftRef.current < 0.25 ? 0 : viewShiftRef.current
      if (Math.abs(shift - appliedShiftRef.current) > 0.3 || (shift === 0 && appliedShiftRef.current !== 0)) {
        appliedShiftRef.current = shift
        if (shift === 0) camera.clearViewOffset()
        else camera.setViewOffset(sizeRef.current.width, sizeRef.current.height, 0, shift, sizeRef.current.width, sizeRef.current.height)
      }
      return
    }

    // -------------------------------------------------------------------------
    // Overview: programmatic zoom, reset, UI zoom sync and idle detection.
    // -------------------------------------------------------------------------
    if (state.mode !== 'overview') return
    const controls = overviewRef.current
    if (!controls) return

    // Reset camera animation (orbit reset + zoom to initial layer).
    if (state.cameraResetNonce !== handledNonceRef.current && !resetAnimRef.current) {
      handledNonceRef.current = state.cameraResetNonce
      zoomAnimRef.current = null
      programmaticRef.current = false
      const fromPosition = camera.position.clone()
      const fromTarget = controls.target.clone()
      const fromZoom = state.zoomLevel
      scratch.defaultTarget.set(0, overviewTargetY(INITIAL_ZOOM, state.bodySex), 0)
      scratch.defaultPosition.copy(scratch.defaultTarget).addScaledVector(OVERVIEW_DIRECTION_VEC, overviewDistanceForZoom(INITIAL_ZOOM))
      resetAnimRef.current = {
        startTime: now,
        duration: RESET_DURATION_MS,
        fromPosition,
        fromTarget,
        toPosition: scratch.defaultPosition.clone(),
        toTarget: scratch.defaultTarget.clone(),
        fromZoom,
        toZoom: INITIAL_ZOOM,
      }
      panOffsetRef.current.set(0, 0, 0)
      controls.enabled = false
      lastActivityRef.current = now
      lastHandledZoomRef.current = fromZoom
    }

    if (resetAnimRef.current) {
      const anim = resetAnimRef.current
      const t = clamp01((now - anim.startTime) / anim.duration)
      const eased = easeInOutCubic(t)
      camera.position.lerpVectors(anim.fromPosition, anim.toPosition, eased)
      scratch.target.lerpVectors(anim.fromTarget, anim.toTarget, eased)
      camera.lookAt(scratch.target)
      controls.target.copy(scratch.target)
      const zoom = lerp(anim.fromZoom, anim.toZoom, eased)
      lastHandledZoomRef.current = zoom
      state.setZoomLevel(zoom, 'programmatic')
      if (t >= 1) {
        camera.position.copy(anim.toPosition)
        camera.lookAt(anim.toTarget)
        controls.target.copy(anim.toTarget)
        lastTargetRef.current.copy(anim.toTarget)
        resetAnimRef.current = null
        controls.enabled = true
        controls.update()
        lastHandledZoomRef.current = INITIAL_ZOOM
        state.setZoomLevel(INITIAL_ZOOM, 'programmatic')
      }
      lastActivityRef.current = now
      return
    }

    // Detect external (UI) zoom requests. Camera-originated updates only sync refs.
    if (Math.abs(state.zoomLevel - lastHandledZoomRef.current) > 0.0005) {
      if (state.zoomSource === 'ui') {
        const currentZoom = zoomForOverviewDistance(camera.position.distanceTo(controls.target))
        zoomAnimRef.current = {
          startTime: now,
          duration: transitionDurationForDelta(state.zoomLevel - currentZoom),
          fromZoom: currentZoom,
          toZoom: state.zoomLevel,
        }
        programmaticRef.current = true
        lastHandledZoomRef.current = state.zoomLevel
        lastActivityRef.current = now
      } else {
        lastHandledZoomRef.current = state.zoomLevel
        if (state.zoomSource !== 'programmatic') programmaticRef.current = false
      }
    }

    if (zoomAnimRef.current) {
      const anim = zoomAnimRef.current
      const t = clamp01((now - anim.startTime) / anim.duration)
      const eased = easeInOutCubic(t)
      const zoom = lerp(anim.fromZoom, anim.toZoom, eased)
      applyOverviewZoom(zoom)
      lastHandledZoomRef.current = zoom
      state.setZoomLevel(zoom, 'programmatic')
      lastActivityRef.current = now
      if (t >= 1 || Math.abs(zoom - anim.toZoom) < 0.0004) {
        applyOverviewZoom(anim.toZoom)
        lastHandledZoomRef.current = anim.toZoom
        state.setZoomLevel(anim.toZoom, 'programmatic')
        zoomAnimRef.current = null
        programmaticRef.current = false
        controls.update()
      }
    }

    // Demand-rendering: switch back to 'demand' when the scene is idle.
    const derived = zoomForOverviewDistance(camera.position.distanceTo(controls.target))
    const settled = Math.abs(derived - state.zoomLevel) < 0.0025
    const busy = programmaticRef.current || Boolean(zoomAnimRef.current) || Boolean(resetAnimRef.current)
    if (!busy && settled && now - lastActivityRef.current > 550) {
      if (state.motionActive && state.hoveredOrganId === null) state.setMotionActive(false)
    } else {
      lastActivityRef.current = now
    }
  })

  return (
    <>
      {mode === 'overview' && (
        <OrbitControls
          ref={overviewRef}
          enabled
          enableDamping
          dampingFactor={0.075}
          enablePan
          zoomToCursor
          screenSpacePanning
          rotateSpeed={0.62}
          zoomSpeed={0.72}
          minDistance={OVERVIEW_DEEPEST_DISTANCE}
          maxDistance={OVERVIEW_MAX_DISTANCE}
          minPolarAngle={Math.PI * 0.2}
          maxPolarAngle={Math.PI * 0.68}
          mouseButtons={OVERVIEW_MOUSE_BUTTONS}
          touches={OVERVIEW_TOUCHES}
        />
      )}
      {mode === 'organ_focus' && (
        <OrbitControls
          ref={focusRef}
          enabled
          enableDamping
          dampingFactor={0.08}
          enablePan={false}
          zoomToCursor
          rotateSpeed={0.72}
          zoomSpeed={0.82}
          minDistance={1}
          maxDistance={40}
          minPolarAngle={Math.PI * 0.08}
          maxPolarAngle={Math.PI * 0.92}
          touches={FOCUS_TOUCHES}
        />
      )}
    </>
  )
}

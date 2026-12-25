import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { FOCUS_SCALE, FOCUS_TARGET } from '../../data/anatomy'
import { ORGAN_BY_ID } from '../../data/organs'
import { getSubregion } from '../../data/subregions'
import { useAnatomyStore } from '../../store/anatomyStore'
import type { OrganId, PreparedOrganDetail } from '../../types/anatomy'
import { clamp01, easeInOutCubic, lerp } from '../../utils/animations'
import { assignMaterialToGroup, normalizeMeshList } from '../../utils/geometry'
import {
  createFocusMaterial,
  createSectionGhostMaterial,
  createSectionHighlightMaterial,
  createSectionOverlayMaterial,
  organGeometryTone,
} from '../../utils/materials'
import { applySectionSpotlight, sectionGlowIntensity, sortGhostFrontToBack } from '../../utils/sectionHighlight'
import { modelRuntime } from '../../utils/modelRegistry'
import { getLoadedOrganDetail, loadOrganDetail } from '../../utils/organDetailLoader'
import { getOrganDetailPaths } from '../../utils/organAvailability'
import { OrganAnimation } from './OrganAnimation'

interface OrganFocusProps {
  organId: OrganId
}

/**
 * Isolated structure on the focus stage. A shallow clone of the matching meshes
 * (body organ, shared composite or full tissue layer) is animated from its
 * anatomical location to the stage centre and back again. The original body
 * meshes are never repositioned, so restoration is exact.
 *
 * High-detail focus GLBs are loaded lazily per body sex; until they arrive the
 * normalised body meshes are shown, then silently swapped with the detail asset.
 */
export function OrganFocus({ organId }: OrganFocusProps) {
  const organ = ORGAN_BY_ID[organId]
  const sex = useAnatomyStore((state) => state.bodySex)
  const body = modelRuntime.body
  const quality = useAnatomyStore((state) => state.quality)

  const pivotRef = useRef<THREE.Group>(null)
  const motionRef = useRef<THREE.Group>(null)

  const focusMaterial = useMemo(() => createFocusMaterial(organId), [organId])
  const highlightMaterial = useMemo(() => createSectionHighlightMaterial(organId), [organId])
  const ghostMaterial = useMemo(() => createSectionGhostMaterial(organId), [organId])
  const overlayMaterial = useMemo(() => createSectionOverlayMaterial(organId), [organId])
  const tone = useMemo(() => organGeometryTone(organId), [organId])
  useEffect(
    () => () => {
      focusMaterial.dispose()
      highlightMaterial.dispose()
      ghostMaterial.dispose()
      overlayMaterial.dispose()
    },
    [focusMaterial, highlightMaterial, ghostMaterial, overlayMaterial],
  )

  // Section chosen from the full-body section card or the focus info panel.
  const selectedSection = useAnatomyStore((state) => state.selectedSection)
  const activeSection =
    selectedSection && selectedSection.organId === organId
      ? getSubregion(organId, selectedSection.sectionId, sex)
      : undefined
  // Region glow patch for sections without a named mesh (rendered in the organ-normalised space).
  const [overlay, setOverlay] = useState<THREE.BufferGeometry | null>(null)

  const [detail, setDetail] = useState<PreparedOrganDetail | null>(() => getLoadedOrganDetail(organId, sex))

  useEffect(() => {
    if (getOrganDetailPaths(organId, sex).length === 0) {
      setDetail(null)
      return
    }
    const cached = getLoadedOrganDetail(organId, sex)
    if (cached) {
      setDetail(cached)
      return
    }
    let cancelled = false
    setDetail(null)
    loadOrganDetail(organId, sex).then((result) => {
      if (!cancelled && result) setDetail(result)
    })
    return () => {
      cancelled = true
    }
  }, [organId, sex])

  // Fallback built from the full-body named meshes (organ, shared organ or layer).
  const fallback = useMemo(() => {
    if (!body || body.sex !== sex) return null
    return normalizeMeshList(body.organMeshes[organId] ?? [], organId, 'body-fallback')
  }, [body, organId, sex])

  const active = detail ?? fallback
  const activeGroup = active?.group ?? null
  const usingDetail = Boolean(detail)

  useEffect(() => {
    if (!activeGroup) return
    assignMaterialToGroup(activeGroup, focusMaterial, tone)
  }, [activeGroup, focusMaterial, tone])

  // Spotlight the selected section: its meshes glow, the rest of the organ turns
  // see-through so deep parts are visible. Sections without their own mesh get
  // a glowing region on the surface around the section anchor.
  useEffect(() => {
    if (!activeGroup) {
      setOverlay(null)
      return
    }
    const outcome = applySectionSpotlight(activeGroup, activeSection ?? null, {
      focus: focusMaterial,
      highlight: highlightMaterial,
      ghost: ghostMaterial,
      overlay: overlayMaterial,
    })
    setOverlay(outcome.overlay)
    return () => {
      outcome.overlay?.dispose()
    }
  }, [activeGroup, activeSection, focusMaterial, highlightMaterial, ghostMaterial, overlayMaterial])

  useEffect(() => {
    if (!activeGroup) return
    const cast = quality === 'high'
    activeGroup.traverse((object) => {
      const mesh = object as THREE.Mesh
      if (mesh.isMesh) {
        mesh.castShadow = cast
        mesh.receiveShadow = false
        mesh.renderOrder = 0
      }
    })
  }, [activeGroup, quality])

  // Snapshot of the structure's original anatomical centre and radius.
  const snapshot = body?.snapshots[organId]
  const sourceCenterX = snapshot?.center.x ?? active?.center[0] ?? FOCUS_TARGET[0]
  const sourceCenterY = snapshot?.center.y ?? active?.center[1] ?? FOCUS_TARGET[1]
  const sourceCenterZ = snapshot?.center.z ?? active?.center[2] ?? FOCUS_TARGET[2]
  const sourceRadius = snapshot?.radius ?? fallback?.radius ?? detail?.radius ?? 0.1
  const offsetX = sourceCenterX - FOCUS_TARGET[0]
  const offsetY = sourceCenterY - FOCUS_TARGET[1]
  const offsetZ = sourceCenterZ - FOCUS_TARGET[2]
  const targetRadiusRef = useRef(sourceRadius)
  targetRadiusRef.current = sourceRadius

  useFrame((frame) => {
    // Gentle pulse on the selected section so it stands out from the rest of the model.
    const glow = sectionGlowIntensity(frame.clock.elapsedTime)
    highlightMaterial.emissiveIntensity = glow
    overlayMaterial.emissiveIntensity = glow
    if (activeSection && activeGroup) sortGhostFrontToBack(activeGroup, frame.camera, ghostMaterial)
    const pivot = pivotRef.current
    if (!pivot) return
    const state = useAnatomyStore.getState()
    const transition = state.transition
    const eased = transition ? easeInOutCubic(clamp01(state.transitionProgress)) : 0
    const sourceBlend = transition
      ? transition.direction === 'enter'
        ? 1 - eased
        : eased
      : 0

    pivot.position.set(
      FOCUS_TARGET[0] + offsetX * sourceBlend,
      FOCUS_TARGET[1] + offsetY * sourceBlend,
      FOCUS_TARGET[2] + offsetZ * sourceBlend,
    )
    const scale = lerp(FOCUS_SCALE, targetRadiusRef.current, sourceBlend)
    pivot.scale.setScalar(scale)
  })

  const stopPointer = (event: ThreeEvent<PointerEvent | MouseEvent>) => {
    event.stopPropagation()
  }

  if (!activeGroup || !organ) {
    return null
  }

  return (
    <group
      ref={pivotRef}
      position={FOCUS_TARGET}
      onPointerDown={stopPointer}
      onClick={stopPointer}
    >
      <group ref={motionRef}>
        <primitive key={usingDetail ? 'detail' : 'fallback'} object={activeGroup} />
        {overlay && <mesh geometry={overlay} material={overlayMaterial} />}
      </group>
      <OrganAnimation organId={organId} motionRef={motionRef} material={focusMaterial} />
    </group>
  )
}

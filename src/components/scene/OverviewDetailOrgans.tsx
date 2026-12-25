import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { ORGANS } from '../../data/organs'
import { getSubregion, sectionRevealZoom } from '../../data/subregions'
import { useAnatomyStore } from '../../store/anatomyStore'
import type { BodySex, OrganId, PreparedOrganDetail } from '../../types/anatomy'
import { assignMaterialToGroup } from '../../utils/geometry'
import {
  createFocusMaterial,
  createSectionGhostMaterial,
  createSectionHighlightMaterial,
  createSectionOverlayMaterial,
  organGeometryTone,
} from '../../utils/materials'
import { modelRuntime, type OrganSnapshot } from '../../utils/modelRegistry'
import { getOrganDetailPaths } from '../../utils/organAvailability'
import { getLoadedOrganDetail, loadOrganDetail } from '../../utils/organDetailLoader'
import { DETAIL_MODEL_OWNER, detailModelOwner, useOverviewDetailStore } from '../../utils/overviewDetailStore'
import {
  applySectionSpotlight,
  sectionGlowIntensity,
  sortGhostFrontToBack,
  type SectionSpotlightMaterials,
} from '../../utils/sectionHighlight'

/** Long structures whose coarse body mesh is already a good match for their detail model. */
const SKIP_IN_OVERVIEW: OrganId[] = ['spinal_cord']

/** The organ must sit within this fraction of the screen centre to load its detail model. */
const CENTER_ENTER = 0.34
const CENTER_HOLD = 0.46
const ZOOM_EXIT_MARGIN = 0.06

/**
 * Full-body view: swaps the coarse body organ meshes for their detailed,
 * multi-part models once the camera moves in on them (or as soon as one of
 * their sections is selected). The detailed models keep their exact place in
 * the body, so highlighting a part shows it in its true anatomical position.
 */
export function OverviewDetailOrgans() {
  const body = modelRuntime.body
  const sex = useAnatomyStore((state) => state.bodySex)
  const modelsLoaded = useAnatomyStore((state) => state.modelsLoaded)

  const entries = useMemo(() => {
    if (!body || body.sex !== sex) return []
    const list: Array<{ organId: OrganId; snapshot: OrganSnapshot }> = []
    for (const organ of ORGANS) {
      // Alias structures (colon, cervix) reuse the detailed model of their owner.
      if (organ.id in DETAIL_MODEL_OWNER || SKIP_IN_OVERVIEW.includes(organ.id)) continue
      if (getOrganDetailPaths(organ.id, sex).length === 0) continue
      const snapshot = body.snapshots[organ.id]
      if (!snapshot) continue
      list.push({ organId: organ.id, snapshot })
    }
    return list
    // modelsLoaded changes when a new body finishes preparing.
  }, [body, sex, modelsLoaded])

  return (
    <>
      {entries.map(({ organId, snapshot }) => (
        <OverviewDetailOrgan key={`${sex}:${organId}`} organId={organId} snapshot={snapshot} sex={sex} />
      ))}
    </>
  )
}

interface OverviewDetailOrganProps {
  organId: OrganId
  snapshot: OrganSnapshot
  sex: BodySex
}

function OverviewDetailOrgan({ organId, snapshot, sex }: OverviewDetailOrganProps) {
  const camera = useThree((state) => state.camera)
  const invalidate = useThree((state) => state.invalidate)
  const wrapperRef = useRef<THREE.Group>(null)
  const selectedSection = useAnatomyStore((state) => state.selectedSection)

  const revealZoom = useMemo(() => sectionRevealZoom(snapshot.radius), [snapshot.radius])
  const scratch = useMemo(() => new THREE.Vector3(), [])

  // Section of this organ (or of an alias structure that shares its model) that is currently selected.
  const activeSection = useMemo(() => {
    if (!selectedSection || detailModelOwner(selectedSection.organId) !== organId) return null
    return getSubregion(selectedSection.organId, selectedSection.sectionId, sex) ?? null
  }, [selectedSection, organId, sex])

  const tone = useMemo(() => organGeometryTone(organId), [organId])
  const materials = useMemo<SectionSpotlightMaterials>(
    () => ({
      focus: createFocusMaterial(organId),
      highlight: createSectionHighlightMaterial(organId),
      ghost: createSectionGhostMaterial(organId),
      overlay: createSectionOverlayMaterial(organId),
    }),
    [organId],
  )
  useEffect(
    () => () => {
      materials.focus.dispose()
      materials.highlight.dispose()
      materials.ghost.dispose()
      materials.overlay.dispose()
    },
    [materials],
  )

  const [detail, setDetail] = useState<PreparedOrganDetail | null>(() => getLoadedOrganDetail(organId, sex))
  const detailRef = useRef<PreparedOrganDetail | null>(detail)
  const loadingRef = useRef(false)
  const activeRef = useRef(false)
  const cancelledRef = useRef(false)

  // Lightweight mesh copies (geometry is shared with the cached detail model).
  const clone = useMemo(() => (detail ? detail.group.clone(true) : null), [detail])

  const [overlay, setOverlay] = useState<THREE.BufferGeometry | null>(null)

  // Paint the organ and spotlight the selected section. When no section is
  // selected every mesh uses the normal focus-stage tissue material.
  useEffect(() => {
    if (!clone) {
      setOverlay(null)
      return
    }
    assignMaterialToGroup(clone, materials.focus, tone)
    const outcome = applySectionSpotlight(clone, activeSection, materials)
    setOverlay(outcome.overlay)
    return () => {
      outcome.overlay?.dispose()
    }
  }, [clone, activeSection, materials, tone])

  // Decide when this organ should be drawn with its detailed model.
  const evaluate = useCallback(() => {
    const wrapper = wrapperRef.current
    const state = useAnatomyStore.getState()
    if (state.mode !== 'overview') {
      if (activeRef.current) {
        activeRef.current = false
        useOverviewDetailStore.getState().setActive(organId, false)
      }
      if (wrapper) wrapper.visible = false
      return
    }
    const selected = state.selectedSection ? detailModelOwner(state.selectedSection.organId) === organId : false
    let wanted = selected
    if (!wanted) {
      const threshold = activeRef.current ? revealZoom - ZOOM_EXIT_MARGIN : revealZoom
      if (state.zoomLevel >= threshold) {
        scratch.copy(snapshot.center).project(camera)
        const limit = activeRef.current ? CENTER_HOLD : CENTER_ENTER
        wanted = scratch.z > -1 && scratch.z < 1 && Math.abs(scratch.x) < limit && Math.abs(scratch.y) < limit
      }
    }
    if (wanted && !detailRef.current && !loadingRef.current) {
      loadingRef.current = true
      loadOrganDetail(organId, sex)
        .then((prepared) => {
          loadingRef.current = false
          if (cancelledRef.current || !prepared) return
          detailRef.current = prepared
          setDetail(prepared)
          invalidate()
        })
        .catch(() => {
          loadingRef.current = false
        })
    }
    const active = wanted && detailRef.current !== null
    if (active !== activeRef.current) {
      activeRef.current = active
      useOverviewDetailStore.getState().setActive(organId, active)
      if (wrapper) wrapper.visible = active
      invalidate()
    }
  }, [camera, invalidate, organId, revealZoom, scratch, snapshot, sex])

  useEffect(() => {
    cancelledRef.current = false
    const unsubscribe = useAnatomyStore.subscribe((state, previous) => {
      if (
        state.mode !== previous.mode ||
        state.zoomLevel !== previous.zoomLevel ||
        state.selectedSection !== previous.selectedSection
      ) {
        evaluate()
      }
    })
    evaluate()
    invalidate()
    return () => {
      cancelledRef.current = true
      unsubscribe()
      if (activeRef.current) {
        activeRef.current = false
        useOverviewDetailStore.getState().setActive(organId, false)
      }
    }
  }, [evaluate, invalidate, organId])

  useLayoutEffect(() => {
    if (wrapperRef.current) wrapperRef.current.visible = false
  }, [])

  useFrame((frame) => {
    evaluate()
    const glow = sectionGlowIntensity(frame.clock.elapsedTime)
    materials.highlight.emissiveIntensity = glow
    materials.overlay.emissiveIntensity = glow
    if (clone && activeSection) sortGhostFrontToBack(clone, frame.camera, materials.ghost)
  })

  const [x, y, z] = [snapshot.center.x, snapshot.center.y, snapshot.center.z]

  return (
    <group ref={wrapperRef} position={[x, y, z]} scale={[snapshot.radius, snapshot.radius, snapshot.radius]}>
      {clone && <primitive object={clone} />}
      {overlay && <mesh geometry={overlay} material={materials.overlay} />}
    </group>
  )
}

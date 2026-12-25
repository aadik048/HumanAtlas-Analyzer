import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { getSubregion } from '../../data/subregions'
import { useAnatomyStore } from '../../store/anatomyStore'
import { createSectionOverlayMaterial } from '../../utils/materials'
import { modelRuntime } from '../../utils/modelRegistry'
import { detailModelOwner, useOverviewDetailStore } from '../../utils/overviewDetailStore'
import {
  buildRegionPatchWorld,
  sectionGlowIntensity,
  sectionHasLocation,
  sectionLocationAnchors,
  sectionRegionRadius,
} from '../../utils/sectionHighlight'

/**
 * Glow patch on the coarse full-body organ mesh for the selected section.
 * It shows as soon as a label is clicked and steps aside when the detailed
 * organ model for the same organ takes over the spotlight.
 */
export function OverviewCoarseSpotlight() {
  const selectedSection = useAnatomyStore((state) => state.selectedSection)
  const bodySex = useAnatomyStore((state) => state.bodySex)
  const modelsLoaded = useAnatomyStore((state) => state.modelsLoaded)
  const activeDetails = useOverviewDetailStore((state) => state.active)

  const organId = selectedSection?.organId ?? null
  const sectionId = selectedSection?.sectionId ?? null
  // Alias organs (colon, cervix) step aside when their owner's detailed model is drawn.
  const detailActive = organId ? activeDetails.includes(detailModelOwner(organId)) : false

  const overlayMaterial = useMemo(() => (organId ? createSectionOverlayMaterial(organId) : null), [organId])
  useEffect(() => () => overlayMaterial?.dispose(), [overlayMaterial])

  const patch = useMemo(() => {
    if (!organId || !sectionId || detailActive || !overlayMaterial) return null
    const body = modelRuntime.body
    if (!body || body.sex !== bodySex) return null
    const section = getSubregion(organId, sectionId, bodySex)
    const snapshot = body.snapshots[organId]
    if (!section || section.outsideModel || !snapshot || !sectionHasLocation(section)) return null
    const meshes = body.organMeshes[organId] ?? []
    if (meshes.length === 0) return null
    const anchors = sectionLocationAnchors(section).map(
      ([x, y, z]) =>
        new THREE.Vector3(
          snapshot.center.x + x * snapshot.radius,
          snapshot.center.y + y * snapshot.radius,
          snapshot.center.z + z * snapshot.radius,
        ),
    )
    return buildRegionPatchWorld(meshes, anchors, sectionRegionRadius(section) * snapshot.radius)
    // modelsLoaded is a dependency because the body meshes arrive with it.
  }, [organId, sectionId, detailActive, overlayMaterial, bodySex, modelsLoaded])

  useEffect(
    () => () => {
      patch?.dispose()
    },
    [patch],
  )

  useFrame((frame) => {
    if (!overlayMaterial) return
    overlayMaterial.emissiveIntensity = sectionGlowIntensity(frame.clock.elapsedTime)
  })

  if (!patch || !overlayMaterial) return null
  return <mesh geometry={patch} material={overlayMaterial} renderOrder={4} />
}

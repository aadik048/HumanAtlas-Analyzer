import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type * as THREE from 'three'
import {
  computeLayerOpacities,
  ORGAN_INTERACTION_ZOOM,
} from '../../data/anatomy'
import { ORGAN_IDS } from '../../data/organs'
import { getSubregion } from '../../data/subregions'
import { useAnatomyStore } from '../../store/anatomyStore'
import type { LayerOpacities, OrganId } from '../../types/anatomy'
import { clamp01, damp, easeInOutCubic } from '../../utils/animations'
import { LAYER_MATERIAL_KEYS, organMaterialKey, SECTION_GHOST_OPACITY, type MaterialRegistry } from '../../utils/materials'
import { modelRuntime, type BodyLayerGroup } from '../../utils/modelRegistry'
import { detailModelOwner, useOverviewDetailStore } from '../../utils/overviewDetailStore'
import { QUALITY_SETTINGS } from '../../utils/performance'
import { sectionHasLocation } from '../../utils/sectionHighlight'

const LAYER_MESH_KEYS: Record<keyof Omit<LayerOpacities, 'organs'>, BodyLayerGroup> = {
  skin: 'skin',
  muscles: 'muscles',
  skeleton: 'skeleton',
  vessels: 'vessels',
  nerves: 'nerves',
}

const GHOST_OPACITY: Record<BodyLayerGroup, number> = {
  skin: 0.045,
  skeleton: 0.036,
  muscles: 0.012,
  vessels: 0,
  nerves: 0,
}

interface FocusBlend {
  amount: number
}

function applyMaterialOpacity(
  material: THREE.MeshPhysicalMaterial,
  opacity: number,
  cache: Map<string, number>,
  key: string,
): void {
  const previous = cache.get(key)
  if (previous !== undefined && Math.abs(previous - opacity) < 0.002) return
  cache.set(key, opacity)

  const solid = opacity >= 0.996
  const targetOpacity = solid ? 1 : Math.max(0, opacity)
  if (solid) {
    if (material.transparent) {
      material.transparent = false
      material.depthWrite = true
      material.needsUpdate = true
    }
    material.opacity = 1
  } else {
    if (!material.transparent) {
      material.transparent = true
      material.depthWrite = false
      material.needsUpdate = true
    }
    material.opacity = targetOpacity
  }
}

function setObjectsVisible(objects: THREE.Object3D[], visible: boolean): void {
  for (const object of objects) {
    if (object.visible !== visible) object.visible = visible
  }
}

/**
 * Drives continuous anatomical layer peeling from zoomLevel, transition progress
 * and overlays. Updates shared materials and visibility directly in useFrame so
 * React never re-renders during peeling or camera transitions.
 */
export function LayerController() {
  const visualZoomRef = useRef(useAnatomyStore.getState().zoomLevel)
  const opacityCache = useRef(new Map<string, number>())
  const visibilityRef = useRef(new Map<string, boolean>())
  const scratch = useMemo<{ base: LayerOpacities; target: LayerOpacities; focus: FocusBlend }>(
    () => ({
      base: { skin: 1, muscles: 0, skeleton: 0, organs: 0, vessels: 0, nerves: 0 },
      target: { skin: 1, muscles: 0, skeleton: 0, organs: 0, vessels: 0, nerves: 0 },
      focus: { amount: 0 },
    }),
    [],
  )

  useFrame((_, rawDelta) => {
    const body = modelRuntime.body
    if (!body) return
    const delta = Math.min(rawDelta, 0.05)
    const state = useAnatomyStore.getState()
    const settings = QUALITY_SETTINGS[state.quality]

    // Smoothly follow store zoom even when UI buttons jump the target.
    visualZoomRef.current = damp(visualZoomRef.current, state.zoomLevel, 11, delta)
    if (Math.abs(visualZoomRef.current - state.zoomLevel) < 0.0008) visualZoomRef.current = state.zoomLevel

    const base = computeLayerOpacities(
      visualZoomRef.current,
      state.overlays,
      settings.allowOverlays,
    )

    // How much the body should fade into a ghost silhouette.
    let focusAmount = 0
    if (state.mode === 'organ_focus') focusAmount = 1
    else if (state.mode === 'transitioning' && state.transition) {
      const eased = easeInOutCubic(clamp01(state.transitionProgress))
      focusAmount = state.transition.direction === 'enter' ? eased : 1 - eased
    }
    scratch.focus.amount = focusAmount

    const target = scratch.target
    const ghostScale = settings.ghostBodyInFocus ? focusAmount : focusAmount >= 0.999 ? 1 : focusAmount
    target.skin = base.skin * (1 - focusAmount) + (settings.ghostBodyInFocus ? GHOST_OPACITY.skin : 0) * focusAmount
    target.muscles = base.muscles * (1 - focusAmount) + (settings.ghostBodyInFocus ? GHOST_OPACITY.muscles : 0) * focusAmount
    target.skeleton = base.skeleton * (1 - focusAmount) + (settings.ghostBodyInFocus ? GHOST_OPACITY.skeleton : 0) * focusAmount
    target.organs = base.organs * (1 - focusAmount)
    target.vessels = base.vessels * (1 - focusAmount)
    target.nerves = base.nerves * (1 - focusAmount)
    void ghostScale

    // While a section of a coarse body organ is selected (its detail model is
    // not shown yet or does not exist), the organ turns see-through and the
    // coarse spotlight patch glows. Sections with only a placeholder anchor
    // make the whole organ glow instead.
    const detailActive = useOverviewDetailStore.getState().active
    let ghostOrganId: OrganId | null = null
    let glowOrganId: OrganId | null = null
    const selectedOwner = state.selectedSection ? detailModelOwner(state.selectedSection.organId) : null
    if (state.mode === 'overview' && state.selectedSection && selectedOwner && !detailActive.includes(selectedOwner)) {
      const section = getSubregion(state.selectedSection.organId, state.selectedSection.sectionId, state.bodySex)
      if (section && !section.outsideModel) {
        if (sectionHasLocation(section)) ghostOrganId = state.selectedSection.organId
        else glowOrganId = state.selectedSection.organId
      }
    }

    applyLayerState(body, target, state.mode, opacityCache.current, visibilityRef.current, ghostOrganId, detailActive)

    // Hover highlight on selectable organs (body meshes) and whole-organ glow
    // for a selected section that has no located anchor.
    const allowHover = state.mode === 'overview' && state.zoomLevel >= ORGAN_INTERACTION_ZOOM && state.hoveredOrganId !== null
    const time = performance.now() * 0.001
    for (const organId of ORGAN_IDS) {
      const material = body.materials.get(organMaterialKey(organId))
      if (!material) continue
      const hovered = allowHover && state.hoveredOrganId === organId
      let highlight = hovered ? 0.5 + Math.sin(time * 4.2) * 0.07 : 0
      if (glowOrganId === organId) highlight = 0.62 + Math.sin(time * 3.3) * 0.2
      if (Math.abs(material.emissiveIntensity - highlight) > 0.001) material.emissiveIntensity = highlight
    }
  })

  return null
}

function layerGroupForMaterialKey(key: string): keyof Omit<LayerOpacities, 'organs'> | 'organs' | null {
  if (key === LAYER_MATERIAL_KEYS.skin) return 'skin'
  if (key === LAYER_MATERIAL_KEYS.muscles) return 'muscles'
  if (key === LAYER_MATERIAL_KEYS.skeleton) return 'skeleton'
  if (key === LAYER_MATERIAL_KEYS.nerves) return 'nerves'
  if (
    key === LAYER_MATERIAL_KEYS.vesselsArtery ||
    key === LAYER_MATERIAL_KEYS.vesselsVein ||
    key === LAYER_MATERIAL_KEYS.vesselsPulmonary
  ) {
    return 'vessels'
  }
  if (key.startsWith('organ:')) return 'organs'
  return null
}

function applyLayerState(
  body: NonNullable<typeof modelRuntime.body>,
  target: LayerOpacities,
  mode: string,
  opacityCache: Map<string, number>,
  visibilityCache: Map<string, boolean>,
  ghostOrganId: OrganId | null,
  detailActive: OrganId[],
): void {
  const setVisibleCached = (key: string, objects: THREE.Object3D[], visible: boolean) => {
    const previous = visibilityCache.get(key)
    if (previous === visible) return
    visibilityCache.set(key, visible)
    setObjectsVisible(objects, visible)
  }

  // Materials shared by layer groups and non-selectable organs. Selectable
  // organ materials are handled below so one of them can turn see-through.
  const registry: MaterialRegistry = body.materials
  registry.forEach((material, key) => {
    if (key.startsWith('organ:') && !key.startsWith('organ:other:')) return
    const layer = layerGroupForMaterialKey(key)
    if (!layer) return
    applyMaterialOpacity(material, target[layer], opacityCache, key)
  })

  for (const organId of ORGAN_IDS) {
    const key = organMaterialKey(organId)
    const material = registry.get(key)
    if (!material) continue
    const opacity = mode === 'overview' && ghostOrganId === organId ? SECTION_GHOST_OPACITY : target.organs
    applyMaterialOpacity(material, opacity, opacityCache, key)
  }

  // Layer mesh visibility.
  const overview = mode === 'overview'
  for (const key of Object.keys(LAYER_MESH_KEYS) as Array<keyof typeof LAYER_MESH_KEYS>) {
    const groupKey = LAYER_MESH_KEYS[key]
    setVisibleCached(`layer:${groupKey}`, body.layerMeshes[groupKey], target[key] > 0.004)
  }

  // Non-selectable organs share the 'organs' opacity curve.
  setVisibleCached('organs:other', body.otherOrganMeshes, target.organs > 0.004)

  // Selectable organ source meshes are only visible in overview, and stay
  // hidden while a detailed model of the same organ is shown in the body.
  const sourceVisible = overview && target.organs > 0.004
  for (const item of body.selectableMeshes) {
    const visible = sourceVisible && !detailActive.includes(item.organId)
    if (item.mesh.visible !== visible) item.mesh.visible = visible
  }
}

import * as THREE from 'three'
import { ORGAN_BY_ID } from '../data/organs'
import type { OrganId, TissueTone } from '../types/anatomy'
import type { TissueTone as GeometryTissueTone } from './geometry'

export const LAYER_MATERIAL_KEYS = {
  skin: 'layer:skin',
  muscles: 'layer:muscles',
  skeleton: 'layer:skeleton',
  vesselsArtery: 'overlay:vessels:artery',
  vesselsVein: 'overlay:vessels:vein',
  vesselsPulmonary: 'overlay:vessels:pulmonary',
  nerves: 'overlay:nerves',
} as const

export type LayerMaterialKey = (typeof LAYER_MATERIAL_KEYS)[keyof typeof LAYER_MATERIAL_KEYS]

export function organMaterialKey(organId: OrganId): string {
  return `organ:${organId}`
}

export function otherOrganMaterialKey(color: string): string {
  return `organ:other:${color.toLowerCase()}`
}

export type MaterialRegistry = Map<string, THREE.MeshPhysicalMaterial>

interface PhysicalOptions {
  color: string
  roughness: number
  clearcoat: number
  clearcoatRoughness?: number
  sheen?: number
  sheenColor?: string
  sheenRoughness?: number
  emissive?: string
  emissiveIntensity?: number
  metalness?: number
  ior?: number
  specularIntensity?: number
  envMapIntensity?: number
}

export function createTissueMaterial(options: PhysicalOptions): THREE.MeshPhysicalMaterial {
  return new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(options.color),
    roughness: options.roughness,
    metalness: options.metalness ?? 0,
    clearcoat: options.clearcoat,
    clearcoatRoughness: options.clearcoatRoughness ?? 0.42,
    sheen: options.sheen ?? 0,
    sheenColor: new THREE.Color(options.sheenColor ?? '#ffffff'),
    sheenRoughness: options.sheenRoughness ?? 0.7,
    ior: options.ior ?? 1.4,
    specularIntensity: options.specularIntensity ?? 0.65,
    emissive: new THREE.Color(options.emissive ?? '#000000'),
    emissiveIntensity: options.emissiveIntensity ?? 0,
    vertexColors: true,
    transparent: false,
    depthWrite: true,
    opacity: 1,
    envMapIntensity: options.envMapIntensity ?? 0.42,
  })
}

/** Body organ base colours, shared by body meshes and focus materials. */
export const ORGAN_BASE_COLORS: Record<string, string> = {
  heart: '#8E2B2A',
  lungs: '#9C5158',
  brain: '#9C7678',
  liver: '#6B3025',
  kidneys: '#82322F',
  stomach: '#B37667',
}

/**
 * Tissue-tinted emissive colours. Using the UI accent colour here (for example
 * cyan for lungs) washes the tissue tint toward white when the simulation glow
 * pulses, so the glow stays inside the organ's own colour family.
 */
export const ORGAN_EMISSIVE_COLORS: Record<string, string> = {
  heart: '#B02E32',
  lungs: '#A64C55',
  brain: '#8F6064',
  liver: '#8A3A2A',
  kidneys: '#8F3430',
  stomach: '#B06250',
}

const TONE_COLORS: Record<TissueTone, { base: string; emissive: string }> = {
  organ: { base: '#B37667', emissive: '#8A4A40' },
  bone: { base: '#CDC1AA', emissive: '#8A7A61' },
  muscle: { base: '#8F322D', emissive: '#8A2A26' },
  skin: { base: '#B27C64', emissive: '#8A5A46' },
  vessel: { base: '#A4483F', emissive: '#8A2E2A' },
  nerve: { base: '#A797F0', emissive: '#6D5FB8' },
}

export function organTissueTone(organId: OrganId): TissueTone {
  return ORGAN_BY_ID[organId]?.tissueTone ?? 'organ'
}

export function getOrganBaseColor(organId: OrganId): string {
  const explicit = ORGAN_BASE_COLORS[organId]
  if (explicit) return explicit
  const organ = ORGAN_BY_ID[organId]
  const tone = organTissueTone(organId)
  if (tone !== 'organ') return TONE_COLORS[tone].base
  return organ?.baseColor ?? organ?.accentColor ?? TONE_COLORS.organ.base
}

export function getOrganEmissiveColor(organId: OrganId): string {
  const explicit = ORGAN_EMISSIVE_COLORS[organId]
  if (explicit) return explicit
  const organ = ORGAN_BY_ID[organId]
  const tone = organTissueTone(organId)
  if (tone !== 'organ') return TONE_COLORS[tone].emissive
  return organ?.baseColor ?? TONE_COLORS.organ.emissive
}

export function createBodyMaterials(allowTranslucency = true): MaterialRegistry {
  const registry: MaterialRegistry = new Map()
  const translucency = allowTranslucency

  registry.set(
    LAYER_MATERIAL_KEYS.skin,
    createTissueMaterial({
      color: '#B27C64',
      roughness: 0.64,
      clearcoat: 0.03,
      clearcoatRoughness: 0.74,
      sheen: 0.3,
      sheenColor: '#F3B79F',
      sheenRoughness: 0.82,
      specularIntensity: 0.46,
      envMapIntensity: 0.38,
    }),
  )
  registry.set(
    LAYER_MATERIAL_KEYS.muscles,
    createTissueMaterial({
      color: '#8F322D',
      roughness: 0.48,
      clearcoat: 0.12,
      clearcoatRoughness: 0.54,
      sheen: 0.24,
      sheenColor: '#FF8B76',
      sheenRoughness: 0.62,
      specularIntensity: 0.58,
      envMapIntensity: 0.44,
    }),
  )
  registry.set(
    LAYER_MATERIAL_KEYS.skeleton,
    createTissueMaterial({
      color: '#CDC1AA',
      roughness: 0.56,
      clearcoat: 0.08,
      clearcoatRoughness: 0.6,
      sheen: 0.08,
      sheenColor: '#FFF7E8',
      sheenRoughness: 0.66,
      specularIntensity: 0.52,
      envMapIntensity: 0.42,
    }),
  )
  registry.set(
    LAYER_MATERIAL_KEYS.vesselsArtery,
    createTissueMaterial({
      color: '#B5403C',
      roughness: 0.5,
      clearcoat: 0.08,
      clearcoatRoughness: 0.55,
      sheen: 0.1,
      sheenColor: '#FF8E86',
      specularIntensity: 0.58,
    }),
  )
  registry.set(
    LAYER_MATERIAL_KEYS.vesselsVein,
    createTissueMaterial({
      color: '#3B5F93',
      roughness: 0.48,
      clearcoat: 0.09,
      clearcoatRoughness: 0.55,
      sheen: 0.1,
      sheenColor: '#93B7FF',
      specularIntensity: 0.58,
    }),
  )
  registry.set(
    LAYER_MATERIAL_KEYS.vesselsPulmonary,
    createTissueMaterial({
      color: '#8559A2',
      roughness: 0.5,
      clearcoat: 0.08,
      clearcoatRoughness: 0.55,
      sheen: 0.1,
      sheenColor: '#D5AEFF',
      specularIntensity: 0.58,
    }),
  )
  registry.set(
    LAYER_MATERIAL_KEYS.nerves,
    createTissueMaterial({
      color: '#A797F0',
      roughness: 0.54,
      clearcoat: 0.05,
      clearcoatRoughness: 0.6,
      sheen: 0.14,
      sheenColor: '#D9D0FF',
      specularIntensity: 0.5,
    }),
  )

  // Selectable organs: one shared material per organ so hover highlighting
  // affects every part of a composite organ (for example, both lungs).
  for (const organId of Object.keys(ORGAN_BY_ID) as OrganId[]) {
    registry.set(
      organMaterialKey(organId),
      createTissueMaterial({
        color: getOrganBaseColor(organId),
        roughness: 0.46,
        clearcoat: 0.17,
        clearcoatRoughness: 0.46,
        sheen: 0.2,
        sheenColor: '#FFD2C4',
        sheenRoughness: 0.6,
        emissive: getOrganEmissiveColor(organId),
        emissiveIntensity: 0,
        specularIntensity: 0.7,
        envMapIntensity: 0.5,
      }),
    )
  }

  // Keep references so linting tools know translucency is a real toggle.
  void translucency
  return registry
}

/** Returns or creates a tinted material for a non-selectable organ mesh. */
export function getOtherOrganMaterial(registry: MaterialRegistry, catalogColor: string): THREE.MeshPhysicalMaterial {
  const key = otherOrganMaterialKey(catalogColor)
  const existing = registry.get(key)
  if (existing) return existing
  const tone = new THREE.Color(catalogColor)
  // Slightly desaturate and darken catalog swatches so they sit naturally in the scene.
  tone.lerp(new THREE.Color('#6e4a44'), 0.16).multiplyScalar(0.88)
  const material = createTissueMaterial({
    color: `#${tone.getHexString()}`,
    roughness: 0.48,
    clearcoat: 0.14,
    clearcoatRoughness: 0.5,
    sheen: 0.16,
    sheenColor: '#FFD4C8',
    sheenRoughness: 0.62,
    specularIntensity: 0.64,
    envMapIntensity: 0.46,
  })
  registry.set(key, material)
  return material
}

/** Fresh, organ-specific material for the isolated focus model. */
export function createFocusMaterial(organId: OrganId): THREE.MeshPhysicalMaterial {
  const tone = organTissueTone(organId)
  const softTissue = organId === 'brain' || organId === 'liver' || organId === 'lungs'
  const hardTissue = tone === 'bone'
  const material = createTissueMaterial({
    color: getOrganBaseColor(organId),
    roughness: organId === 'brain' ? 0.55 : softTissue ? 0.52 : hardTissue ? 0.58 : 0.45,
    clearcoat: organId === 'brain' ? 0.1 : hardTissue ? 0.08 : 0.16,
    clearcoatRoughness: 0.5,
    sheen: organId === 'lungs' ? 0.2 : tone === 'muscle' ? 0.22 : 0.12,
    sheenColor: organId === 'lungs' ? '#FFC9C4' : '#FFB7A6',
    sheenRoughness: 0.7,
    emissive: getOrganEmissiveColor(organId),
    emissiveIntensity: 0,
    specularIntensity: tone === 'nerve' || tone === 'vessel' ? 0.66 : 0.58,
    ior: 1.4,
    envMapIntensity: 0.5,
  })
  material.name = `focus:${organId}`
  return material
}

/** Opacity of the rest of an organ while one of its sections is in the spotlight. */
export const SECTION_GHOST_OPACITY = 0.2

/**
 * Material for the part of a model that belongs to the selected section.
 * It keeps the tissue colour but adds a warm amber glow that pulses, so the
 * learner can see at once which part the description refers to.
 */
export function createSectionHighlightMaterial(organId: OrganId): THREE.MeshPhysicalMaterial {
  const base = new THREE.Color(getOrganBaseColor(organId))
  const tone = organTissueTone(organId)
  // Lift the base toward white a little so the highlighted part reads brighter than its neighbours.
  base.lerp(new THREE.Color('#ffffff'), tone === 'nerve' ? 0.14 : 0.22)
  const material = createTissueMaterial({
    color: `#${base.getHexString()}`,
    roughness: 0.32,
    clearcoat: 0.36,
    clearcoatRoughness: 0.3,
    sheen: 0.24,
    sheenColor: '#FFE2B8',
    sheenRoughness: 0.55,
    emissive: '#FF9D3C',
    emissiveIntensity: 0.72,
    specularIntensity: 0.84,
    envMapIntensity: 0.62,
  })
  material.name = `section-highlight:${organId}`
  return material
}

/**
 * See-through tissue material for the parts of an organ that are NOT in the
 * spotlight. Fading the surrounding tissue uncovers deep structures such as
 * the thalamus or the kidney pyramids, which sit behind outer layers.
 */
export function createSectionGhostMaterial(organId: OrganId): THREE.MeshPhysicalMaterial {
  const material = createTissueMaterial({
    color: getOrganBaseColor(organId),
    roughness: 0.52,
    clearcoat: 0.08,
    clearcoatRoughness: 0.5,
    sheen: 0.05,
    sheenColor: '#FFD2C4',
    emissive: getOrganEmissiveColor(organId),
    emissiveIntensity: 0.05,
    specularIntensity: 0.4,
    envMapIntensity: 0.32,
  })
  material.transparent = true
  material.opacity = SECTION_GHOST_OPACITY
  // Depth writes let the nearest ghost surface hide the layers behind it once
  // the meshes are drawn front-to-back (see sortGhostFrontToBack), which keeps
  // the see-through look fast even on software renderers.
  material.depthWrite = true
  material.name = `section-ghost:${organId}`
  return material
}

/**
 * Material for the glow patch that marks a section on the organ surface when
 * no separate mesh carries the part's name (for example the stomach regions).
 * The patch is drawn as a thin overlay on top of the surface, so it uses
 * polygon offset and double-sided shading.
 */
export function createSectionOverlayMaterial(organId: OrganId): THREE.MeshPhysicalMaterial {
  const tone = organTissueTone(organId)
  const base = new THREE.Color(getOrganBaseColor(organId))
  base.lerp(new THREE.Color('#ffffff'), tone === 'nerve' ? 0.14 : 0.2)
  const material = createTissueMaterial({
    color: `#${base.getHexString()}`,
    roughness: 0.3,
    clearcoat: 0.32,
    clearcoatRoughness: 0.3,
    sheen: 0.2,
    sheenColor: '#FFE2B8',
    sheenRoughness: 0.5,
    emissive: '#FF9D3C',
    emissiveIntensity: 0.72,
    specularIntensity: 0.8,
    envMapIntensity: 0.6,
  })
  material.vertexColors = false
  material.side = THREE.DoubleSide
  material.polygonOffset = true
  material.polygonOffsetFactor = -2
  material.polygonOffsetUnits = -2
  material.needsUpdate = true
  material.name = `section-overlay:${organId}`
  return material
}

/** Tissue tone used when normalising body-mesh fallbacks for an organ. */
export function organGeometryTone(organId: OrganId): GeometryTissueTone {
  return organTissueTone(organId)
}

export function disposeMaterialRegistry(registry: MaterialRegistry): void {
  for (const material of registry.values()) {
    material.dispose()
  }
  registry.clear()
}

/** Converts catalog hex to the vessel material key. */
export function vesselMaterialKeyForColor(color: string): LayerMaterialKey {
  const normalized = color.toLowerCase()
  if (normalized === '#2e6db4') return LAYER_MATERIAL_KEYS.vesselsVein
  if (normalized === '#8e4bb0') return LAYER_MATERIAL_KEYS.vesselsPulmonary
  return LAYER_MATERIAL_KEYS.vesselsArtery
}

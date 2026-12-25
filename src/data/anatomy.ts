import type {
  AnatomicalLayerId,
  BodySex,
  LayerDefinition,
  LayerOpacities,
  OrganId,
} from '../types/anatomy'
import { clamp, clamp01, lerp, smoothstep } from '../utils/animations'

export const INITIAL_ZOOM = 0.1
export const MIN_ZOOM = 0
/** Zoom 0–1 peels skin, muscle, skeleton and organs; zoom 1–3.2 moves in close. */
export const MAX_ZOOM = 3.2

/**
 * Overview orbit limits. Distances are in metres from the orbit target.
 * OVERVIEW_MIN_DISTANCE is the distance at zoom 1 (organs layer). From zoom 1
 * to MAX_ZOOM the camera continues inward to OVERVIEW_DEEPEST_DISTANCE so
 * small structures such as the gallbladder can be studied closely.
 */
export const OVERVIEW_MIN_DISTANCE = 2.3
export const OVERVIEW_MAX_DISTANCE = 4.7
export const OVERVIEW_DEEPEST_DISTANCE = 0.5

/** Height of each body relative to the 1.72 m male reference body. */
export const BODY_HEIGHT_SCALE: Record<BodySex, number> = { male: 1, female: 1.62 / 1.72 }
export const OVERVIEW_TARGET_Y_LOW = 0.9
export const OVERVIEW_TARGET_Y_HIGH = 1.22
export const CAMERA_FOV = 30
export const OVERVIEW_DIRECTION: [number, number, number] = [0.18, 0.07, 1]

/** Focus stage constants. */
export const FOCUS_TARGET: [number, number, number] = [0, 1.15, 0]
export const FOCUS_DIRECTION: [number, number, number] = [0.34, 0.15, 1]
export const FOCUS_SCALE = 1.38
export const FOCUS_MAX_DISTANCE_FACTOR = 1.65
export const FOCUS_MIN_DISTANCE_FACTOR = 0.68

/** Zoom at which organ meshes become clickable in the full-body view. */
export const ORGAN_INTERACTION_ZOOM = 0.58

/** Optional per-organ rest orientation (Euler XYZ radians) for the focus stage. */
export const FOCUS_BASE_ROTATION: Record<OrganId, [number, number, number]> = {
  heart: [0, 0, 0],
  lungs: [0, 0, 0],
  brain: [0, 0, 0],
  liver: [0, 0, 0],
  kidneys: [0, 0, 0],
  stomach: [0, 0, 0],
}

/** Transition timings in milliseconds. */
export const ENTER_DURATION_MS = 1200
export const EXIT_DURATION_MS = 1080
export const RESET_DURATION_MS = 780
export const FOCUS_RESET_DURATION_MS = 620

export const ANATOMICAL_LAYERS: LayerDefinition[] = [
  {
    id: 'skin',
    label: 'Skin',
    shortLabel: 'Skin',
    depth: 0.08,
    range: [0, 0.28],
    accent: '#D9A182',
    description: 'The body’s protective outer covering.',
  },
  {
    id: 'muscular',
    label: 'Muscular system',
    shortLabel: 'Muscle',
    depth: 0.39,
    range: [0.28, 0.5],
    accent: '#D16A4B',
    description: 'Skeletal muscles that move bones and shape the body.',
  },
  {
    id: 'skeletal',
    label: 'Skeleton',
    shortLabel: 'Skeleton',
    depth: 0.58,
    range: [0.5, 0.7],
    accent: '#BFC8D6',
    description: 'Bones that support the body and protect organs.',
  },
  {
    id: 'organs',
    label: 'Internal organs',
    shortLabel: 'Organs',
    depth: 0.84,
    range: [0.7, 1],
    accent: '#E2A554',
    description: 'Vital organs inside the chest, abdomen and skull.',
  },
]

export const LAYER_BY_ID: Record<AnatomicalLayerId, LayerDefinition> = ANATOMICAL_LAYERS.reduce(
  (map, layer) => {
    map[layer.id] = layer
    return map
  },
  {} as Record<AnatomicalLayerId, LayerDefinition>,
)

export function layerForZoom(zoom: number): AnatomicalLayerId {
  if (zoom < 0.28) return 'skin'
  if (zoom < 0.5) return 'muscular'
  if (zoom < 0.7) return 'skeletal'
  return 'organs'
}

export function zoomTargetForLayer(layer: AnatomicalLayerId): number {
  return LAYER_BY_ID[layer].depth
}

/**
 * Continuous layer opacity curve. Zooming in gradually peels skin, then muscle,
 * then bone, exposing organs rather than switching layers on and off.
 */
export function computeLayerOpacities(
  zoom: number,
  overlays: { vessels: boolean; nerves: boolean },
  allowOverlays: boolean,
): LayerOpacities {
  const z = clamp01(zoom)
  const skin = 1 - smoothstep(0.13, 0.32, z)
  const muscles = smoothstep(0.15, 0.31, z) * (1 - smoothstep(0.43, 0.6, z))
  const skeleton = smoothstep(0.34, 0.5, z) * (1 - smoothstep(0.74, 1.06, z))
  const organs = smoothstep(0.5, 0.7, z)
  const deep = smoothstep(0.44, 0.66, z)
  return {
    skin,
    muscles,
    skeleton,
    organs,
    vessels: allowOverlays && overlays.vessels ? deep * 0.84 : 0,
    nerves: allowOverlays && overlays.nerves ? deep * 0.76 : 0,
  }
}

export function overviewDistanceForZoom(zoom: number): number {
  const z = clamp(zoom, MIN_ZOOM, MAX_ZOOM)
  if (z <= 1) return lerp(OVERVIEW_MAX_DISTANCE, OVERVIEW_MIN_DISTANCE, z)
  const t = (z - 1) / (MAX_ZOOM - 1)
  // Exponential in distance, so every wheel or button step feels equally strong.
  return OVERVIEW_MIN_DISTANCE * Math.pow(OVERVIEW_DEEPEST_DISTANCE / OVERVIEW_MIN_DISTANCE, t)
}

export function zoomForOverviewDistance(distance: number): number {
  if (distance >= OVERVIEW_MIN_DISTANCE) {
    return clamp(
      (OVERVIEW_MAX_DISTANCE - distance) / (OVERVIEW_MAX_DISTANCE - OVERVIEW_MIN_DISTANCE),
      MIN_ZOOM,
      1,
    )
  }
  const d = Math.max(distance, OVERVIEW_DEEPEST_DISTANCE)
  const t = Math.log(d / OVERVIEW_MIN_DISTANCE) / Math.log(OVERVIEW_DEEPEST_DISTANCE / OVERVIEW_MIN_DISTANCE)
  return clamp(1 + t * (MAX_ZOOM - 1), 1, MAX_ZOOM)
}

export function overviewTargetY(zoom: number, sex: BodySex = 'male'): number {
  const base = lerp(OVERVIEW_TARGET_Y_LOW, OVERVIEW_TARGET_Y_HIGH, smoothstep(0.18, 0.9, zoom))
  // Deep zoom aims slightly lower, so the liver, gallbladder, stomach and pancreas sit centre-stage.
  const deepBias = 0.045 * smoothstep(1.0, 2.6, zoom)
  return (base - deepBias) * BODY_HEIGHT_SCALE[sex]
}

/**
 * Computes the default focus camera distance so the isolated organ fills a
 * comfortable fraction of the available viewport, leaving room for side panels.
 */
export function computeFocusDistance(viewportWidth: number, viewportHeight: number): number {
  const aspect = Math.max(viewportWidth / Math.max(viewportHeight, 1), 0.3)
  const tanHalfFov = Math.tan(((CAMERA_FOV * Math.PI) / 180) / 2)
  const isCompact = viewportWidth < 1024
  // The bounding sphere is always larger than the organ's visible silhouette, so
  // the distance is computed from a reduced effective radius. This makes the
  // isolated organ fill roughly half of the open stage height on desktop.
  const radius = FOCUS_SCALE * 0.72
  const fillHeight = isCompact ? 0.58 : 0.56
  const fillWidth = isCompact ? 0.86 : viewportWidth < 1200 ? 0.34 : 0.44
  const distanceForHeight = radius / (fillHeight * tanHalfFov)
  const distanceForWidth = radius / (fillWidth * tanHalfFov * aspect)
  return Math.max(distanceForHeight, distanceForWidth)
}

/** Normalises anatomically-authored model metadata and manifest lookups. */
export const ORGAN_INDEX_IN_RAIL: OrganId[] = ['heart', 'lungs', 'brain', 'liver', 'kidneys', 'stomach']

import maleBounds from './body-mesh-bounds-male.json'
import femaleBounds from './body-mesh-bounds-female.json'
import catalogJson from './anatomy-catalog.json'
import { ORGANS } from './organs'
import { boundsKeyFor, getOrganDetailPaths } from '../utils/organAvailability'
import type { BodySex, OrganId } from '../types/anatomy'

export interface ManifestMeshEntry {
  name: string
  label: string
  center: [number, number, number]
  radius: number
  min: [number, number, number]
  max: [number, number, number]
  triangles: number
}

export interface OrganManifestEntry {
  organId: OrganId
  name: string
  sex: 'all' | BodySex
  bodyGlbs: string[]
  meshes: ManifestMeshEntry[]
  detailGlbs: string[]
  detailGlbsBySex: Partial<Record<BodySex, string[]>>
  materialKey: string
  accentColor: string
  /** How the model is normalised at runtime. */
  normalization: {
    unit: 'metres'
    upAxis: 'Y'
    forwardAxis: 'Z'
    origin: 'feet on y = 0'
    focusNormalization: 'centred at origin, bounding sphere radius = 1'
  }
}

interface BodyBoundsFile {
  totalTriangles: number
  sourceBytes?: number
  meshes: Record<
    string,
    {
      center: [number, number, number]
      radius: number
      min: [number, number, number]
      max: [number, number, number]
      triangles: number
    }
  >
}

type CatalogEntry = { key: string; label: string; system: string; color: string }

const maleBoundsFile = maleBounds as unknown as BodyBoundsFile
const femaleBoundsFile = femaleBounds as unknown as BodyBoundsFile
const catalog = catalogJson as CatalogEntry[]
const catalogByKey: Record<string, CatalogEntry> = Object.fromEntries(catalog.map((entry) => [entry.key, entry]))

/**
 * Canonical manifest for every body asset used by the explorer. Both bodies are
 * authored in metres, Y-up, feet on y = 0. The female body is shorter (about
 * 1.62 m) than the male body (about 1.72 m), so camera and marker code derives
 * positions from runtime snapshots rather than fixed coordinates.
 */
export const BODY_MANIFESTS = {
  male: {
    id: 'male-body',
    sex: 'male',
    name: 'Full-body anatomy (male)',
    path: '/models/body/anatomy-male.glb',
    format: 'glTF 2.0 binary (.glb)',
    bytes: 7614076,
    meshes: Object.keys(maleBoundsFile.meshes).length,
    triangles: maleBoundsFile.totalTriangles,
    compression: ['EXT_meshopt_compression', 'KHR_mesh_quantization'],
    dracoDecoderPath: '/models/draco/',
    coordinateSystem: {
      unit: 'metres',
      upAxis: 'Y',
      forwardAxis: 'Z',
      origin: 'feet on y = 0',
      boundingBox: { min: [-0.3332, 0, -0.146], max: [0.3332, 1.7194, 0.146] },
    },
    attribution:
      'BodyParts3D © The Database Center for Life Science (DBCLS), CC BY 4.0; adapted by open-anatomy-3d (CC BY 4.0). Organs: male reproductive tract and prostate from BodyParts3D / open-anatomy-3d; HRA organs as credited.',
  },
  female: {
    id: 'female-body',
    sex: 'female',
    name: 'Full-body anatomy (female)',
    path: '/models/body/anatomy-female.glb',
    format: 'glTF 2.0 binary (.glb)',
    bytes: 8134732,
    meshes: Object.keys(femaleBoundsFile.meshes).length,
    triangles: femaleBoundsFile.totalTriangles,
    compression: ['EXT_meshopt_compression', 'KHR_mesh_quantization'],
    dracoDecoderPath: '/models/draco/',
    coordinateSystem: {
      unit: 'metres',
      upAxis: 'Y',
      forwardAxis: 'Z',
      origin: 'feet on y = 0',
      boundingBox: { min: [-0.2397, 0, -0.1476], max: [0.2394, 1.62, 0.1476] },
    },
    attribution:
      'MakeHuman female base mesh (CC0), Human Reference Atlas united-female v1.10 organs incl. mammary glands, uterus, ovaries, fallopian tubes and vagina (CC BY 4.0), and fitted BodyParts3D structures (CC BY 4.0); adapted by open-anatomy-3d (CC BY 4.0).',
  },
} as const

export type BodyManifest = (typeof BODY_MANIFESTS)[BodySex]

/** Backwards-compatible alias for the default (male) body manifest. */
export const BODY_MODEL_MANIFEST = BODY_MANIFESTS.male

export function getBodyManifest(sex: BodySex): BodyManifest {
  return BODY_MANIFESTS[sex]
}

function meshEntryFromBounds(name: string, sex: BodySex): ManifestMeshEntry | null {
  const bounds = sex === 'male' ? maleBoundsFile : femaleBoundsFile
  const entry = bounds.meshes[boundsKeyFor(name)]
  if (!entry) return null
  return {
    name,
    label: catalogByKey[name]?.label ?? name,
    center: entry.center,
    radius: entry.radius,
    min: entry.min,
    max: entry.max,
    triangles: entry.triangles,
  }
}

export const ORGAN_MANIFEST: Record<OrganId, OrganManifestEntry> = ORGANS.reduce(
  (map, organ) => {
    const seen = new Set<string>()
    const meshes: ManifestMeshEntry[] = []
    for (const name of organ.meshNames) {
      if (seen.has(name)) continue
      seen.add(name)
      const fromMale = meshEntryFromBounds(name, 'male')
      const fromFemale = meshEntryFromBounds(name, 'female')
      if (fromMale) meshes.push(fromMale)
      if (fromFemale) meshes.push(fromFemale)
    }
    map[organ.id] = {
      organId: organ.id,
      name: organ.name,
      sex: organ.sex,
      bodyGlbs: [BODY_MANIFESTS.male.path, BODY_MANIFESTS.female.path],
      meshes,
      detailGlbs: organ.detailModelPaths,
      detailGlbsBySex: {
        male: getOrganDetailPaths(organ.id, 'male'),
        female: getOrganDetailPaths(organ.id, 'female'),
      },
      materialKey: `organ:${organ.id}`,
      accentColor: organ.accentColor,
      normalization: {
        unit: 'metres',
        upAxis: 'Y',
        forwardAxis: 'Z',
        origin: 'feet on y = 0',
        focusNormalization: 'centred at origin, bounding sphere radius = 1',
      },
    }
    return map
  },
  {} as Record<OrganId, OrganManifestEntry>,
)

export function getOrganManifest(organId: OrganId): OrganManifestEntry {
  return ORGAN_MANIFEST[organId]
}

export function describeOrganAsset(organId: OrganId, sex: BodySex = 'male'): string {
  const detailPaths = getOrganDetailPaths(organId, sex)
  if (detailPaths.length > 0) return detailPaths.map((path) => path.split('/').pop()).join(', ')
  return BODY_MANIFESTS[sex].path.split('/').pop() ?? 'anatomy-male.glb'
}

/** Optional high-detail GLB replacement format notes for maintainers. */
export const DETAIL_ASSET_SPEC = {
  location: '/public/models/organs/{organId}.glb (or listed detailModelPaths / detailModelPathsBySex)',
  requirements: [
    'glTF 2.0 binary, uncompressed, meshopt- or Draco-compressed (DRACOLoader points at /models/draco/).',
    'Any unit, origin or axis orientation is accepted: the loader centres the bounding sphere and scales it to radius 1 at runtime.',
    'Materials are replaced with ATLAS tissue materials; vertex colours are generated procedurally, so UVs and textures are not required.',
    'A missing or broken detail asset falls back to the matching named meshes inside the active body GLB and logs a warning.',
  ],
  missingStomachAlternative: 'stomach.glb is present from NIH 3D; replace it if a higher-resolution licensed asset is available.',
} as const

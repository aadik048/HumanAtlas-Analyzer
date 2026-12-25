import maleBounds from '../data/body-mesh-bounds-male.json'
import femaleBounds from '../data/body-mesh-bounds-female.json'
import { isOrganForSex, ORGAN_BY_ID } from '../data/organs'
import type { BodySex, OrganDefinition, OrganId } from '../types/anatomy'

interface BoundsFile {
  totalTriangles: number
  sourceBytes?: number
  meshes: Record<string, unknown>
}

const BOUNDS: Record<BodySex, BoundsFile> = {
  male: maleBounds as unknown as BoundsFile,
  female: femaleBounds as unknown as BoundsFile,
}

/** Bounds files use the raw GLB name for the skin mesh (skin_1). */
export function boundsKeyFor(catalogKey: string): string {
  return catalogKey === 'skin' ? 'skin_1' : catalogKey
}

export function hasBodyMesh(organId: OrganId, sex: BodySex): boolean {
  const organ = ORGAN_BY_ID[organId]
  if (!organ) return false
  const meshes = BOUNDS[sex].meshes
  return organ.meshNames.some((key) => boundsKeyFor(key) in meshes)
}

/** Detail GLBs resolved for one body sex (sex-specific assets override the shared list). */
export function getOrganDetailPaths(organId: OrganId, sex: BodySex): string[] {
  const organ = ORGAN_BY_ID[organId]
  if (!organ) return []
  return organ.detailModelPathsBySex?.[sex] ?? organ.detailModelPaths ?? []
}

/** True when the structure can be shown on the focus stage for this body. */
export function organHasModel(organId: OrganId, sex: BodySex): boolean {
  const organ = ORGAN_BY_ID[organId]
  if (!organ || !isOrganForSex(organ, sex)) return false
  return hasBodyMesh(organId, sex) || getOrganDetailPaths(organId, sex).length > 0
}

export function bodyBounds(sex: BodySex): BoundsFile {
  return BOUNDS[sex]
}

export function countBodyMeshes(sex: BodySex): number {
  return Object.keys(BOUNDS[sex].meshes).length
}

export function bodyTriangles(sex: BodySex): number {
  return BOUNDS[sex].totalTriangles
}

/** Counts for the overview stats: entries available for a body and those with 3D models. */
export function libraryStatsForSex(sex: BodySex): { structures: number; modelled: number } {
  const entries = Object.values(ORGAN_BY_ID).filter((organ: OrganDefinition) => isOrganForSex(organ, sex))
  return {
    structures: entries.length,
    modelled: entries.filter((organ) => organHasModel(organ.id, sex)).length,
  }
}

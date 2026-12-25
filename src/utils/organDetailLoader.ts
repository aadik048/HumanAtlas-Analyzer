import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { ORGAN_BY_ID } from '../data/organs'
import type { BodySex, OrganId, PreparedOrganDetail } from '../types/anatomy'
import { normalizeOrganScene } from './geometry'
import { logEvent, logWarn } from './logger'
import { getOrganDetailPaths } from './organAvailability'

const detailCache = new Map<string, Promise<PreparedOrganDetail | null>>()
const detailLoaded = new Map<string, PreparedOrganDetail>()

function cacheKey(organId: OrganId, sex: BodySex): string {
  return `${sex}:${organId}`
}

function createDetailLoader(): { loader: GLTFLoader; draco: DRACOLoader } {
  const draco = new DRACOLoader()
  draco.setDecoderPath('/models/draco/')
  const loader = new GLTFLoader()
  loader.setDRACOLoader(draco)
  loader.setMeshoptDecoder(MeshoptDecoder)
  return { loader, draco }
}

/**
 * Lazily loads the high-detail focus asset(s) for a structure on one body.
 * Multiple detail files (left + right kidneys or tonsils) are combined before
 * normalisation so their anatomical relationship and relative scale are kept.
 */
export function loadOrganDetail(organId: OrganId, sex: BodySex): Promise<PreparedOrganDetail | null> {
  const key = cacheKey(organId, sex)
  const cached = detailCache.get(key)
  if (cached) return cached
  const paths = getOrganDetailPaths(organId, sex)
  if (paths.length === 0) {
    const resolved = Promise.resolve(null)
    detailCache.set(key, resolved)
    return resolved
  }

  const promise = (async (): Promise<PreparedOrganDetail | null> => {
    const { loader, draco } = createDetailLoader()
    try {
      const container = new THREE.Group()
      container.name = `detail-source:${sex}:${organId}`
      for (const path of paths) {
        const gltf = await loader.loadAsync(path)
        container.add(gltf.scene)
      }
      container.updateMatrixWorld(true)
      const label = paths.map((path) => path.split('/').pop()).join(' + ')
      const prepared = normalizeOrganScene(container, organId, label)
      if (!prepared) throw new Error('Detail asset contained no meshes')
      detailLoaded.set(key, prepared)
      logEvent('organ.detail.loaded', {
        organId,
        sex,
        source: prepared.source,
        triangles: prepared.triangles,
        meshes: prepared.group.children.length,
      })
      return prepared
    } catch (error) {
      logWarn('Organ detail asset failed to load; using full-body organ meshes instead', {
        organId,
        sex,
        files: paths,
        error: String(error),
      })
      return null
    } finally {
      draco.dispose()
    }
  })()

  detailCache.set(key, promise)
  return promise
}

/** Start loading early (on hover / deep zoom) without blocking the UI. */
export function prefetchOrganDetail(organId: OrganId, sex: BodySex): void {
  const key = cacheKey(organId, sex)
  if (detailLoaded.has(key)) return
  if (!ORGAN_BY_ID[organId] || getOrganDetailPaths(organId, sex).length === 0) return
  void loadOrganDetail(organId, sex)
}

export function getLoadedOrganDetail(organId: OrganId, sex: BodySex): PreparedOrganDetail | null {
  return detailLoaded.get(cacheKey(organId, sex)) ?? null
}

export function isOrganDetailCached(organId: OrganId, sex: BodySex): boolean {
  return detailLoaded.has(cacheKey(organId, sex))
}

export function countLoadedOrganDetails(): number {
  return detailLoaded.size
}

import * as THREE from 'three'
import catalogJson from '../data/anatomy-catalog.json'
import { isOrganId, MESH_TO_ORGAN, ORGAN_BY_ID, ORGAN_IDS, ORGANS } from '../data/organs'
import type { BodySex, OrganId, OrganRuntimeSnapshot } from '../types/anatomy'
import { hasBodyMesh, organHasModel } from './organAvailability'
import { applyTissueVertexColors, type TissueTone } from './geometry'
import { logEvent, logWarn } from './logger'
import {
  createBodyMaterials,
  getOtherOrganMaterial,
  LAYER_MATERIAL_KEYS,
  organMaterialKey,
  vesselMaterialKeyForColor,
  type MaterialRegistry,
} from './materials'

type CatalogSystem = 'skin' | 'skeleton' | 'muscles' | 'organs' | 'vessels' | 'nerves' | 'joints'
interface CatalogEntry {
  key: string
  label: string
  system: CatalogSystem
  color: string
}

const catalog = catalogJson as CatalogEntry[]
const catalogByKey = new Map<string, CatalogEntry>(catalog.map((entry) => [entry.key, entry]))

export type BodyLayerGroup = 'skin' | 'muscles' | 'skeleton' | 'vessels' | 'nerves'

export interface OrganSnapshot {
  organId: OrganId
  center: THREE.Vector3
  radius: number
}

export interface PreparedBody {
  sex: BodySex
  bodyRoot: THREE.Object3D
  materials: MaterialRegistry
  /** Meshes that make up peelable layers (organ meshes excluded). */
  layerMeshes: Record<BodyLayerGroup, THREE.Mesh[]>
  /** Non-selectable organ meshes. */
  otherOrganMeshes: THREE.Mesh[]
  /** Selectable organ meshes, detached from the body hierarchy. */
  selectableMeshes: Array<{ mesh: THREE.Mesh; organId: OrganId }>
  /** Every mesh (detached, shared or layer) that belongs to each structure. */
  organMeshes: Record<OrganId, THREE.Mesh[]>
  snapshots: Partial<Record<OrganId, OrganSnapshot>>
  meshCount: number
  missingMeshes: string[]
  geometryCount: number
}

/** Runtime asset registry shared by scene components (populated once at load). */
export const modelRuntime: {
  body: PreparedBody | null
} = { body: null }

const LAYER_GROUPS: BodyLayerGroup[] = ['skin', 'muscles', 'skeleton', 'vessels', 'nerves']

function resolveLogicalKey(rawName: string): { key: string; entry: CatalogEntry | undefined } {
  const direct = catalogByKey.get(rawName)
  if (direct) return { key: rawName, entry: direct }
  // GLTFLoader de-duplicates identical node/mesh names (for example skin -> skin_1).
  const stripped = rawName.replace(/_\d+$/, '')
  const fallback = catalogByKey.get(stripped)
  if (fallback) return { key: stripped, entry: fallback }
  return { key: rawName, entry: undefined }
}

function inferSystemFromAncestors(object: THREE.Object3D): CatalogSystem | undefined {
  let current: THREE.Object3D | null = object
  while (current) {
    const name = current.name
    if (name === 'skin') return 'skin'
    if (name === 'skeleton') return 'skeleton'
    if (name === 'muscles') return 'muscles'
    if (name === 'organs') return 'organs'
    if (name === 'vessels') return 'vessels'
    if (name === 'nerves') return 'nerves'
    current = current.parent
  }
  return undefined
}

function layerGroupForSystem(system: CatalogSystem | undefined): BodyLayerGroup | 'organs' | 'ignore' {
  switch (system) {
    case 'skin':
      return 'skin'
    case 'muscles':
      return 'muscles'
    case 'skeleton':
      return 'skeleton'
    case 'vessels':
      return 'vessels'
    case 'nerves':
      return 'nerves'
    case 'organs':
      return 'organs'
    default:
      return 'ignore'
  }
}

function toneForSystem(system: CatalogSystem | undefined): TissueTone {
  switch (system) {
    case 'skin':
      return 'skin'
    case 'muscles':
      return 'muscle'
    case 'skeleton':
      return 'bone'
    case 'vessels':
      return 'vessel'
    case 'nerves':
      return 'nerve'
    default:
      return 'organ'
  }
}

/**
 * Preparation detaches selectable organ meshes from the GLB hierarchy, so it
 * must run only once per loaded scene. React can call a component render more
 * than once (for example during development double renders); this cache makes
 * repeated calls for the same scene return the first result instead of
 * preparing an already-stripped scene.
 */
const preparedScenes = new WeakMap<THREE.Object3D, PreparedBody>()

/**
 * Assigns tissue materials, generates vertex-colour mottling, separates
 * selectable organ meshes and records world-space bounding data for every
 * structure that has geometry in this body. Called once per loaded GLB.
 */
export function prepareBodyModel(gltfScene: THREE.Object3D, sex: BodySex): PreparedBody {
  const cached = preparedScenes.get(gltfScene)
  if (cached && cached.sex === sex) return cached
  gltfScene.updateMatrixWorld(true)

  const layerMeshes: Record<BodyLayerGroup, THREE.Mesh[]> = {
    skin: [],
    muscles: [],
    skeleton: [],
    vessels: [],
    nerves: [],
  }
  const otherOrganMeshes: THREE.Mesh[] = []
  const selectableMeshes: Array<{ mesh: THREE.Mesh; organId: OrganId }> = []
  const keyToMeshes: Record<string, THREE.Mesh[]> = {}
  const pushKeyMesh = (key: string, mesh: THREE.Mesh) => {
    if (!keyToMeshes[key]) keyToMeshes[key] = []
    keyToMeshes[key].push(mesh)
  }

  const materials = new Map<string, THREE.MeshPhysicalMaterial>()
  const registerMaterial = (key: string, material: THREE.MeshPhysicalMaterial) => {
    materials.set(key, material)
    return material
  }

  const firstPass: Array<{
    mesh: THREE.Mesh
    key: string
    entry: CatalogEntry | undefined
    system: CatalogSystem | undefined
  }> = []

  gltfScene.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (!mesh.isMesh) return
    const { key, entry } = resolveLogicalKey(mesh.name)
    const system = entry?.system ?? inferSystemFromAncestors(mesh)
    firstPass.push({ mesh, key, entry, system })
  })

  // Create the canonical layer materials once; organ materials are added lazily.
  const bodyMaterials = createBodyMaterials(true)
  bodyMaterials.forEach((material, key) => registerMaterial(key, material))

  const worldMatrix = new THREE.Matrix4()
  const position = new THREE.Vector3()
  const quaternion = new THREE.Quaternion()
  const scale = new THREE.Vector3()

  for (const { mesh, key, entry, system } of firstPass) {
    const group = layerGroupForSystem(system)
    const ownerId = MESH_TO_ORGAN[key]
    const tone = toneForSystem(system)

    if (group === 'organs' && ownerId && isOrganId(ownerId)) {
      // Preserve exact world transform while moving the mesh out of the nested GLB hierarchy.
      worldMatrix.copy(mesh.matrixWorld)
      worldMatrix.decompose(position, quaternion, scale)
      mesh.position.copy(position)
      mesh.quaternion.copy(quaternion)
      mesh.scale.copy(scale)
      mesh.updateMatrix()
      mesh.updateMatrixWorld(true)
      mesh.parent?.remove(mesh)
      mesh.userData.organId = ownerId
      mesh.userData.catalogKey = key
      mesh.frustumCulled = false
      applyTissueVertexColors(mesh.geometry, 'organ', key.length)
      mesh.material = materials.get(organMaterialKey(ownerId))!
      mesh.renderOrder = 3
      mesh.castShadow = false
      mesh.receiveShadow = false
      selectableMeshes.push({ mesh, organId: ownerId })
      pushKeyMesh(key, mesh)
      continue
    }

    if (group === 'organs') {
      applyTissueVertexColors(mesh.geometry, 'organ', key.length)
      const color = entry?.color ?? '#c07a64'
      mesh.material = getOtherOrganMaterial(materials, color)
      mesh.renderOrder = 3
      mesh.castShadow = false
      mesh.receiveShadow = false
      mesh.userData.catalogKey = key
      otherOrganMeshes.push(mesh)
      if (!mesh.parent) gltfScene.add(mesh)
      pushKeyMesh(key, mesh)
      logWarn('Organ mesh has no selectable owner; shown as a shared structure', { mesh: mesh.name, key })
      continue
    }

    if (group === 'ignore') {
      // Unknown structures are hidden rather than rendered with a wrong material.
      if (!mesh.parent) gltfScene.add(mesh)
      mesh.visible = false
      logWarn('Unclassified mesh hidden', { mesh: mesh.name })
      continue
    }

    if (mesh.parent === null) {
      // Defensive: a mesh without a parent is reattached to the body root.
      gltfScene.add(mesh)
    }

    applyTissueVertexColors(mesh.geometry, tone, key.length)
    if (group === 'skin') {
      mesh.material = registerMaterial(LAYER_MATERIAL_KEYS.skin, bodyMaterials.get(LAYER_MATERIAL_KEYS.skin)!)
      mesh.renderOrder = 6
    } else if (group === 'muscles') {
      mesh.material = registerMaterial(LAYER_MATERIAL_KEYS.muscles, bodyMaterials.get(LAYER_MATERIAL_KEYS.muscles)!)
      mesh.renderOrder = 1
    } else if (group === 'skeleton') {
      mesh.material = registerMaterial(LAYER_MATERIAL_KEYS.skeleton, bodyMaterials.get(LAYER_MATERIAL_KEYS.skeleton)!)
      mesh.renderOrder = 2
    } else if (group === 'vessels') {
      const materialKey = vesselMaterialKeyForColor(entry?.color ?? '#c0392b')
      mesh.material = registerMaterial(materialKey, bodyMaterials.get(materialKey)!)
      mesh.renderOrder = 4
    } else {
      mesh.material = registerMaterial(LAYER_MATERIAL_KEYS.nerves, bodyMaterials.get(LAYER_MATERIAL_KEYS.nerves)!)
      mesh.renderOrder = 5
    }
    mesh.castShadow = false
    mesh.receiveShadow = false
    mesh.userData.catalogKey = key
    layerMeshes[group].push(mesh)
    pushKeyMesh(key, mesh)
  }

  // Resolve the mesh list for every structure from its catalog keys. Composite
  // entries (brain, lungs, eyes, genitals, layer-level tissues) share meshes
  // with the specific organs that own them on the focus stage.
  const organMeshes: Record<OrganId, THREE.Mesh[]> = ORGAN_IDS.reduce(
    (map, organId) => {
      map[organId] = []
      return map
    },
    {} as Record<OrganId, THREE.Mesh[]>,
  )
  for (const organ of ORGANS) {
    const list: THREE.Mesh[] = []
    for (const key of organ.meshNames) {
      const meshes = keyToMeshes[key]
      if (!meshes) continue
      for (const mesh of meshes) {
        if (!list.includes(mesh)) list.push(mesh)
      }
    }
    organMeshes[organ.id] = list
  }

  const snapshots: Partial<Record<OrganId, OrganSnapshot>> = {}
  const missingMeshes: string[] = []
  const geometrySet = new Set<THREE.BufferGeometry>()

  gltfScene.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (mesh.isMesh && mesh.geometry) geometrySet.add(mesh.geometry)
  })
  for (const item of selectableMeshes) geometrySet.add(item.mesh.geometry)

  for (const organId of ORGAN_IDS) {
    const meshes = organMeshes[organId]
    if (meshes.length === 0) {
      if (hasBodyMesh(organId, sex) && organHasModel(organId, sex)) {
        missingMeshes.push(organId)
        logWarn('Expected structure mesh is missing from the body GLB', {
          organId,
          sex,
          expected: ORGAN_BY_ID[organId]?.meshNames ?? [],
        })
      }
      continue
    }
    const box = new THREE.Box3()
    for (const mesh of meshes) {
      mesh.updateMatrixWorld(true)
      box.union(new THREE.Box3().setFromObject(mesh))
    }
    if (box.isEmpty()) continue
    const sphere = box.getBoundingSphere(new THREE.Sphere())
    snapshots[organId] = {
      organId,
      center: sphere.center.clone(),
      radius: Math.max(sphere.radius, 0.01),
    }
  }

  let meshCount = 0
  gltfScene.traverse((object) => {
    if ((object as THREE.Mesh).isMesh) meshCount += 1
  })
  meshCount += selectableMeshes.length

  let layerMeshCount = 0
  for (const group of LAYER_GROUPS) layerMeshCount += layerMeshes[group].length

  const prepared: PreparedBody = {
    sex,
    bodyRoot: gltfScene,
    materials,
    layerMeshes,
    otherOrganMeshes,
    selectableMeshes,
    organMeshes,
    snapshots,
    meshCount,
    missingMeshes,
    geometryCount: geometrySet.size,
  }

  logEvent('body.prepared', {
    sex,
    meshCount,
    layerMeshes: layerMeshCount,
    otherOrgans: otherOrganMeshes.length,
    selectableMeshes: selectableMeshes.length,
    missingMeshes,
    snapshots: Object.fromEntries(
      Object.entries(snapshots).map(([id, snap]) => [
        id,
        {
          center: snap!.center.toArray().map((value) => +value.toFixed(3)),
          radius: +snap!.radius.toFixed(3),
        },
      ]),
    ),
  })

  preparedScenes.set(gltfScene, prepared)
  return prepared
}

/** Look up a runtime snapshot for an organ. */
export function getOrganSnapshot(organId: OrganId): OrganSnapshot | undefined {
  return modelRuntime.body?.snapshots[organId]
}

/** Aggregate triangle count for a set of meshes (used for logging/diagnostics). */
export function countTriangles(objects: THREE.Object3D[]): number {
  let triangles = 0
  for (const object of objects) {
    object.traverse((child) => {
      const mesh = child as THREE.Mesh
      if (!mesh.isMesh || !mesh.geometry) return
      const index = mesh.geometry.getIndex()
      const positionAttr = mesh.geometry.getAttribute('position')
      triangles += Math.round((index ? index.count : positionAttr?.count ?? 0) / 3)
    })
  }
  return triangles
}

/** Helper for diagnostics and debug panel. */
export function describeRuntime(): {
  loaded: boolean
  sex: BodySex | null
  meshCount: number
  geometryCount: number
  triangles: number
  organSnapshots: OrganRuntimeSnapshot[]
  missing: string[]
} {
  const body = modelRuntime.body
  if (!body) {
    return { loaded: false, sex: null, meshCount: 0, geometryCount: 0, triangles: 0, organSnapshots: [], missing: [] }
  }
  const all: THREE.Object3D[] = [body.bodyRoot, ...body.selectableMeshes.map((item) => item.mesh)]
  return {
    loaded: true,
    sex: body.sex,
    meshCount: body.meshCount,
    geometryCount: body.geometryCount,
    triangles: countTriangles(all),
    organSnapshots: Object.values(body.snapshots).map((snapshot) => ({
      organId: snapshot!.organId,
      center: snapshot!.center.toArray() as [number, number, number],
      radius: snapshot!.radius,
    })),
    missing: body.missingMeshes,
  }
}

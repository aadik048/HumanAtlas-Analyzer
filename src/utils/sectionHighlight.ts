import * as THREE from 'three'
import type { OrganSubregion } from '../types/anatomy'

/**
 * Shared helpers for lighting up one named organ section inside a 3D model.
 *
 * Three strategies are used, in order:
 *  1. "meshes": meshes whose node name matches the section's name patterns glow,
 *     every other mesh of the organ turns into see-through tissue. This shows
 *     exact parts and also reveals deep structures such as the thalamus.
 *  2. "region": when no mesh carries the part's name, the surface around the
 *     section's anchor glows while the rest of the organ turns see-through.
 *  3. "whole": when the anchor is only a placeholder, the whole organ glows.
 */

export interface SectionPatterns {
  include: RegExp[]
  exclude: RegExp[]
}

const patternCache = new WeakMap<OrganSubregion, SectionPatterns>()

function compilePatterns(patterns: string[] | undefined): RegExp[] {
  const compiled: RegExp[] = []
  for (const pattern of patterns ?? []) {
    try {
      compiled.push(new RegExp(pattern, 'i'))
    } catch {
      /* Ignore one invalid pattern in section data instead of breaking the highlight. */
    }
  }
  return compiled
}

/** Compiled name patterns for one section, cached per section object. */
export function sectionPatterns(section: OrganSubregion | null | undefined): SectionPatterns {
  if (!section) return { include: [], exclude: [] }
  let cached = patternCache.get(section)
  if (!cached) {
    cached = { include: compilePatterns(section.match), exclude: compilePatterns(section.exclude) }
    patternCache.set(section, cached)
  }
  return cached
}

function meshPartLabel(mesh: THREE.Mesh): string {
  const partName = typeof mesh.userData.partName === 'string' ? mesh.userData.partName : ''
  return partName && partName !== mesh.name ? `${mesh.name} ${partName}` : mesh.name
}

/** True when the mesh carries the anatomical name of the section's part. */
export function meshMatchesSection(mesh: THREE.Mesh, section: OrganSubregion | null | undefined): boolean {
  const { include, exclude } = sectionPatterns(section)
  if (include.length === 0) return false
  const label = meshPartLabel(mesh)
  if (exclude.some((pattern) => pattern.test(label))) return false
  return include.some((pattern) => pattern.test(label))
}

/** Collect the meshes under a root object that belong to the section by name. */
export function pickSectionMeshes(root: THREE.Object3D, section: OrganSubregion | null | undefined): THREE.Mesh[] {
  const matches: THREE.Mesh[] = []
  if (!section) return matches
  if (sectionPatterns(section).include.length === 0) return matches
  root.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (mesh.isMesh && meshMatchesSection(mesh, section)) matches.push(mesh)
  })
  return matches
}

function anchorIsLocated(anchor: [number, number, number]): boolean {
  const [x, y, z] = anchor
  return x * x + y * y + z * z > 0.0064
}

/** Every real anatomical anchor of a section (ignores placeholder zero anchors). */
export function sectionLocationAnchors(section: OrganSubregion): [number, number, number][] {
  const anchors = section.anchors && section.anchors.length > 0 ? section.anchors : [section.anchor]
  return anchors.filter(anchorIsLocated)
}

/** A near-zero anchor is a placeholder, not a real anatomical location. */
export function sectionHasLocation(section: OrganSubregion): boolean {
  return sectionLocationAnchors(section).length > 0
}

/** Fallback glow radius in organ-normalised units (bounding-sphere radius = 1). */
export function sectionRegionRadius(section: OrganSubregion): number {
  if (typeof section.region === 'number' && section.region > 0) return section.region
  // Major regions get a broader glow; deep, small structures get a tighter one.
  return section.tier === 0 ? 0.24 : section.tier === 1 ? 0.2 : 0.17
}

/** Pulsing emissive strength shared by every section highlight. */
export function sectionGlowIntensity(time: number): number {
  return 0.72 + 0.2 * Math.sin(time * 3.3)
}

const ghostCentre = new THREE.Vector3()

/**
 * Orders the ghost meshes of an organ from the nearest to the camera to the
 * farthest. Together with depth writes on the ghost material, nearer ghost
 * surfaces are drawn first and hide the layers behind them, so every pixel
 * blends only one or two ghost layers instead of the whole stack of parts.
 */
export function sortGhostFrontToBack(root: THREE.Object3D, camera: THREE.Camera, ghost: THREE.Material): void {
  root.updateWorldMatrix(true, true)
  root.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (!mesh.isMesh || mesh.material !== ghost) return
    const geometry = mesh.geometry
    if (!geometry.boundingSphere) geometry.computeBoundingSphere()
    const sphere = geometry.boundingSphere
    if (sphere) ghostCentre.copy(sphere.center).applyMatrix4(mesh.matrixWorld)
    else mesh.getWorldPosition(ghostCentre)
    const distance = ghostCentre.distanceTo(camera.position)
    mesh.renderOrder = 10000 + Math.round(distance * 2000)
  })
}

interface RegionSource {
  mesh: THREE.Mesh
  matrix: THREE.Matrix4
}

const MIN_PATCH_TRIANGLES = 10

function trianglesIn(geometry: THREE.BufferGeometry): number {
  const index = geometry.getIndex()
  const position = geometry.getAttribute('position')
  return Math.floor((index ? index.count : position?.count ?? 0) / 3)
}

/**
 * Copies every triangle whose centroid lies within `radius` of one of the
 * `anchors` into a new BufferGeometry. `matrix` maps each mesh's geometry into
 * the patch space.
 */
function collectPatch(entries: RegionSource[], anchors: THREE.Vector3[], radius: number): THREE.BufferGeometry | null {
  const positions: number[] = []
  const normals: number[] = []
  const radiusSq = radius * radius
  const near = (point: THREE.Vector3): boolean => {
    for (const anchor of anchors) {
      if (point.distanceToSquared(anchor) <= radiusSq) return true
    }
    return false
  }

  const a = new THREE.Vector3()
  const b = new THREE.Vector3()
  const c = new THREE.Vector3()
  const centroid = new THREE.Vector3()
  const normal = new THREE.Vector3()
  const edge = new THREE.Vector3()
  const normalMatrix = new THREE.Matrix3()
  const sphereCentre = new THREE.Vector3()

  for (const { mesh, matrix } of entries) {
    const geometry = mesh.geometry
    const position = geometry.getAttribute('position')
    if (!position) continue
    if (!geometry.boundingSphere) geometry.computeBoundingSphere()
    const sphere = geometry.boundingSphere
    if (!sphere) continue
    const scale = matrix.getMaxScaleOnAxis()
    sphereCentre.copy(sphere.center).applyMatrix4(matrix)
    const reach = radius + sphere.radius * scale
    if (!anchors.some((anchor) => sphereCentre.distanceToSquared(anchor) <= reach * reach)) continue

    const index = geometry.getIndex()
    const normalAttr = geometry.getAttribute('normal')
    const triCount = trianglesIn(geometry)
    normalMatrix.getNormalMatrix(matrix)

    for (let t = 0; t < triCount; t += 1) {
      const i0 = index ? index.getX(t * 3) : t * 3
      const i1 = index ? index.getX(t * 3 + 1) : t * 3 + 1
      const i2 = index ? index.getX(t * 3 + 2) : t * 3 + 2
      a.fromBufferAttribute(position, i0).applyMatrix4(matrix)
      b.fromBufferAttribute(position, i1).applyMatrix4(matrix)
      c.fromBufferAttribute(position, i2).applyMatrix4(matrix)
      centroid.copy(a).add(b).add(c).multiplyScalar(1 / 3)
      if (!near(centroid)) continue

      positions.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z)
      if (normalAttr) {
        for (const vertexIndex of [i0, i1, i2]) {
          normal.fromBufferAttribute(normalAttr, vertexIndex).applyMatrix3(normalMatrix).normalize()
          normals.push(normal.x, normal.y, normal.z)
        }
      } else {
        normal.copy(b).sub(a)
        edge.copy(c).sub(a)
        normal.cross(edge).normalize()
        normals.push(normal.x, normal.y, normal.z, normal.x, normal.y, normal.z, normal.x, normal.y, normal.z)
      }
    }
  }

  if (positions.length === 0) return null
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3))
  geometry.computeBoundingSphere()
  return geometry
}

/**
 * Builds the glow patch around the given anchors. If too few triangles fall
 * inside the radius (coarse body meshes), the radius is widened in small steps
 * so the patch always has a readable size.
 */
export function buildRegionPatch(
  entries: RegionSource[],
  anchors: THREE.Vector3[],
  radius: number,
): THREE.BufferGeometry | null {
  if (anchors.length === 0) return null
  let patch: THREE.BufferGeometry | null = null
  let current = radius
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const geometry = collectPatch(entries, anchors, current)
    if (geometry) {
      patch?.dispose()
      patch = geometry
      if (trianglesIn(geometry) >= MIN_PATCH_TRIANGLES * anchors.length) break
    }
    current *= 1.45
  }
  return patch
}

/**
 * Patch geometry for meshes under `root`, returned in the coordinate space of
 * `root`'s parent (so a sibling mesh with an identity transform draws on it).
 */
export function buildRegionPatchForRoot(
  root: THREE.Object3D,
  anchors: THREE.Vector3[],
  radius: number,
): THREE.BufferGeometry | null {
  root.updateWorldMatrix(true, true)
  const inverseRoot = new THREE.Matrix4().copy(root.matrixWorld).invert()
  const entries: RegionSource[] = []
  root.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (!mesh.isMesh) return
    entries.push({ mesh, matrix: new THREE.Matrix4().multiplyMatrices(inverseRoot, mesh.matrixWorld) })
  })
  return buildRegionPatch(entries, anchors, radius)
}

/** Patch geometry for world-space meshes (full-body organ meshes) around world anchors. */
export function buildRegionPatchWorld(
  meshes: THREE.Mesh[],
  anchors: THREE.Vector3[],
  radius: number,
): THREE.BufferGeometry | null {
  const entries: RegionSource[] = []
  for (const mesh of meshes) {
    mesh.updateWorldMatrix(true, false)
    entries.push({ mesh, matrix: mesh.matrixWorld.clone() })
  }
  return buildRegionPatch(entries, anchors, radius)
}

export interface SectionSpotlightMaterials {
  focus: THREE.MeshPhysicalMaterial
  highlight: THREE.MeshPhysicalMaterial
  ghost: THREE.MeshPhysicalMaterial
  overlay: THREE.MeshPhysicalMaterial
}

export type SectionSpotlightMode = 'none' | 'meshes' | 'region' | 'whole'

export interface SectionSpotlightOutcome {
  mode: SectionSpotlightMode
  /** Region patch in the coordinate space of `root`'s parent, or null. */
  overlay: THREE.BufferGeometry | null
  matched: THREE.Mesh[]
}

/**
 * Applies the section spotlight to every mesh under `root`. All meshes must
 * live in the organ-normalised space the section anchors use (bounding-sphere
 * radius = 1), which is true for both the focus stage and the overview detail
 * models. Returns the region overlay geometry when the section has no named
 * mesh; the caller renders it and disposes it later.
 */
export function applySectionSpotlight(
  root: THREE.Object3D,
  section: OrganSubregion | null,
  materials: SectionSpotlightMaterials,
): SectionSpotlightOutcome {
  root.updateWorldMatrix(true, true)
  const meshes: THREE.Mesh[] = []
  root.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (mesh.isMesh) meshes.push(mesh)
  })
  if (!section) {
    for (const mesh of meshes) mesh.material = materials.focus
    return { mode: 'none', overlay: null, matched: [] }
  }

  // Parts that the model does not contain: no false highlight, no ghosting.
  if (section.outsideModel) {
    for (const mesh of meshes) mesh.material = materials.focus
    return { mode: 'none', overlay: null, matched: [] }
  }

  const matched = meshes.filter((mesh) => meshMatchesSection(mesh, section))
  if (matched.length > 0) {
    const hit = new Set(matched)
    for (const mesh of meshes) mesh.material = hit.has(mesh) ? materials.highlight : materials.ghost
    return { mode: 'meshes', overlay: null, matched }
  }

  if (sectionHasLocation(section)) {
    const anchors = sectionLocationAnchors(section).map(([x, y, z]) => new THREE.Vector3(x, y, z))
    const overlay = buildRegionPatchForRoot(root, anchors, sectionRegionRadius(section))
    if (overlay) {
      for (const mesh of meshes) mesh.material = materials.ghost
      return { mode: 'region', overlay, matched: [] }
    }
  }

  for (const mesh of meshes) mesh.material = materials.highlight
  return { mode: 'whole', overlay: null, matched: [] }
}

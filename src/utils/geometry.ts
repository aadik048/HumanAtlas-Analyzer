import * as THREE from 'three'
import type { OrganId, PreparedOrganDetail } from '../types/anatomy'
import { clamp } from './animations'

/** Fast deterministic integer hash in [0, 1). */
function hash3(ix: number, iy: number, iz: number, seed: number): number {
  let h = Math.imul(ix | 0, 374761393) ^ Math.imul(iy | 0, 668265263) ^ Math.imul(iz | 0, 2147483647) ^ Math.imul(seed | 0, 1274126177)
  h = Math.imul(h ^ (h >>> 13), 1274126177)
  h ^= h >>> 16
  return (h >>> 0) / 4294967295
}

/** Smooth 3D value noise. Cheap enough to run once per vertex at load time. */
export function valueNoise3D(x: number, y: number, z: number, seed = 1): number {
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const iz = Math.floor(z)
  const fx = x - ix
  const fy = y - iy
  const fz = z - iz
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const uz = fz * fz * (3 - 2 * fz)

  const c000 = hash3(ix, iy, iz, seed)
  const c100 = hash3(ix + 1, iy, iz, seed)
  const c010 = hash3(ix, iy + 1, iz, seed)
  const c110 = hash3(ix + 1, iy + 1, iz, seed)
  const c001 = hash3(ix, iy, iz + 1, seed)
  const c101 = hash3(ix + 1, iy, iz + 1, seed)
  const c011 = hash3(ix, iy + 1, iz + 1, seed)
  const c111 = hash3(ix + 1, iy + 1, iz + 1, seed)

  const x00 = c000 + (c100 - c000) * ux
  const x10 = c010 + (c110 - c010) * ux
  const x01 = c001 + (c101 - c001) * ux
  const x11 = c011 + (c111 - c011) * ux
  const y0 = x00 + (x10 - x00) * uy
  const y1 = x01 + (x11 - x01) * uy
  return y0 + (y1 - y0) * uz
}

export function fbm3(x: number, y: number, z: number, seed: number, octaves = 2): number {
  let value = 0
  let amplitude = 0.5
  let frequency = 1
  let total = 0
  for (let i = 0; i < octaves; i += 1) {
    value += amplitude * valueNoise3D(x * frequency, y * frequency, z * frequency, seed + i * 17)
    total += amplitude
    amplitude *= 0.5
    frequency *= 2.03
  }
  return value / total
}

export type TissueTone = 'skin' | 'muscle' | 'bone' | 'organ' | 'vessel' | 'nerve'

const TONE_CONFIG: Record<TissueTone, { frequency: number; contrast: number; warmth: number; seed: number }> = {
  skin: { frequency: 9, contrast: 0.19, warmth: 0.065, seed: 11 },
  muscle: { frequency: 16, contrast: 0.24, warmth: 0.055, seed: 23 },
  bone: { frequency: 13, contrast: 0.17, warmth: 0.04, seed: 37 },
  organ: { frequency: 15, contrast: 0.31, warmth: 0.045, seed: 53 },
  vessel: { frequency: 20, contrast: 0.12, warmth: 0.012, seed: 71 },
  nerve: { frequency: 20, contrast: 0.1, warmth: 0.012, seed: 89 },
}

/**
 * Adds a per-vertex colour layer so tissue surfaces get organic mottling.
 * Materials use vertexColors = true and multiply this variation with their tint.
 */
export function applyTissueVertexColors(geometry: THREE.BufferGeometry, tone: TissueTone, idSeed = 0): void {
  if (geometry.getAttribute('color')) return
  const position = geometry.getAttribute('position')
  if (!position) return
  const config = TONE_CONFIG[tone]
  // Scale sampling to roughly geometry size so small organs get comparable detail.
  geometry.computeBoundingSphere()
  const radius = Math.max(geometry.boundingSphere?.radius ?? 0.1, 0.01)
  const baseFrequency = config.frequency / radius
  const colors = new Float32Array(position.count * 3)
  const seed = config.seed + idSeed * 131
  for (let i = 0; i < position.count; i += 1) {
    const x = position.getX(i) * baseFrequency
    const y = position.getY(i) * baseFrequency
    const z = position.getZ(i) * baseFrequency
    const low = fbm3(x * 0.45, y * 0.45, z * 0.45, seed, 2)
    const high = valueNoise3D(x * 1.9, y * 1.9, z * 1.9, seed + 7)
    // Fine grain adds small-scale mottling (capillaries and tissue texture) on close inspection.
    const grain = valueNoise3D(x * 6.1, y * 6.1, z * 6.1, seed + 19)
    const variation =
      (low - 0.5) * 2 * config.contrast + (high - 0.5) * config.contrast * 0.55 + (grain - 0.5) * config.contrast * 0.32
    const value = clamp(1 + variation, 0.68, 1.16)
    const warm = (low - 0.5) * config.warmth
    colors[i * 3] = clamp(value + warm, 0.65, 1.18)
    colors[i * 3 + 1] = clamp(value, 0.65, 1.15)
    colors[i * 3 + 2] = clamp(value - warm, 0.65, 1.15)
  }
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
}

/** Builds a soft circular gantry / stage floor texture without external assets. */
export function createStageTexture(): THREE.CanvasTexture {
  const size = 1024
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const cx = size / 2
    ctx.clearRect(0, 0, size, size)

    const glow = ctx.createRadialGradient(cx, cx, size * 0.08, cx, cx, size * 0.48)
    glow.addColorStop(0, 'rgba(72, 108, 160, 0.2)')
    glow.addColorStop(0.55, 'rgba(42, 68, 108, 0.08)')
    glow.addColorStop(1, 'rgba(8, 11, 18, 0)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, size, size)

    const rings = [
      { r: 0.455, width: 2.2, alpha: 0.55 },
      { r: 0.43, width: 1, alpha: 0.25 },
      { r: 0.35, width: 1.2, alpha: 0.28 },
      { r: 0.27, width: 1, alpha: 0.16 },
    ]
    for (const ring of rings) {
      ctx.beginPath()
      ctx.arc(cx, cx, ring.r * size, 0, Math.PI * 2)
      ctx.strokeStyle = `rgba(138, 173, 222, ${ring.alpha})`
      ctx.lineWidth = ring.width
      ctx.stroke()
    }

    // Tick marks around the outer ring, like a scanner gantry.
    const ticks = 120
    for (let i = 0; i < ticks; i += 1) {
      const angle = (i / ticks) * Math.PI * 2
      const major = i % 10 === 0
      const inner = (major ? 0.408 : 0.44) * size
      const outer = 0.455 * size
      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(angle) * inner, cx + Math.sin(angle) * inner)
      ctx.lineTo(cx + Math.cos(angle) * outer, cx + Math.sin(angle) * outer)
      ctx.strokeStyle = `rgba(150, 185, 232, ${major ? 0.55 : 0.26})`
      ctx.lineWidth = major ? 2.2 : 1
      ctx.stroke()
    }

    // Subtle dashed inner ring.
    ctx.setLineDash([10, 16])
    ctx.beginPath()
    ctx.arc(cx, cx, 0.305 * size, 0, Math.PI * 2)
    ctx.strokeStyle = 'rgba(120, 154, 200, 0.28)'
    ctx.lineWidth = 1.5
    ctx.stroke()
    ctx.setLineDash([])
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4
  texture.needsUpdate = true
  return texture
}

export function createFocusHaloTexture(): THREE.CanvasTexture {
  const size = 512
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const c = size / 2
    const halo = ctx.createRadialGradient(c, c, 0, c, c, c)
    halo.addColorStop(0, 'rgba(255,255,255,0.85)')
    halo.addColorStop(0.32, 'rgba(255,255,255,0.32)')
    halo.addColorStop(0.65, 'rgba(255,255,255,0.07)')
    halo.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = halo
    ctx.fillRect(0, 0, size, size)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  return texture
}

/**
 * Normalises a loaded organ scene into a sphere of radius 1 centred at the origin.
 * Every mesh keeps its geometry (zero duplication) and receives a world matrix.
 */
export function normalizeOrganScene(
  source: THREE.Object3D,
  organId: OrganId,
  geometryLabel: string,
): PreparedOrganDetail | null {
  source.updateMatrixWorld(true)
  const meshes: THREE.Mesh[] = []
  source.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (mesh.isMesh && mesh.geometry) meshes.push(mesh)
  })
  return normalizeMeshList(meshes, organId, geometryLabel)
}

/**
 * Shared normaliser for detail scenes and body-mesh fallbacks. Computes the union
 * bounding sphere of the source meshes, then builds lightweight mesh clones that
 * share geometry but have normalised world matrices (bounding sphere radius = 1).
 */
export function normalizeMeshList(
  meshes: THREE.Mesh[],
  organId: OrganId,
  geometryLabel: string,
): PreparedOrganDetail | null {
  if (meshes.length === 0) return null
  const box = new THREE.Box3()
  for (const mesh of meshes) {
    mesh.updateMatrixWorld(true)
    box.union(new THREE.Box3().setFromObject(mesh))
  }
  if (box.isEmpty()) return null
  const sphere = box.getBoundingSphere(new THREE.Sphere())
  const center = sphere.center.clone()
  const radius = Math.max(sphere.radius, 0.001)

  const translation = new THREE.Matrix4().makeTranslation(-center.x, -center.y, -center.z)
  const scale = new THREE.Matrix4().makeScale(1 / radius, 1 / radius, 1 / radius)
  const normalizer = new THREE.Matrix4().multiplyMatrices(scale, translation)

  const group = new THREE.Group()
  group.name = `focus:${organId}`
  let triangles = 0

  for (const mesh of meshes) {
    const relative = new THREE.Matrix4().multiplyMatrices(normalizer, mesh.matrixWorld)
    const clone = new THREE.Mesh(mesh.geometry, new THREE.MeshBasicMaterial())
    clone.name = mesh.name || `part-${organId}`
    clone.applyMatrix4(relative)
    clone.userData.partName = mesh.name
    const index = mesh.geometry.getIndex()
    const position = mesh.geometry.getAttribute('position')
    triangles += Math.round((index ? index.count : position?.count ?? 0) / 3)
    group.add(clone)
  }

  return {
    organId,
    group,
    radius,
    center: center.toArray() as [number, number, number],
    triangles,
    source: geometryLabel,
  }
}

/** Re-colours detail geometries and applies the shared organ material. */
export function assignMaterialToGroup(group: THREE.Object3D, material: THREE.Material, tone: TissueTone = 'organ'): void {
  let seed = 1
  group.traverse((object) => {
    const mesh = object as THREE.Mesh
    if (!mesh.isMesh) return
    applyTissueVertexColors(mesh.geometry, tone, seed)
    seed += 1
    mesh.material = material
    mesh.castShadow = false
    mesh.receiveShadow = false
    mesh.frustumCulled = false
  })
}

import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { BODY_MANIFESTS, type BodyManifest } from '../data/modelManifest'
import type { BodySex } from '../types/anatomy'
import { logEvent, logWarn } from './logger'

export interface AssetLoadProgress {
  sex: BodySex
  assetName: string
  assetPath: string
  loaded: number
  total: number
  percent: number
  phase: 'downloading' | 'preparing' | 'ready'
}

type ProgressListener = (progress: AssetLoadProgress) => void

const BODY_ASSET_NAME = 'Full-body anatomy model'

/** Raw GLB bytes are kept per body so switching back avoids another download. */
const bytesCache = new Map<BodySex, ArrayBuffer>()
const bytesInflight = new Map<BodySex, Promise<ArrayBuffer>>()

function manifestFor(sex: BodySex): BodyManifest {
  return BODY_MANIFESTS[sex]
}

function initialProgress(sex: BodySex): AssetLoadProgress {
  const manifest = manifestFor(sex)
  return {
    sex,
    assetName: `${BODY_ASSET_NAME} (${sex})`,
    assetPath: manifest.path,
    loaded: 0,
    total: manifest.bytes,
    percent: 0,
    phase: 'downloading',
  }
}

const latestProgress: Record<BodySex, AssetLoadProgress> = {
  male: initialProgress('male'),
  female: initialProgress('female'),
}
const listeners = new Set<ProgressListener>()

function broadcast(sex: BodySex, next: Partial<AssetLoadProgress>): void {
  latestProgress[sex] = { ...latestProgress[sex], ...next }
  const snapshot = latestProgress[sex]
  for (const listener of listeners) listener(snapshot)
}

export function subscribeToAssetProgress(listener: ProgressListener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function getAssetProgress(sex: BodySex): AssetLoadProgress {
  return latestProgress[sex]
}

function createFetchLoader(): { loader: GLTFLoader; draco: DRACOLoader } {
  const draco = new DRACOLoader()
  draco.setDecoderPath(BODY_MANIFESTS.male.dracoDecoderPath)
  const loader = new GLTFLoader()
  loader.setMeshoptDecoder(MeshoptDecoder)
  loader.setDRACOLoader(draco)
  return { loader, draco }
}

async function fetchGlbWithProgress(sex: BodySex, path: string): Promise<ArrayBuffer> {
  const manifest = manifestFor(sex)
  const response = await fetch(path)
  if (!response.ok) {
    throw new Error(`Model request failed with HTTP ${response.status} for ${path}`)
  }
  const headerTotal = Number(response.headers.get('content-length'))
  const total = Number.isFinite(headerTotal) && headerTotal > 0 ? headerTotal : manifest.bytes

  if (!response.body) {
    const buffer = await response.arrayBuffer()
    broadcast(sex, { loaded: buffer.byteLength, total: buffer.byteLength, percent: 96 })
    return buffer
  }

  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let loaded = 0
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    if (value) {
      chunks.push(value)
      loaded += value.byteLength
      const percent = Math.min(97, Math.round((loaded / total) * 100))
      broadcast(sex, { loaded, total, percent })
    }
  }
  const merged = new Uint8Array(loaded)
  let offset = 0
  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.byteLength
  }
  return merged.buffer
}

async function fetchBytesOnce(sex: BodySex): Promise<ArrayBuffer> {
  const cachedBytes = bytesCache.get(sex)
  if (cachedBytes) return cachedBytes
  const existing = bytesInflight.get(sex)
  if (existing) return existing

  const manifest = manifestFor(sex)
  broadcast(sex, {
    assetName: `${BODY_ASSET_NAME} (${sex})`,
    assetPath: manifest.path,
    loaded: 0,
    total: manifest.bytes,
    percent: 0,
    phase: 'downloading',
  })

  const promise = fetchGlbWithProgress(sex, manifest.path)
    .then((buffer) => {
      bytesCache.set(sex, buffer)
      bytesInflight.delete(sex)
      return buffer
    })
    .catch((error) => {
      bytesInflight.delete(sex)
      throw error
    })
  bytesInflight.set(sex, promise)
  return promise
}

async function parseBody(sex: BodySex): Promise<GLTF> {
  const manifest = manifestFor(sex)
  const started = performance.now()
  logEvent('asset.load.start', { sex, asset: manifest.path, expectedBytes: manifest.bytes })

  const arrayBuffer = await fetchBytesOnce(sex)
  broadcast(sex, { phase: 'preparing', percent: 98, assetName: 'Preparing anatomical structures' })

  const { loader, draco } = createFetchLoader()
  try {
    const gltf = await new Promise<GLTF>((resolve, reject) => {
      loader.parse(arrayBuffer.slice(0), '', resolve, reject)
    })
    const elapsed = Math.round(performance.now() - started)
    logEvent('asset.load.ready', {
      sex,
      asset: manifest.path,
      bytes: arrayBuffer.byteLength,
      elapsedMs: elapsed,
    })
    broadcast(sex, { phase: 'ready', percent: 100, assetName: `${BODY_ASSET_NAME} (${sex})` })
    return gltf
  } finally {
    draco.dispose()
  }
}

/**
 * Loads and parses the full-body GLB for one sex. Raw bytes are cached after the
 * first download so switching bodies is fast, while each call returns a fresh
 * GLTF scene that can be prepared and disposed safely.
 */
export async function loadBodyModel(sex: BodySex): Promise<GLTF> {
  try {
    return await parseBody(sex)
  } catch (error) {
    bytesCache.delete(sex)
    bytesInflight.delete(sex)
    logWarn('Body model failed to load', { sex, error: String(error) })
    throw error
  }
}

export function resetLatestProgressForRetry(sex: BodySex): void {
  bytesCache.delete(sex)
  bytesInflight.delete(sex)
  latestProgress[sex] = initialProgress(sex)
  const snapshot = latestProgress[sex]
  for (const listener of listeners) listener(snapshot)
}

/** Backwards-compatible helper: reset both bodies. */
export function resetAllProgress(): void {
  resetLatestProgressForRetry('male')
  resetLatestProgressForRetry('female')
}

import { useCallback, useEffect, useState } from 'react'
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js'
import type { BodySex } from '../types/anatomy'
import {
  getAssetProgress,
  loadBodyModel,
  resetLatestProgressForRetry,
  subscribeToAssetProgress,
  type AssetLoadProgress,
} from '../utils/assetLoader'

interface BodyModelState {
  gltf: GLTF | null
  progress: AssetLoadProgress
  error: string | null
  loading: boolean
  retry: () => void
}

/**
 * Loads the full-body GLB for the selected body with byte-accurate progress
 * and an error/retry path. Each sex has its own cached bytes and fresh parse.
 * The loaded GLTF is tagged with its sex so a body switch can never render the
 * previous body under the new sex for a frame.
 */
export function useBodyModel(sex: BodySex): BodyModelState {
  const [loaded, setLoaded] = useState<{ sex: BodySex; gltf: GLTF } | null>(null)
  const [progress, setProgress] = useState<AssetLoadProgress>(() => getAssetProgress(sex))
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    return subscribeToAssetProgress((next) => {
      if (next.sex === sex) setProgress(next)
    })
  }, [sex])

  useEffect(() => {
    let cancelled = false
    setLoaded(null)
    setLoading(true)
    setError(null)
    setProgress(getAssetProgress(sex))
    loadBodyModel(sex)
      .then((result) => {
        if (cancelled) return
        setLoaded({ sex, gltf: result })
        setLoading(false)
      })
      .catch((loadError: unknown) => {
        if (cancelled) return
        const raw = loadError instanceof Error ? loadError.message : ''
        // Browsers report aborted or blocked downloads as "Failed to fetch" /
        // "Load failed". Show a plain-language message instead of the raw text.
        const friendly = /fetch|network|load failed|download/i.test(raw)
          ? 'The model file could not be downloaded. Check your connection and try again.'
          : raw || 'The anatomy model could not be loaded.'
        setError(friendly)
        setLoaded(null)
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [sex, attempt])

  const retry = useCallback(() => {
    setLoaded(null)
    setError(null)
    resetLatestProgressForRetry(sex)
    setAttempt((value) => value + 1)
  }, [sex])

  const gltf = loaded && loaded.sex === sex ? loaded.gltf : null
  return { gltf, progress, error, loading, retry }
}

import type { QualityPreference, QualityTier } from '../types/anatomy'

interface NavigatorWithMemory extends Navigator {
  deviceMemory?: number
}

export const QUALITY_LABELS: Record<QualityTier, string> = {
  high: 'High',
  medium: 'Medium',
  low: 'Low',
}

/**
 * Conservative device-based quality guess. It is refined at runtime by
 * PerformanceMonitor, which lowers the tier when frame rate stays low.
 */
export function detectQualityTier(): QualityTier {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return 'medium'
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false
  const width = window.innerWidth
  const nav = navigator as NavigatorWithMemory
  const cores = nav.hardwareConcurrency ?? 4
  const memory = nav.deviceMemory ?? 8
  const dpr = window.devicePixelRatio || 1

  if (coarse || width < 768 || cores <= 3) return 'low'
  if (cores <= 6 || memory <= 4 || dpr > 2.25) return 'medium'
  return 'high'
}

export function resolveQuality(preference: QualityPreference, detected: QualityTier): QualityTier {
  return preference === 'auto' ? detected : preference
}

export interface QualitySettings {
  maxDpr: number
  antialias: boolean
  bloom: boolean
  shadows: boolean
  ghostBodyInFocus: boolean
  allowOverlays: boolean
  focusDetail: boolean
}

export const QUALITY_SETTINGS: Record<QualityTier, QualitySettings> = {
  high: {
    maxDpr: 1.75,
    antialias: true,
    bloom: true,
    shadows: true,
    ghostBodyInFocus: false,
    allowOverlays: true,
    focusDetail: true,
  },
  medium: {
    maxDpr: 1.4,
    antialias: true,
    bloom: false,
    shadows: false,
    ghostBodyInFocus: false,
    allowOverlays: true,
    focusDetail: true,
  },
  low: {
    maxDpr: 1.15,
    antialias: false,
    bloom: false,
    shadows: false,
    ghostBodyInFocus: false,
    allowOverlays: false,
    focusDetail: true,
  },
}

/** Small FPS meter used by the debug panel and adaptive quality. */
export class FpsSampler {
  private frames = 0
  private elapsed = 0
  private value = 60

  sample(delta: number): number {
    this.frames += 1
    this.elapsed += Math.min(delta, 0.25)
    if (this.elapsed >= 1) {
      this.value = Math.round(this.frames / this.elapsed)
      this.frames = 0
      this.elapsed = 0
    }
    return this.value
  }

  get fps(): number {
    return this.value
  }
}

export function isWebGLAvailable(): boolean {
  if (typeof document === 'undefined') return false
  try {
    const canvas = document.createElement('canvas')
    return Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'))
  } catch {
    return false
  }
}

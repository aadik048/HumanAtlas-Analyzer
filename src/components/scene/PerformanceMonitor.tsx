import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { useAnatomyStore } from '../../store/anatomyStore'
import { FpsSampler } from '../../utils/performance'

/**
 * Watches frame rate and lowers quality one tier at a time when the device
 * struggles, but only while the quality preference is "Auto". Several seconds
 * of sustained low frame rate are required so a single asset load or tab
 * switch does not trigger a downgrade.
 */
export function PerformanceMonitor() {
  const sampler = useMemo(() => new FpsSampler(), [])
  const warmupRef = useRef(0)
  const lowTimeRef = useRef(0)
  const lastCheckRef = useRef(0)
  const lastDowngradeRef = useRef(0)

  useFrame((_, rawDelta) => {
    const delta = Math.min(rawDelta, 0.25)
    const fps = sampler.sample(rawDelta)
    const now = performance.now()
    warmupRef.current += delta
    if (warmupRef.current < 5) return

    // Also require five seconds since the previous quality change/first window.
    if (now - lastCheckRef.current < 5000) return
    lastCheckRef.current = now

    const state = useAnatomyStore.getState()
    if (state.qualityPreference !== 'auto' || state.quality === 'low') {
      lowTimeRef.current = 0
      return
    }
    if (now - lastDowngradeRef.current < 8000) return

    if (fps < 34) {
      lowTimeRef.current += 5
      if (lowTimeRef.current >= 10) {
        lowTimeRef.current = 0
        lastDowngradeRef.current = now
        const nextTier = state.quality === 'high' ? 'medium' : 'low'
        state.downgradeQuality(nextTier)
      }
    } else {
      lowTimeRef.current = 0
    }
  })

  return null
}

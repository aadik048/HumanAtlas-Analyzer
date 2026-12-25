import type { OrganId } from '../types/anatomy'
import { clamp, mod } from '../utils/animations'

export interface OrganAnimationState {
  heartPhase: number
  breathPhase: number
  liverPhase: number
  renalPhase: number
  gastricPhase: number
}

export interface OrganMotion {
  scale: [number, number, number]
  rotation: [number, number, number]
  offset: [number, number, number]
  emissive: number
}

export function createOrganAnimationState(): OrganAnimationState {
  return {
    heartPhase: 0,
    breathPhase: 0.25,
    liverPhase: 0,
    renalPhase: 0,
    gastricPhase: 0,
  }
}

const DEFAULT_MOTION: OrganMotion = {
  scale: [1, 1, 1],
  rotation: [0, 0, 0],
  offset: [0, 0, 0],
  emissive: 0,
}

/** Wrapped distance on the unit circle, used for the two-part heartbeat. */
function pulse(phase: number, center: number, width: number): number {
  let distance = Math.abs(phase - center)
  distance = Math.min(distance, 1 - distance)
  return Math.exp(-(distance * distance) / (2 * width * width))
}

/**
 * Pure procedural animation sampler. All biological parameters feed directly
 * into frequency, amplitude or emissive intensity. Phase accumulators keep
 * motion continuous when the learner moves a slider.
 */
export function sampleOrganMotion(
  organId: OrganId,
  params: Record<string, number>,
  timeSec: number,
  state: OrganAnimationState,
  delta: number,
): OrganMotion {
  const dt = clamp(delta, 0, 0.1)

  if (organId === 'heart') {
    const heartRate = params.heartRate ?? 72
    state.heartPhase = mod(state.heartPhase + (dt * heartRate) / 60, 1)
    const phase = state.heartPhase
    // Wide, smooth waves: a small atrial kick, a strong ventricular squeeze,
    // then a slow relaxation wave. This reads as a calm pump rather than a jolt.
    const preBeat = pulse(phase, 0.07, 0.085)
    const mainBeat = pulse(phase, 0.2, 0.12)
    const secondBeat = pulse(phase, 0.48, 0.11)
    const squeeze = preBeat * 0.18 + mainBeat + secondBeat * 0.45
    const lateral = 1 - squeeze * 0.095
    return {
      scale: [lateral, 1 + squeeze * 0.04, lateral * 0.985],
      rotation: [0, 0, Math.sin(phase * Math.PI * 2) * 0.018],
      offset: [0, -squeeze * 0.004, 0],
      emissive: 0.1 + squeeze * 0.45,
    }
  }

  if (organId === 'lungs') {
    const respiratoryRate = params.respiratoryRate ?? 14
    const tidalVolume = params.tidalVolume ?? 500
    state.breathPhase = mod(state.breathPhase + (dt * respiratoryRate) / 60, 1)
    const phase = state.breathPhase
    // 0 at end-expiration, 1 at full inspiration (slightly longer exhale).
    const cycle = 0.5 - 0.5 * Math.cos(phase * Math.PI * 2)
    const depth = 0.55 + clamp((tidalVolume - 300) / 700, 0, 1) * 0.7
    const expansion = cycle * depth
    return {
      scale: [1 + expansion * 0.085, 1 + expansion * 0.042, 1 + expansion * 0.092],
      rotation: [Math.sin(phase * Math.PI * 2) * 0.006, 0, 0],
      offset: [0, expansion * 0.008, 0],
      emissive: 0.05 + expansion * 0.16,
    }
  }

  if (organId === 'brain') {
    const activity = clamp((params.activityLevel ?? 50) / 100, 0, 1)
    // Layered, slow organic shimmer; no sharp or high-frequency flashing.
    const wave =
      0.5 +
      0.28 * Math.sin(timeSec * 1.15) +
      0.16 * Math.sin(timeSec * 2.42 + 1.1) +
      0.08 * Math.sin(timeSec * 4.3 + 0.4)
    const shimmer = clamp(wave, 0, 1)
    return {
      scale: [1 + activity * 0.007 * Math.sin(timeSec * 0.8), 1 + activity * 0.009 * Math.sin(timeSec * 0.8 + 0.6), 1 + activity * 0.007 * Math.sin(timeSec * 0.8)],
      rotation: [0, Math.sin(timeSec * 0.2) * 0.035, 0],
      offset: [0, 0, 0],
      emissive: 0.045 + activity * (0.2 + shimmer * 0.3),
    }
  }

  if (organId === 'liver') {
    const flow = clamp(((params.hepaticBloodFlow ?? 1350) - 500) / 1500, 0, 1)
    const bile = clamp(((params.bileOutput ?? 800) - 300) / 1200, 0, 1)
    state.liverPhase += dt * (0.95 + flow * 0.55)
    const swell = 0.5 - 0.5 * Math.cos(state.liverPhase)
    const amplitude = 0.65 + flow * 0.5 + bile * 0.15
    return {
      scale: [1 + swell * 0.012 * amplitude, 1 + swell * 0.016 * amplitude, 1 + swell * 0.013 * amplitude],
      rotation: [0, 0, Math.sin(state.liverPhase * 0.5) * 0.008],
      offset: [0, swell * 0.006, 0],
      emissive: 0.04 + swell * (0.08 + flow * 0.14),
    }
  }

  if (organId === 'kidneys') {
    const flow = clamp(((params.renalBloodFlow ?? 1050) - 500) / 1000, 0, 1)
    state.renalPhase += dt * (1.05 + flow * 1.65)
    const wave = 0.5 - 0.5 * Math.cos(state.renalPhase)
    const amplitude = 0.5 + flow * 0.65
    return {
      scale: [1 + wave * 0.016 * amplitude, 1 + wave * 0.01 * amplitude, 1 + wave * 0.016 * amplitude],
      rotation: [0, Math.sin(state.renalPhase * 0.35) * 0.03, 0],
      offset: [0, wave * 0.005, 0],
      emissive: 0.05 + wave * (0.08 + flow * 0.16),
    }
  }

  if (organId === 'stomach') {
    const activity = clamp((params.gastricActivity ?? 45) / 100, 0, 1)
    state.gastricPhase += dt * (0.9 + activity * 1.85)
    const wave = Math.sin(state.gastricPhase) * 0.65 + Math.sin(state.gastricPhase * 1.9 + 0.9) * 0.3
    const drive = 0.3 + activity * 0.7
    return {
      scale: [
        1 + wave * 0.021 * drive,
        1 - wave * 0.015 * drive,
        1 + wave * 0.024 * drive,
      ],
      rotation: [0, 0, wave * 0.024 * drive],
      offset: [wave * 0.004 * drive, 0, 0],
      emissive: 0.035 + activity * (0.06 + (wave * 0.5 + 0.5) * 0.16),
    }
  }

  // Library structures without a dedicated simulator: a very gentle idle
  // shimmer so the isolated model feels alive without implying a measurement.
  const idle = 0.5 - 0.5 * Math.cos(timeSec * 0.9)
  return {
    scale: [1 + idle * 0.004, 1 + idle * 0.006, 1 + idle * 0.004],
    rotation: [0, 0, 0],
    offset: [0, 0, 0],
    emissive: 0.04 + idle * 0.07,
  }
}

export function getDefaultMotion(): OrganMotion {
  return DEFAULT_MOTION
}

/** Returns a shallow clone for consumers that need to hold onto a sample. */
export function cloneMotion(motion: OrganMotion): OrganMotion {
  return {
    scale: [...motion.scale] as [number, number, number],
    rotation: [...motion.rotation] as [number, number, number],
    offset: [...motion.offset] as [number, number, number],
    emissive: motion.emissive,
  }
}

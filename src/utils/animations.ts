export const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

export const clamp01 = (value: number): number => clamp(value, 0, 1)

export const lerp = (from: number, to: number, amount: number): number => from + (to - from) * amount

/** Smooth Hermite interpolation between two edges. */
export const smoothstep = (edge0: number, edge1: number, value: number): number => {
  if (edge0 === edge1) return value < edge0 ? 0 : 1
  const t = clamp01((value - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

export const easeInOutCubic = (t: number): number =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2

export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3)

export const easeInOutSine = (t: number): number => -(Math.cos(Math.PI * t) - 1) / 2

/** Frame-rate independent exponential smoothing. */
export const damp = (current: number, target: number, lambda: number, delta: number): number =>
  lerp(current, target, 1 - Math.exp(-lambda * delta))

/** Deterministic step duration helper for camera moves. */
export const transitionDurationForDelta = (delta: number): number =>
  clamp(0.38 + Math.abs(delta) * 0.62, 0.38, 0.95)

export const mod = (value: number, divisor: number): number => ((value % divisor) + divisor) % divisor

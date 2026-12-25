import { useSyncExternalStore } from 'react'

/** Reactive CSS media query with a safe SSR/no-window fallback. */
export function useMediaQuery(query: string): boolean {
  const subscribe = (onChange: () => void) => {
    if (typeof window === 'undefined' || !window.matchMedia) return () => undefined
    const media = window.matchMedia(query)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }
  const getSnapshot = () => {
    if (typeof window === 'undefined' || !window.matchMedia) return false
    return window.matchMedia(query).matches
  }
  return useSyncExternalStore(subscribe, getSnapshot, () => false)
}

export function useIsCompact(): boolean {
  return useMediaQuery('(max-width: 1023px)')
}

export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)')
}

type LogPayload = Record<string, unknown>

const isBrowser = typeof window !== 'undefined'

/** Consistent, timestamped state-transition logging. */
export function logEvent(event: string, payload: LogPayload = {}): void {
  if (!isBrowser) return
  const stamp = new Date().toISOString().slice(11, 23)
  const style = 'color:#7fb6ff;font-weight:600'
  // eslint-disable-next-line no-console
  console.info(`%c[ATLAS ${stamp}]%c ${event}`, style, 'color:inherit;font-weight:400', payload)
}

export function logWarn(message: string, payload: LogPayload = {}): void {
  if (!isBrowser) return
  // eslint-disable-next-line no-console
  console.warn(`[ATLAS] ${message}`, payload)
}

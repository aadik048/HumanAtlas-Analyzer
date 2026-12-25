import { useCallback, useSyncExternalStore } from 'react'
import { getDefaultOrganParams, ORGAN_BY_ID, ORGAN_IDS } from '../data/organs'
import { createMessageId, useAnatomyStore } from '../store/anatomyStore'
import type { ChatHistoryItem, ChatMessage, OrganId } from '../types/anatomy'

export type ChatStatus = 'idle' | 'waiting' | 'streaming' | 'error'

export interface ChatRuntimeState {
  status: ChatStatus
  /** Partial assistant text received so far. */
  text: string
  mode: 'model' | 'offline-guide' | null
  error: { message: string; code: string | null; retryText: string | null } | null
}

const IDLE_STATE: ChatRuntimeState = { status: 'idle', text: '', mode: null, error: null }

/** Per-organ runtime state lives outside React so streams survive panel unmounts. */
const runtimeByOrgan = new Map<OrganId, ChatRuntimeState>()
const controllersByOrgan = new Map<OrganId, AbortController>()
const listeners = new Set<() => void>()

function emit(): void {
  for (const listener of listeners) listener()
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function getRuntime(organId: OrganId): ChatRuntimeState {
  return runtimeByOrgan.get(organId) ?? IDLE_STATE
}

function setRuntime(organId: OrganId, state: ChatRuntimeState): void {
  if (state.status === 'idle') runtimeByOrgan.delete(organId)
  else runtimeByOrgan.set(organId, state)
  emit()
}

class ChatRequestError extends Error {
  code: string | null
  constructor(message: string, code: string | null = null) {
    super(message)
    this.name = 'ChatRequestError'
    this.code = code
  }
}

function historyForRequest(organId: OrganId, excludeTrailingUserText?: string): ChatHistoryItem[] {
  const messages = useAnatomyStore.getState().chatHistories[organId] ?? []
  const items: ChatHistoryItem[] = messages
    .filter((message) => message.content.trim().length > 0)
    .map((message) => ({ role: message.role, content: message.content.slice(0, 3500) }))
  const last = items[items.length - 1]
  if (excludeTrailingUserText && last && last.role === 'user' && last.content === excludeTrailingUserText) {
    items.pop()
  }
  return items.slice(-12)
}

async function extractErrorMessage(response: Response): Promise<ChatRequestError> {
  const status = response.status
  let serverMessage = ''
  let code: string | null = null
  try {
    const data = (await response.json()) as { error?: unknown; code?: unknown }
    if (typeof data.error === 'string') serverMessage = data.error
    if (typeof data.code === 'string') code = data.code
  } catch {
    /* body was not JSON */
  }

  if (serverMessage) return new ChatRequestError(serverMessage, code)
  if (status === 429) return new ChatRequestError('The assistant is busy right now. Wait a moment and try again.', 'RATE_LIMIT')
  if (status === 413) return new ChatRequestError('That message is too long. Try a shorter question.', 'PAYLOAD_TOO_LARGE')
  if (status >= 500) return new ChatRequestError('The assistant service had a problem. Please try again.', 'SERVER_ERROR')
  if (status === 404) return new ChatRequestError('The assistant endpoint is not available in this deployment.', 'NOT_FOUND')
  return new ChatRequestError('The assistant could not process that request. Please try again.', code)
}

/**
 * Reads a normalized SSE stream (data: {"delta": "..."}) or a plain/JSON
 * fallback body. Returns the full assistant text and the transport mode.
 */
async function readChatResponse(
  response: Response,
  onDelta: (text: string) => void,
): Promise<{ content: string; mode: 'model' | 'offline-guide' }> {
  const mode = response.headers.get('x-atlas-mode') === 'offline-guide' ? 'offline-guide' : 'model'
  const contentType = response.headers.get('content-type') ?? ''
  let full = ''

  if (contentType.includes('application/json')) {
    const data = (await response.json()) as { content?: unknown }
    if (typeof data.content !== 'string') throw new ChatRequestError('The assistant returned an empty response. Please try again.', 'EMPTY_RESPONSE')
    full = data.content
    onDelta(full)
    return { content: full, mode }
  }

  if (!response.body) {
    throw new ChatRequestError('The assistant returned an empty response. Please try again.', 'EMPTY_RESPONSE')
  }

  const isSse = contentType.includes('text/event-stream')
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''

  const handleLine = (rawLine: string): boolean => {
    const line = rawLine.replace(/\r$/, '')
    if (!line.startsWith('data:')) return false
    const data = line.slice(5).trim()
    if (!data) return false
    if (data === '[DONE]') return true
    if (isSse) {
      let parsed: unknown
      try {
        parsed = JSON.parse(data)
      } catch {
        return false
      }
      const event = parsed as { delta?: unknown; error?: unknown }
      if (typeof event.error === 'string') throw new ChatRequestError(event.error, 'STREAM_ERROR')
      if (typeof event.delta === 'string' && event.delta.length > 0) {
        full += event.delta
        onDelta(full)
      }
      return false
    }
    full += data
    onDelta(full)
    return false
  }

  try {
    let sawDone = false
    while (!sawDone) {
      const { value, done } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      let newlineIndex = buffer.indexOf('\n')
      while (newlineIndex !== -1) {
        const line = buffer.slice(0, newlineIndex)
        buffer = buffer.slice(newlineIndex + 1)
        if (handleLine(line)) {
          sawDone = true
          break
        }
        newlineIndex = buffer.indexOf('\n')
      }
    }
    if (!sawDone) {
      buffer += decoder.decode()
      if (buffer.trim()) handleLine(buffer.trim())
    }
  } finally {
    try {
      await reader.cancel()
    } catch {
      /* stream already closed */
    }
  }

  if (!full.trim()) {
    throw new ChatRequestError('The assistant returned an empty response. Please try again.', 'EMPTY_RESPONSE')
  }
  return { content: full, mode }
}

async function runChatRequest(organId: OrganId, message: string, isRetry: boolean): Promise<void> {
  const store = useAnatomyStore.getState()
  const organ = ORGAN_BY_ID[organId]
  if (!organ) return

  const current = getRuntime(organId)
  if (current.status === 'waiting' || current.status === 'streaming') return

  let history = historyForRequest(organId, isRetry ? message : undefined)
  if (!isRetry) {
    const userMessage: ChatMessage = {
      id: createMessageId(),
      role: 'user',
      content: message,
      createdAt: Date.now(),
    }
    store.addChatMessage(organId, userMessage)
    history = historyForRequest(organId, message)
  }

  const parameters = {
    ...getDefaultOrganParams(organId),
    ...(useAnatomyStore.getState().organParams[organId] ?? {}),
  }

  const controller = new AbortController()
  controllersByOrgan.set(organId, controller)
  setRuntime(organId, { status: 'waiting', text: '', mode: null, error: null })

  try {
    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        organId,
        systemPrompt: organ.systemPrompt,
        parameters,
        history,
        message,
      }),
      signal: controller.signal,
    })

    if (!response.ok) {
      throw await extractErrorMessage(response)
    }

    const result = await readChatResponse(response, (partial) => {
      setRuntime(organId, {
        status: 'streaming',
        text: partial,
        mode: response.headers.get('x-atlas-mode') === 'offline-guide' ? 'offline-guide' : 'model',
        error: null,
      })
    })

    const assistantMessage: ChatMessage = {
      id: createMessageId(),
      role: 'assistant',
      content: result.content.trim(),
      createdAt: Date.now(),
      source: result.mode === 'offline-guide' ? 'offline' : 'model',
    }
    useAnatomyStore.getState().addChatMessage(organId, assistantMessage)
    setRuntime(organId, IDLE_STATE)
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      setRuntime(organId, IDLE_STATE)
      return
    }
    let friendly: ChatRequestError
    if (error instanceof ChatRequestError) {
      friendly = error
    } else if (error instanceof TypeError) {
      friendly = new ChatRequestError(
        'Can’t reach the assistant right now. Check your connection and try again.',
        'NETWORK_ERROR',
      )
    } else {
      friendly = new ChatRequestError('Something went wrong while contacting the assistant. Please try again.', 'UNKNOWN_ERROR')
    }
    setRuntime(organId, {
      status: 'error',
      text: '',
      mode: null,
      error: { message: friendly.message, code: friendly.code, retryText: message },
    })
  } finally {
    if (controllersByOrgan.get(organId) === controller) controllersByOrgan.delete(organId)
  }
}

/**
 * Organ-specific chat state and actions. Each organ has its own history in
 * Zustand/localStorage and its own runtime stream, so concurrent requests can
 * never write into another organ's conversation.
 */
export function useChat(organId: OrganId) {
  const messages = useAnatomyStore((state) => state.chatHistories[organId] ?? EMPTY_MESSAGES)
  const runtime = useSyncExternalStore(
    subscribe,
    () => getRuntime(organId),
    () => IDLE_STATE,
  )

  const sendMessage = useCallback(
    (text: string) => {
      const trimmed = text.trim()
      if (!trimmed) return
      void runChatRequest(organId, trimmed, false)
    },
    [organId],
  )

  const retry = useCallback(() => {
    const state = getRuntime(organId)
    if (state.status !== 'error' || !state.error?.retryText) return
    void runChatRequest(organId, state.error.retryText, true)
  }, [organId])

  const clearChat = useCallback(() => {
    const controller = controllersByOrgan.get(organId)
    if (controller) {
      controller.abort()
      controllersByOrgan.delete(organId)
    }
    setRuntime(organId, IDLE_STATE)
    useAnatomyStore.getState().clearOrganChat(organId)
  }, [organId])

  return {
    messages,
    runtime,
    isBusy: runtime.status === 'waiting' || runtime.status === 'streaming',
    sendMessage,
    retry,
    clearChat,
  }
}

const EMPTY_MESSAGES: ChatMessage[] = []

/** Restores chat history for the active organ from localStorage (explicit action). */
export function restoreAllChatHistories(): void {
  const store = useAnatomyStore.getState()
  for (const organId of ORGAN_IDS) store.restoreChatHistory(organId)
}

/** Development helper used by tests/debugging. */
export function getChatRuntimeSnapshot(organId: OrganId): ChatRuntimeState {
  return getRuntime(organId)
}

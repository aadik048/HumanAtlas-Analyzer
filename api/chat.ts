import {
  ORGAN_BY_ID,
  buildOfflineGuideAnswer,
  buildServerSystemMessage,
  isOrganId,
  SIMULATION_DISCLAIMER,
} from '../src/data/organs'
import type { ChatHistoryItem, OrganId } from '../src/types/anatomy'

/**
 * Vercel Edge Function: POST /api/chat
 *
 * Security notes:
 * - API keys are read only from server-side process.env and never returned.
 * - The system prompt is rebuilt on the server from the trusted organ registry,
 *   even though the client also sends the matching organ system prompt.
 * - History is restricted to user/assistant text for the single organ in the body.
 * - Without a configured key, a clearly labelled offline guide answers from the
 *   curated content in src/data/organs.ts.
 */
export const config = { runtime: 'edge' }

const MAX_BODY_BYTES = 60_000
const MAX_MESSAGE_CHARS = 1000
const MAX_HISTORY_ITEMS = 12
const MAX_HISTORY_ITEM_CHARS = 3500

interface ProviderConfig {
  apiKey: string
  apiUrl: string
  model: string
}

function getProviderConfig(): ProviderConfig {
  const basetenKey = process.env.BASETEN_API_KEY ?? ''
  const openaiKey = process.env.OPENAI_API_KEY ?? ''
  const apiKey = process.env.LLM_API_KEY || basetenKey || openaiKey || ''
  const usingBasetenDefault = Boolean(basetenKey) && !openaiKey && !process.env.LLM_API_KEY

  let apiUrl = process.env.LLM_API_URL || process.env.BASETEN_API_URL || ''
  if (!apiUrl) {
    apiUrl = usingBasetenDefault
      ? 'https://inference.baseten.co/v1/chat/completions'
      : 'https://api.openai.com/v1/chat/completions'
  }
  let model = process.env.LLM_MODEL || process.env.BASETEN_MODEL_ID || process.env.OPENAI_MODEL || ''
  if (!model) model = usingBasetenDefault ? 'openai/gpt-oss-120b' : 'gpt-4o-mini'
  return { apiKey, apiUrl, model }
}

function jsonResponse(body: Record<string, unknown>, status: number, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  })
}

function sseHeaders(mode: 'model' | 'offline-guide'): Record<string, string> {
  return {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-store, no-cache, must-revalidate',
    'X-Atlas-Mode': mode,
    'X-Accel-Buffering': 'no',
  }
}

function resolveParameters(organId: OrganId, provided: unknown): Record<string, number> {
  const organ = ORGAN_BY_ID[organId]
  const input = provided && typeof provided === 'object' ? (provided as Record<string, unknown>) : {}
  const params: Record<string, number> = {}
  for (const param of organ.params) {
    const raw = input[param.id]
    const numeric = typeof raw === 'number' && Number.isFinite(raw) ? raw : param.defaultValue
    const clamped = Math.min(param.max, Math.max(param.min, numeric))
    const steps = Math.round((clamped - param.min) / param.step)
    params[param.id] = Number((param.min + steps * param.step).toFixed(6))
  }
  return params
}

function sanitizeHistory(raw: unknown): ChatHistoryItem[] {
  if (!Array.isArray(raw)) return []
  const items: ChatHistoryItem[] = []
  for (const entry of raw) {
    if (!entry || typeof entry !== 'object') continue
    const candidate = entry as { role?: unknown; content?: unknown }
    if (candidate.role !== 'user' && candidate.role !== 'assistant') continue
    if (typeof candidate.content !== 'string') continue
    const content = candidate.content.trim().slice(0, MAX_HISTORY_ITEM_CHARS)
    if (!content) continue
    items.push({ role: candidate.role, content })
  }
  return items.slice(-MAX_HISTORY_ITEMS)
}

/** Streams plain text as normalized SSE events (data: {"delta": "..."}). */
function createTextStream(text: string, chunkSize = 5, delayMs = 10): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder()
  let index = 0
  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      if (index >= text.length) {
        controller.enqueue(encoder.encode('data: [DONE]\n\n'))
        controller.close()
        return
      }
      const chunk = text.slice(index, index + chunkSize)
      index += chunkSize
      controller.enqueue(encoder.encode(`data: ${JSON.stringify({ delta: chunk })}\n\n`))
      if (delayMs > 0) await new Promise((resolve) => setTimeout(resolve, delayMs))
    },
  })
}

/** Re-emits an OpenAI-compatible SSE stream as normalized delta events. */
function normalizeUpstreamStream(body: ReadableStream<Uint8Array>): ReadableStream<Uint8Array> {
  const reader = body.getReader()
  const decoder = new TextDecoder()
  const encoder = new TextEncoder()
  let buffer = ''
  let finished = false

  const closeWithDone = (controller: ReadableStreamDefaultController<Uint8Array>) => {
    if (finished) return
    finished = true
    controller.enqueue(encoder.encode('data: [DONE]\n\n'))
    controller.close()
  }

  return new ReadableStream<Uint8Array>({
    async pull(controller) {
      try {
        while (!finished) {
          const { value, done } = await reader.read()
          if (done) {
            const tail = (buffer + decoder.decode()).trim()
            if (tail.startsWith('data:')) {
              const data = tail.slice(5).trim()
              if (data && data !== '[DONE]') {
                try {
                  const parsed = JSON.parse(data)
                  const delta = parsed?.choices?.[0]?.delta?.content ?? ''
                  if (typeof delta === 'string' && delta) {
                    controller.enqueue(encoder.encode(`data: ${JSON.stringify({ delta })}\n\n`))
                  }
                } catch {
                  /* ignore malformed trailing fragment */
                }
              }
            }
            closeWithDone(controller)
            return
          }

          buffer += decoder.decode(value, { stream: true })
          const lines = buffer.split('\n')
          buffer = lines.pop() ?? ''
          let output = ''
          let sawDone = false

          for (const rawLine of lines) {
            const line = rawLine.trim()
            if (!line || !line.startsWith('data:')) continue
            const data = line.slice(5).trim()
            if (!data) continue
            if (data === '[DONE]') {
              sawDone = true
              continue
            }
            try {
              const parsed = JSON.parse(data)
              if (parsed?.error) {
                const message =
                  typeof parsed.error === 'string' ? parsed.error : parsed.error?.message ?? 'The model returned an error.'
                output += `data: ${JSON.stringify({ error: String(message) })}\n\n`
                continue
              }
              const choice = parsed?.choices?.[0]
              const delta = choice?.delta?.content ?? choice?.message?.content ?? choice?.text ?? ''
              if (typeof delta === 'string' && delta.length > 0) {
                output += `data: ${JSON.stringify({ delta })}\n\n`
              }
            } catch {
              // Ignore keep-alive comments or malformed chunks from the provider.
            }
          }

          if (output) controller.enqueue(encoder.encode(output))
          if (sawDone) {
            closeWithDone(controller)
            return
          }
          if (output) return
        }
      } catch (error) {
        try {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ error: 'The assistant stream was interrupted.' })}\n\n`),
          )
          controller.close()
        } catch {
          /* stream already closed */
        }
        console.error('[api/chat] stream normalization error', { message: String(error) })
      }
    },
    cancel() {
      void reader.cancel().catch(() => undefined)
    },
  })
}

function friendlyUpstreamError(status: number): { code: string; message: string; status: number } {
  if (status === 401 || status === 403) {
    return {
      code: 'AUTH_ERROR',
      message: 'The assistant service rejected its server credentials. Check the API key configured on the server.',
      status: 502,
    }
  }
  if (status === 429) {
    return {
      code: 'RATE_LIMIT',
      message: 'The assistant service is busy right now. Wait a moment and try again.',
      status: 429,
    }
  }
  if (status === 404) {
    return {
      code: 'MODEL_NOT_FOUND',
      message: 'The configured model or endpoint was not found. Check LLM_MODEL and LLM_API_URL on the server.',
      status: 502,
    }
  }
  return {
    code: 'UPSTREAM_ERROR',
    message: 'The assistant service could not answer right now. Please try again.',
    status: 502,
  }
}

function offlineResponse(organId: OrganId, params: Record<string, number>, message: string): Response {
  const base = buildOfflineGuideAnswer(organId, params, message)
  const answer = base.includes(SIMULATION_DISCLAIMER) ? base : `${base}\n\n*${SIMULATION_DISCLAIMER}*`
  return new Response(createTextStream(answer), {
    status: 200,
    headers: sseHeaders('offline-guide'),
  })
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: { Allow: 'POST, OPTIONS' } })
  }
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed. Use POST.', code: 'METHOD_NOT_ALLOWED' }, 405, { Allow: 'POST' })
  }

  const declaredLength = Number(request.headers.get('content-length') ?? '0')
  if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
    return jsonResponse({ error: 'The request is too large.', code: 'PAYLOAD_TOO_LARGE' }, 413)
  }

  let body: Record<string, unknown>
  try {
    const parsed: unknown = await request.json()
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Body must be a JSON object')
    body = parsed as Record<string, unknown>
  } catch {
    return jsonResponse({ error: 'The request body must be valid JSON.', code: 'INVALID_JSON' }, 400)
  }

  const organId = body.organId
  if (!isOrganId(organId)) {
    return jsonResponse(
      { error: 'Unknown organ or structure id. Use an id from the ATLAS structure library.', code: 'INVALID_ORGAN' },
      400,
    )
  }
  const organ = ORGAN_BY_ID[organId]

  if (typeof body.message !== 'string') {
    return jsonResponse({ error: 'A message is required.', code: 'EMPTY_MESSAGE' }, 400)
  }
  const message = body.message.trim()
  if (!message) {
    return jsonResponse({ error: 'Type a question before sending.', code: 'EMPTY_MESSAGE' }, 400)
  }
  if (message.length > MAX_MESSAGE_CHARS) {
    return jsonResponse({ error: `Questions are limited to ${MAX_MESSAGE_CHARS} characters.`, code: 'MESSAGE_TOO_LONG' }, 400)
  }

  const params = resolveParameters(organId, body.parameters)
  const history = sanitizeHistory(body.history)
  // Avoid duplicating the current message if a client included it in history.
  while (history.length > 0 && history[history.length - 1].role === 'user' && history[history.length - 1].content === message) {
    history.pop()
  }

  // The client sends the organ's system prompt for transparency, but the server
  // always rebuilds it from the trusted registry so prompt text cannot be spoofed.
  const systemPrompt = buildServerSystemMessage(organId, params)
  const provider = getProviderConfig()

  if (!provider.apiKey) {
    console.info('[api/chat] no model key configured; answering with offline guide', { organId, mode: 'offline-guide' })
    return offlineResponse(organId, params, message)
  }

  const providerMessages = [
    { role: 'system', content: systemPrompt },
    ...history.map((item) => ({ role: item.role, content: item.content })),
    { role: 'user', content: message },
  ]

  let upstream: Response
  try {
    upstream = await fetch(provider.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${provider.apiKey}`,
      },
      body: JSON.stringify({
        model: provider.model,
        messages: providerMessages,
        stream: true,
        temperature: 0.6,
        max_tokens: 700,
      }),
      signal: request.signal,
    })
  } catch (error) {
    const aborted = error instanceof Error && error.name === 'AbortError'
    console.error('[api/chat] provider request failed', { organId, aborted, error: String(error).slice(0, 200) })
    if (aborted) {
      return jsonResponse({ error: 'The request was cancelled.', code: 'ABORTED' }, 499)
    }
    return jsonResponse(
      { error: 'Could not reach the assistant service. Check your network connection and try again.', code: 'NETWORK_ERROR' },
      502,
    )
  }

  if (!upstream.ok) {
    const mapped = friendlyUpstreamError(upstream.status)
    // Read a small portion of the provider error for server logs only; never forward raw provider errors.
    let detail = ''
    try {
      detail = (await upstream.text()).slice(0, 300)
    } catch {
      /* ignore */
    }
    console.error('[api/chat] provider returned an error', {
      organId,
      upstreamStatus: upstream.status,
      code: mapped.code,
      detail,
    })
    return jsonResponse({ error: mapped.message, code: mapped.code }, mapped.status)
  }

  const contentType = upstream.headers.get('content-type') ?? ''
  if (upstream.body && contentType.includes('text/event-stream')) {
    console.info('[api/chat] streaming model response', {
      organId,
      model: provider.model,
      historyItems: history.length,
      organName: organ.name,
    })
    return new Response(normalizeUpstreamStream(upstream.body), {
      status: 200,
      headers: sseHeaders('model'),
    })
  }

  // Provider ignored stream:true and returned a regular JSON completion.
  try {
    const data = (await upstream.json()) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    const content = data?.choices?.[0]?.message?.content?.trim()
    if (!content) {
      return jsonResponse({ error: 'The assistant service returned an empty response. Please try again.', code: 'EMPTY_RESPONSE' }, 502)
    }
    console.info('[api/chat] non-streaming model response', { organId, model: provider.model })
    return jsonResponse({ content, mode: 'model' }, 200, { 'X-Atlas-Mode': 'model' })
  } catch (error) {
    console.error('[api/chat] could not parse provider JSON', { organId, error: String(error).slice(0, 200) })
    return jsonResponse({ error: 'The assistant service returned an unreadable response. Please try again.', code: 'BAD_RESPONSE' }, 502)
  }
}

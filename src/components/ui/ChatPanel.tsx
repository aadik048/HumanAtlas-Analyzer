import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertCircle,
  ArrowUp,
  BookOpenText,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react'
import { CHAT_DISCLAIMER, ORGAN_BY_ID } from '../../data/organs'
import { useChat } from '../../hooks/useChat'
import { useAnatomyStore } from '../../store/anatomyStore'
import type { ChatMessage, OrganId } from '../../types/anatomy'
import { cn } from '../../utils/cn'
import { MarkdownLite } from './MarkdownLite'
import { getOrganIcon } from './organIcons'

interface ChatPanelProps {
  organId: OrganId
  embedded?: boolean
}

const MAX_INPUT = 1000

/**
 * Organ-specific AI tutor panel. Each organ has its own history (Zustand +
 * localStorage "chat:<organ>") and its own runtime stream, so conversations
 * never mix. Responses stream over /api/chat with a typing indicator, retry
 * on errors and duplicate-submit protection.
 */
export function ChatPanel({ organId, embedded = false }: ChatPanelProps) {
  const organ = ORGAN_BY_ID[organId]
  const Icon = getOrganIcon(organId)
  const { messages, runtime, isBusy, sendMessage, retry, clearChat } = useChat(organId)
  const restoreChatHistory = useAnatomyStore((state) => state.restoreChatHistory)

  const [input, setInput] = useState('')
  const scrollRef = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  // Explicitly restore this organ's history when its panel mounts / changes organ.
  useEffect(() => {
    restoreChatHistory(organId)
  }, [organId, restoreChatHistory])

  // Reset the draft when switching organs so text is never sent to the wrong one.
  useEffect(() => {
    setInput('')
  }, [organId])

  // Auto-grow the textarea up to a compact maximum height.
  useEffect(() => {
    const textarea = textareaRef.current
    if (!textarea) return
    textarea.style.height = 'auto'
    textarea.style.height = `${Math.min(textarea.scrollHeight, 112)}px`
  }, [input])

  // Auto-scroll the message list when messages or streamed text change.
  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      const element = scrollRef.current
      if (!element) return
      element.scrollTo({
        top: element.scrollHeight,
        behavior: runtime.status === 'streaming' ? 'auto' : 'smooth',
      })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [messages.length, runtime.status, runtime.text, organId])

  const submit = useCallback(() => {
    const trimmed = input.trim()
    if (!trimmed || isBusy) return
    sendMessage(trimmed)
    setInput('')
  }, [input, isBusy, sendMessage])

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      submit()
    }
  }

  const handleSuggestion = (question: string) => {
    if (isBusy) return
    sendMessage(question)
  }

  const handleClear = () => {
    if (isBusy || messages.length === 0) return
    clearChat()
  }

  const lastAssistant = [...messages].reverse().find((message) => message.role === 'assistant')
  const offlineActive =
    runtime.mode === 'offline-guide' ||
    (!isBusy && runtime.status !== 'error' && lastAssistant?.source === 'offline')
  const badgeLabel =
    runtime.status === 'waiting'
      ? 'Thinking…'
      : runtime.status === 'streaming'
        ? offlineActive
          ? 'Offline guide'
          : 'Answering…'
        : offlineActive
          ? 'Offline guide'
          : 'AI tutor'

  const waiting = runtime.status === 'waiting'
  const streaming = runtime.status === 'streaming'
  const hasError = runtime.status === 'error' && runtime.error
  const showEmpty = messages.length === 0 && !waiting && !streaming && !hasError

  const suggestionButtons = useMemo(
    () =>
      organ.suggestedQuestions.map((question) => (
        <button
          key={question}
          type="button"
          className="chat-suggestion"
          onClick={() => handleSuggestion(question)}
          disabled={isBusy}
        >
          {question}
        </button>
      )),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [organ.suggestedQuestions, isBusy],
  )

  const renderAssistantBody = (message: ChatMessage, key: string, live = false) => {
    const offline = message.source === 'offline'
    return (
      <div key={key} className={cn('chat-row chat-row--assistant', offline && 'is-offline')}>
        <div className="chat-row__avatar" aria-hidden="true">
          {offline ? <BookOpenText size={13} /> : <Sparkles size={13} />}
        </div>
        <div className="chat-bubble chat-bubble--assistant">
          <div className="chat-bubble__meta">
            <span>{offline ? 'Offline guide' : 'ATLAS AI'}</span>
            {offline && <span className="chat-bubble__meta-note">curated notes</span>}
          </div>
          <MarkdownLite content={message.content} className={live ? 'is-streaming' : undefined} />
          {live && <span className="chat-cursor" aria-hidden="true" />}
        </div>
      </div>
    )
  }

  return (
    <section
      className={cn('chat-panel', !embedded && 'glass-panel', embedded && 'chat-panel--embedded')}
      style={{ '--accent': organ.accentColor } as React.CSSProperties}
      aria-label={`${organ.name} AI assistant`}
    >
      <header className="chat-header">
        <div className="chat-header__identity">
          <div className="chat-header__icon" aria-hidden="true">
            <Icon size={17} />
          </div>
          <div className="chat-header__text">
            <div className="chat-header__title-row">
              <h2 className="chat-header__title">{organ.name} guide</h2>
              <span
                className={cn(
                  'chat-status',
                  isBusy && 'is-busy',
                  offlineActive && 'is-offline',
                )}
              >
                <span className="chat-status__dot" aria-hidden="true" />
                {badgeLabel}
              </span>
            </div>
            <p className="chat-header__subtitle">Organ-specific tutor · {organ.systemLabel}</p>
          </div>
        </div>
        <button
          type="button"
          className="chat-clear"
          onClick={handleClear}
          disabled={isBusy || messages.length === 0}
          title="Clear this organ's conversation"
          aria-label={`Clear ${organ.name} chat`}
        >
          <Trash2 size={14} />
          <span>Clear</span>
        </button>
      </header>

      <div className="chat-scroll" ref={scrollRef} role="log" aria-live="polite" aria-relevant="additions text">
        {offlineActive && (
          <div className="chat-offline-note">
            <BookOpenText size={13} aria-hidden="true" />
            <p>
              No LLM key is configured on the server, so ATLAS is using its built-in offline guide.
              Answers come from the curated notes in this organ’s data file.
            </p>
          </div>
        )}

        {showEmpty && (
          <div className="chat-empty">
            <div className="chat-empty__orb" aria-hidden="true">
              <Icon size={22} />
            </div>
            <h3>Curious about your {organ.name.toLowerCase()}?</h3>
            <p>
              Ask how it works, what the simulator values mean, or for an anatomy fact worth
              remembering.
            </p>
            <div className="chat-suggestions">{suggestionButtons}</div>
          </div>
        )}

        <div className="chat-messages">
          {messages.map((message) =>
            message.role === 'user' ? (
              <div key={message.id} className="chat-row chat-row--user">
                <div className="chat-bubble chat-bubble--user">{message.content}</div>
              </div>
            ) : (
              renderAssistantBody(message, message.id)
            ),
          )}

          {waiting && (
            <div className="chat-row chat-row--assistant">
              <div className="chat-row__avatar" aria-hidden="true">
                <Sparkles size={13} />
              </div>
              <div className="chat-bubble chat-bubble--assistant chat-typing" role="status" aria-label="Assistant is thinking">
                <span className="chat-typing__dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </span>
                <span className="chat-typing__label">
                  {offlineActive ? 'Checking the atlas notes…' : 'Thinking about your question…'}
                </span>
              </div>
            </div>
          )}

          {streaming &&
            renderAssistantBody(
              {
                id: 'streaming',
                role: 'assistant',
                content: runtime.text,
                createdAt: Date.now(),
                source: runtime.mode === 'offline-guide' ? 'offline' : 'model',
              },
              'streaming-message',
              true,
            )}

          {hasError && runtime.error && (
            <div className="chat-row chat-row--assistant">
              <div className="chat-row__avatar chat-row__avatar--error" aria-hidden="true">
                <AlertCircle size={13} />
              </div>
              <div className="chat-bubble chat-bubble--error" role="alert">
                <div className="chat-bubble__meta">
                  <span>Message not delivered</span>
                </div>
                <p className="chat-error__text">{runtime.error.message}</p>
                {runtime.error.retryText && (
                  <div className="chat-error__actions">
                    <button type="button" className="chat-retry" onClick={retry}>
                      <RefreshCw size={12} />
                      Retry question
                    </button>
                    <span className="chat-error__hint">Your question is saved above.</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      <form
        className="chat-composer"
        onSubmit={(event) => {
          event.preventDefault()
          submit()
        }}
      >
        <div className="chat-input-wrap">
          <textarea
            ref={textareaRef}
            className="chat-input"
            rows={1}
            value={input}
            maxLength={MAX_INPUT}
            placeholder={isBusy ? 'Waiting for the assistant…' : `Ask about the ${organ.name.toLowerCase()}…`}
            aria-label={`Message the ${organ.name} guide`}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isBusy}
          />
          <button
            type="submit"
            className="chat-send"
            disabled={isBusy || input.trim().length === 0}
            aria-label="Send message"
            title="Send message (Enter)"
          >
            {isBusy ? <span className="chat-send__spinner" aria-hidden="true" /> : <ArrowUp size={17} />}
          </button>
        </div>
        <div className="chat-composer__meta">
          <span className="chat-disclaimer">
            <ShieldCheck size={11} aria-hidden="true" />
            {CHAT_DISCLAIMER}
          </span>
          {input.length > 800 && (
            <span className={cn('chat-counter mono', input.length >= MAX_INPUT && 'is-full')}>
              {input.length}/{MAX_INPUT}
            </span>
          )}
        </div>
      </form>
    </section>
  )
}

import { create } from 'zustand'
import {
  INITIAL_ZOOM,
  LAYER_BY_ID,
  MAX_ZOOM,
  MIN_ZOOM,
  layerForZoom,
} from '../data/anatomy'
import {
  ORGAN_BY_ID,
  ORGAN_IDS,
  getDefaultOrganParams,
  getParamDefinition,
  getAllDefaultParams,
  isOrganId,
} from '../data/organs'
import { getSubregion } from '../data/subregions'
import type {
  AnatomicalLayerId,
  AppMode,
  BodySex,
  ChatMessage,
  OrganId,
  QualityPreference,
  QualityTier,
  SelectedSection,
  TransitionDirection,
  ZoomSource,
} from '../types/anatomy'
import { clamp, clamp01 } from '../utils/animations'
import { logEvent, logWarn } from '../utils/logger'
import { detectQualityTier, QUALITY_SETTINGS, resolveQuality } from '../utils/performance'

export const CHAT_STORAGE_PREFIX = 'chat:'
export const BODY_SEX_STORAGE_KEY = 'atlas:body-sex:v1'

export interface TransitionState {
  id: string
  direction: TransitionDirection
  organId: OrganId
  progress: number
}

export interface OverlayState {
  vessels: boolean
  nerves: boolean
}

export interface AnatomyState {
  // ---- Required state machine fields ----
  mode: AppMode
  /** Active body model. Switching bodies exits any organ focus immediately. */
  bodySex: BodySex
  selectedOrganId: OrganId | null
  /** Section of an organ opened from a glowing label or the sections list. */
  selectedSection: SelectedSection | null
  zoomLevel: number
  chatHistories: Record<OrganId, ChatMessage[]>
  organParams: Record<OrganId, Record<string, number>>
  transitionProgress: number
  activeLayer: AnatomicalLayerId

  // ---- Supporting state (all mutated through actions below) ----
  transition: TransitionState | null
  hoveredOrganId: OrganId | null
  zoomSource: ZoomSource
  overlays: OverlayState
  qualityPreference: QualityPreference
  detectedQuality: QualityTier
  quality: QualityTier
  motionActive: boolean
  cameraDistance: number
  fps: number
  modelsLoaded: number
  mobileSheetOpen: boolean
  cameraResetNonce: number

  // ---- Required actions ----
  setBodySex: (sex: BodySex) => void
  setZoomLevel: (zoom: number, source?: ZoomSource) => void
  setActiveLayer: (layer: AnatomicalLayerId) => void
  selectOrgan: (organId: OrganId) => void
  beginTransition: (direction: TransitionDirection, organId?: OrganId) => void
  completeTransition: (transitionId: string) => void
  exitOrganFocus: () => void
  updateOrganParam: (organId: OrganId, paramId: string, value: number) => void
  resetOrganParams: (organId: OrganId) => void
  addChatMessage: (organId: OrganId, message: ChatMessage) => void
  clearOrganChat: (organId: OrganId) => void
  restoreChatHistory: (organId: OrganId) => void

  // ---- Supporting actions ----
  /** Switch to another structure while focus UI is open (for related models). */
  focusOrganInPlace: (organId: OrganId) => void
  /** Open the description of one organ section. */
  selectSection: (organId: OrganId, sectionId: string) => void
  clearSection: () => void
  syncZoomFromCamera: (zoom: number) => void
  setTransitionProgress: (transitionId: string, progress: number) => void
  setHoveredOrgan: (organId: OrganId | null) => void
  setOverlay: (overlay: keyof OverlayState, enabled: boolean) => void
  setQualityPreference: (preference: QualityPreference) => void
  downgradeQuality: (tier: QualityTier) => void
  setMotionActive: (active: boolean) => void
  setCameraStats: (distance: number, fps: number) => void
  setModelsLoaded: (count: number) => void
  setMobileSheetOpen: (open: boolean) => void
  resetCamera: () => void
}

interface StateSnapshot {
  mode: AppMode
  selectedOrganId: OrganId | null
  zoomLevel: number
  activeLayer: AnatomicalLayerId
  transitionProgress: number
  transition: { id: string; direction: TransitionDirection; organId: OrganId; progress: number } | null
}

function stateSnapshot(state: AnatomyState): StateSnapshot {
  return {
    mode: state.mode,
    selectedOrganId: state.selectedOrganId,
    zoomLevel: state.zoomLevel,
    activeLayer: state.activeLayer,
    transitionProgress: state.transitionProgress,
    transition: state.transition ? { ...state.transition } : null,
  }
}

let transitionCounter = 0
function nextTransitionId(): string {
  transitionCounter += 1
  return `tr-${Date.now().toString(36)}-${transitionCounter}`
}

export function createMessageId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') return crypto.randomUUID()
  return `msg-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`
}

function hasLocalStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined'
}

function sanitizeStoredMessages(raw: unknown): ChatMessage[] {
  if (!Array.isArray(raw)) return []
  const messages: ChatMessage[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const candidate = item as Partial<ChatMessage>
    if (candidate.role !== 'user' && candidate.role !== 'assistant') continue
    if (typeof candidate.content !== 'string' || candidate.content.trim().length === 0) continue
    messages.push({
      id: typeof candidate.id === 'string' && candidate.id ? candidate.id : createMessageId(),
      role: candidate.role,
      content: candidate.content.slice(0, 12000),
      createdAt: typeof candidate.createdAt === 'number' ? candidate.createdAt : Date.now(),
      source: candidate.source === 'offline' || candidate.source === 'model' ? candidate.source : undefined,
    })
  }
  return messages
}

function readStoredChat(organId: OrganId): ChatMessage[] {
  if (!hasLocalStorage()) return []
  try {
    const raw = window.localStorage.getItem(`${CHAT_STORAGE_PREFIX}${organId}`)
    if (!raw) return []
    return sanitizeStoredMessages(JSON.parse(raw))
  } catch (error) {
    logWarn('Could not read stored chat history', { organId, error: String(error) })
    return []
  }
}

function writeStoredChat(organId: OrganId, messages: ChatMessage[]): void {
  if (!hasLocalStorage()) return
  try {
    if (messages.length === 0) {
      window.localStorage.removeItem(`${CHAT_STORAGE_PREFIX}${organId}`)
      return
    }
    window.localStorage.setItem(`${CHAT_STORAGE_PREFIX}${organId}`, JSON.stringify(messages))
  } catch (error) {
    logWarn('Could not save chat history to localStorage', { organId, error: String(error) })
  }
}

function loadInitialChatHistories(): Record<OrganId, ChatMessage[]> {
  return ORGAN_IDS.reduce(
    (map, organId) => {
      map[organId] = readStoredChat(organId)
      return map
    },
    {} as Record<OrganId, ChatMessage[]>,
  )
}

function readStoredBodySex(): BodySex {
  if (!hasLocalStorage()) return 'male'
  try {
    const stored = window.localStorage.getItem(BODY_SEX_STORAGE_KEY)
    return stored === 'female' ? 'female' : 'male'
  } catch {
    return 'male'
  }
}

function writeStoredBodySex(sex: BodySex): void {
  if (!hasLocalStorage()) return
  try {
    window.localStorage.setItem(BODY_SEX_STORAGE_KEY, sex)
  } catch {
    /* private mode or storage disabled: the choice simply lasts for this session */
  }
}

const detectedAtBoot = detectQualityTier()
const initialQuality = resolveQuality('auto', detectedAtBoot)
const initialBodySex = readStoredBodySex()

export const useAnatomyStore = create<AnatomyState>()((set, get) => ({
  mode: 'overview',
  bodySex: initialBodySex,
  selectedOrganId: null,
  selectedSection: null,
  zoomLevel: INITIAL_ZOOM,
  chatHistories: loadInitialChatHistories(),
  organParams: getAllDefaultParams(),
  transitionProgress: 0,
  activeLayer: layerForZoom(INITIAL_ZOOM),

  transition: null,
  hoveredOrganId: null,
  zoomSource: 'programmatic',
  overlays: {
    vessels: QUALITY_SETTINGS[initialQuality].allowOverlays,
    nerves: initialQuality === 'high',
  },
  qualityPreference: 'auto',
  detectedQuality: detectedAtBoot,
  quality: initialQuality,
  motionActive: true,
  cameraDistance: 0,
  fps: 60,
  modelsLoaded: 0,
  mobileSheetOpen: false,
  cameraResetNonce: 0,

  setBodySex: (sex) => {
    const state = get()
    if (sex !== 'male' && sex !== 'female') {
      logWarn('setBodySex ignored: invalid body sex', { sex })
      return
    }
    if (state.bodySex === sex) return
    if (state.mode === 'transitioning') {
      logWarn('setBodySex ignored: wait for the current transition to finish', { sex, mode: state.mode })
      return
    }
    const previous = { bodySex: state.bodySex, mode: state.mode, selectedOrganId: state.selectedOrganId }
    // Switching bodies ends any focus session at once so the next body never
    // shows a structure that belongs to the other sex or a stale mesh clone.
    set({
      bodySex: sex,
      mode: 'overview',
      selectedOrganId: null,
      selectedSection: null,
      transition: null,
      transitionProgress: 0,
      hoveredOrganId: null,
      mobileSheetOpen: false,
      motionActive: true,
      cameraResetNonce: state.cameraResetNonce + 1,
    })
    writeStoredBodySex(sex)
    logEvent('body.switch', {
      previous,
      next: { bodySex: sex, mode: 'overview', selectedOrganId: null },
    })
  },

  focusOrganInPlace: (organId) => {
    if (!isOrganId(organId)) {
      logWarn('focusOrganInPlace ignored: invalid organ id', { organId })
      return
    }
    const state = get()
    if (state.mode === 'organ_focus' && state.selectedOrganId !== null) {
      if (state.selectedOrganId === organId) return
      const previous = { selectedOrganId: state.selectedOrganId }
      set({
        selectedOrganId: organId,
        selectedSection: state.selectedSection?.organId === organId ? state.selectedSection : null,
        hoveredOrganId: null,
        mobileSheetOpen: false,
        motionActive: true,
      })
      logEvent('organ.switch', { previous, next: { selectedOrganId: organId } })
      return
    }
    get().selectOrgan(organId)
  },

  selectSection: (organId, sectionId) => {
    if (!isOrganId(organId)) {
      logWarn('selectSection ignored: invalid organ id', { organId, sectionId })
      return
    }
    const state = get()
    const section = getSubregion(organId, sectionId, state.bodySex)
    if (!section) {
      logWarn('selectSection ignored: unknown section for this body', { organId, sectionId, bodySex: state.bodySex })
      return
    }
    if (state.selectedSection?.organId === organId && state.selectedSection.sectionId === sectionId) return
    set({ selectedSection: { organId, sectionId } })
    logEvent('section.select', { organId, sectionId })
  },

  clearSection: () => {
    if (!get().selectedSection) return
    set({ selectedSection: null })
  },

  setZoomLevel: (zoom, source = 'ui') => {
    const state = get()
    if (state.mode === 'transitioning') return
    // The overview zoom state is frozen while an organ is in focus; focus zoom
    // belongs to the independent focus camera controls.
    if (state.mode === 'organ_focus') return
    if (!Number.isFinite(zoom)) {
      logWarn('setZoomLevel ignored: non-finite zoom value', { zoom })
      return
    }
    const nextZoom = clamp(Math.round(zoom * 1000) / 1000, MIN_ZOOM, MAX_ZOOM)
    const previousZoom = state.zoomLevel
    if (Math.abs(nextZoom - previousZoom) < 0.0005 && source !== 'programmatic') return

    const nextLayer = layerForZoom(nextZoom)
    const layerChanged = nextLayer !== state.activeLayer

    set({
      zoomLevel: nextZoom,
      activeLayer: nextLayer,
      zoomSource: source,
      motionActive: true,
    })

    if (layerChanged) {
      logEvent('layer.change', {
        previous: { zoomLevel: previousZoom, activeLayer: state.activeLayer },
        next: { zoomLevel: nextZoom, activeLayer: nextLayer },
        source,
      })
    }
  },

  syncZoomFromCamera: (zoom) => {
    get().setZoomLevel(zoom, 'camera')
  },

  setActiveLayer: (layer) => {
    const state = get()
    const definition = LAYER_BY_ID[layer]
    if (!definition) {
      logWarn('setActiveLayer ignored: unknown layer', { layer })
      return
    }
    if (state.mode !== 'overview') {
      logWarn('setActiveLayer ignored: layer controls are only active in overview', {
        layer,
        mode: state.mode,
      })
      return
    }
    const previous = stateSnapshot(state)
    const targetZoom = definition.depth
    set({
      activeLayer: layer,
      zoomLevel: targetZoom,
      zoomSource: 'ui',
      motionActive: true,
    })
    logEvent('layer.select', {
      layer,
      previous: { zoomLevel: previous.zoomLevel, activeLayer: previous.activeLayer },
      next: { zoomLevel: targetZoom, activeLayer: layer, depth: definition.depth },
    })
  },

  selectOrgan: (organId) => {
    if (!isOrganId(organId)) {
      logWarn('selectOrgan ignored: invalid organ id', { organId })
      return
    }
    const state = get()
    if (state.mode === 'transitioning') {
      logWarn('selectOrgan ignored: a transition is already in progress', {
        requested: organId,
        current: state.transition?.organId,
      })
      return
    }
    if (state.mode === 'organ_focus') {
      logWarn('selectOrgan ignored: already focused on an organ', {
        requested: organId,
        current: state.selectedOrganId,
      })
      return
    }
    set({
      selectedOrganId: organId,
      // Keep a matching section open so the focus view can highlight that part.
      selectedSection: state.selectedSection?.organId === organId ? state.selectedSection : null,
      hoveredOrganId: null,
    })
    get().beginTransition('enter', organId)
  },

  beginTransition: (direction, organId) => {
    const state = get()
    if (direction === 'enter') {
      if (state.mode === 'transitioning') {
        logWarn('beginTransition(enter) ignored: transition already in progress', {
          requested: organId ?? state.selectedOrganId,
          current: state.transition?.organId,
        })
        return
      }
      const targetId = organId ?? state.selectedOrganId
      if (!targetId || !isOrganId(targetId)) {
        logWarn('beginTransition(enter) ignored: invalid or missing organ id', {
          organId: targetId,
        })
        return
      }
      const transition: TransitionState = {
        id: nextTransitionId(),
        direction: 'enter',
        organId: targetId,
        progress: 0,
      }
      const previous = stateSnapshot(state)
      set({
        selectedOrganId: targetId,
        mode: 'transitioning',
        transition,
        transitionProgress: 0,
        hoveredOrganId: null,
        mobileSheetOpen: false,
        motionActive: true,
      })
      logEvent('transition.begin', {
        transitionId: transition.id,
        direction,
        organId: targetId,
        previous,
        next: stateSnapshot(get()),
      })
      return
    }

    // direction === 'exit'
    if (state.mode !== 'organ_focus' || !state.selectedOrganId) {
      if (!(state.mode === 'transitioning' && state.transition?.direction === 'exit')) {
        logWarn('beginTransition(exit) ignored: no organ is in focus', { mode: state.mode })
      }
      return
    }
    const transition: TransitionState = {
      id: nextTransitionId(),
      direction: 'exit',
      organId: state.selectedOrganId,
      progress: 0,
    }
    const previous = stateSnapshot(state)
    set({
      mode: 'transitioning',
      transition,
      transitionProgress: 0,
      hoveredOrganId: null,
      motionActive: true,
    })
    logEvent('transition.begin', {
      transitionId: transition.id,
      direction: 'exit',
      organId: state.selectedOrganId,
      previous,
      next: stateSnapshot(get()),
    })
  },

  setTransitionProgress: (transitionId, progress) => {
    const state = get()
    const transition = state.transition
    if (!transition || transition.id !== transitionId) return
    const nextProgress = clamp01(progress)
    set({
      transitionProgress: nextProgress,
      transition: { ...transition, progress: nextProgress },
      motionActive: true,
    })
  },

  completeTransition: (transitionId) => {
    const state = get()
    const transition = state.transition
    if (!transition || transition.id !== transitionId) {
      logWarn('completeTransition ignored: stale transition callback', {
        received: transitionId,
        current: transition?.id ?? null,
      })
      return
    }
    const previous = stateSnapshot(state)
    if (transition.direction === 'enter') {
      set({
        mode: 'organ_focus',
        transition: null,
        transitionProgress: 1,
        motionActive: true,
      })
      logEvent('transition.complete', {
        transitionId,
        direction: 'enter',
        organId: transition.organId,
        previous,
        next: stateSnapshot(get()),
      })
      return
    }
    set({
      mode: 'overview',
      selectedOrganId: null,
      selectedSection: null,
      transition: null,
      transitionProgress: 0,
      hoveredOrganId: null,
      mobileSheetOpen: false,
      motionActive: true,
    })
    logEvent('transition.complete', {
      transitionId,
      direction: 'exit',
      organId: transition.organId,
      previous,
      next: stateSnapshot(get()),
    })
  },

  exitOrganFocus: () => {
    const state = get()
    if (state.mode !== 'organ_focus') {
      // Covers repeated background clicks, Escape presses and clicks while an
      // exit is already running.
      if (!(state.mode === 'transitioning' && state.transition?.direction === 'exit')) {
        logWarn('exitOrganFocus ignored: not in organ focus mode', { mode: state.mode })
      }
      return
    }
    get().beginTransition('exit')
  },

  updateOrganParam: (organId, paramId, value) => {
    if (!isOrganId(organId)) {
      logWarn('updateOrganParam ignored: invalid organ id', { organId, paramId })
      return
    }
    const definition = getParamDefinition(organId, paramId)
    if (!definition) {
      logWarn('updateOrganParam ignored: invalid parameter id', { organId, paramId })
      return
    }
    if (!Number.isFinite(value)) {
      logWarn('updateOrganParam ignored: non-finite value', { organId, paramId, value })
      return
    }
    const state = get()
    const current = state.organParams[organId] ?? getDefaultOrganParams(organId)
    const clamped = clamp(value, definition.min, definition.max)
    const steps = Math.round((clamped - definition.min) / definition.step)
    const snapped = Number(clamp(definition.min + steps * definition.step, definition.min, definition.max).toFixed(6))
    if (current[paramId] === snapped) return
    set({
      organParams: {
        ...state.organParams,
        [organId]: { ...current, [paramId]: snapped },
      },
    })
  },

  resetOrganParams: (organId) => {
    if (!isOrganId(organId)) {
      logWarn('resetOrganParams ignored: invalid organ id', { organId })
      return
    }
    const state = get()
    const previous = state.organParams[organId] ?? getDefaultOrganParams(organId)
    const defaults = getDefaultOrganParams(organId)
    set({
      organParams: { ...state.organParams, [organId]: defaults },
    })
    logEvent('params.reset', {
      organId,
      previous,
      next: defaults,
    })
  },

  addChatMessage: (organId, message) => {
    if (!isOrganId(organId)) {
      logWarn('addChatMessage ignored: invalid organ id', { organId })
      return
    }
    const state = get()
    const existing = state.chatHistories[organId] ?? []
    const complete: ChatMessage = {
      ...message,
      id: message.id || createMessageId(),
      createdAt: message.createdAt || Date.now(),
    }
    const next = [...existing, complete]
    writeStoredChat(organId, next)
    set({ chatHistories: { ...state.chatHistories, [organId]: next } })
  },

  clearOrganChat: (organId) => {
    if (!isOrganId(organId)) {
      logWarn('clearOrganChat ignored: invalid organ id', { organId })
      return
    }
    const state = get()
    const previousCount = (state.chatHistories[organId] ?? []).length
    writeStoredChat(organId, [])
    set({ chatHistories: { ...state.chatHistories, [organId]: [] } })
    logEvent('chat.clear', {
      organId,
      previous: { messageCount: previousCount },
      next: { messageCount: 0 },
    })
  },

  restoreChatHistory: (organId) => {
    if (!isOrganId(organId)) {
      logWarn('restoreChatHistory ignored: invalid organ id', { organId })
      return
    }
    const stored = readStoredChat(organId)
    const state = get()
    const existing = state.chatHistories[organId] ?? []
    const same =
      stored.length === existing.length &&
      stored.every(
        (message, index) =>
          message.id === existing[index]?.id &&
          message.content === existing[index]?.content &&
          message.role === existing[index]?.role,
      )
    if (same) return
    set({ chatHistories: { ...state.chatHistories, [organId]: stored } })
    logEvent('chat.restore', {
      organId,
      previous: { messageCount: existing.length },
      next: { messageCount: stored.length },
    })
  },

  setHoveredOrgan: (organId) => {
    if (organId !== null && !isOrganId(organId)) {
      logWarn('setHoveredOrgan ignored: invalid organ id', { organId })
      return
    }
    if (get().hoveredOrganId === organId) return
    set({ hoveredOrganId: organId })
  },

  setOverlay: (overlay, enabled) => {
    const state = get()
    if (state.overlays[overlay] === enabled) return
    const next = { ...state.overlays, [overlay]: enabled }
    set({ overlays: next, motionActive: true })
    logEvent('overlay.change', {
      previous: { overlay, enabled: state.overlays[overlay] },
      next: { overlay, enabled },
    })
  },

  setQualityPreference: (preference) => {
    const state = get()
    const nextQuality = resolveQuality(preference, state.detectedQuality)
    if (state.qualityPreference === preference && state.quality === nextQuality) return
    set({ qualityPreference: preference, quality: nextQuality, motionActive: true })
    logEvent('quality.change', {
      previous: { preference: state.qualityPreference, quality: state.quality },
      next: { preference, quality: nextQuality },
    })
  },

  downgradeQuality: (tier) => {
    const state = get()
    if (state.qualityPreference !== 'auto') return
    const order: QualityTier[] = ['low', 'medium', 'high']
    if (order.indexOf(tier) >= order.indexOf(state.quality)) return
    set({ quality: tier })
    logEvent('quality.autoDowngrade', {
      previous: { quality: state.quality },
      next: { quality: tier },
      reason: 'Sustained low frame rate while quality preference is auto',
    })
  },

  setMotionActive: (active) => {
    if (get().motionActive === active) return
    set({ motionActive: active })
  },

  setCameraStats: (distance, fps) => {
    const state = get()
    const nextDistance = Math.round(distance * 100) / 100
    if (state.cameraDistance === nextDistance && state.fps === fps) return
    set({ cameraDistance: nextDistance, fps })
  },

  setModelsLoaded: (count) => {
    const state = get()
    if (state.modelsLoaded === count) return
    set({ modelsLoaded: count })
    logEvent('models.loaded', {
      previous: { modelsLoaded: state.modelsLoaded },
      next: { modelsLoaded: count },
    })
  },

  setMobileSheetOpen: (open) => {
    if (get().mobileSheetOpen === open) return
    set({ mobileSheetOpen: open, motionActive: true })
  },

  resetCamera: () => {
    const state = get()
    if (state.mode === 'transitioning') return
    const nextNonce = state.cameraResetNonce + 1
    set({ cameraResetNonce: nextNonce, motionActive: true })
    logEvent('camera.reset', {
      previous: { cameraResetNonce: state.cameraResetNonce, mode: state.mode },
      next: { cameraResetNonce: nextNonce, mode: state.mode },
    })
  },
}))

/** Read defaults for every organ even if definitions change later. */
export const DEFAULT_ORGAN_PARAMS = getAllDefaultParams()

export function organDisplayName(organId: OrganId): string {
  return ORGAN_BY_ID[organId]?.name ?? organId
}

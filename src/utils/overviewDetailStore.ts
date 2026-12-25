import { create } from 'zustand'
import type { OrganId } from '../types/anatomy'

/**
 * Structures that reuse the detailed model (and the coarse body meshes) of
 * another structure. Selecting one of their sections spotlights their part in
 * the owner's model.
 */
export const DETAIL_MODEL_OWNER: Partial<Record<OrganId, OrganId>> = {
  colon: 'large_intestine',
  cervix: 'uterus',
}

/** The organ whose detailed model contains the given organ. */
export function detailModelOwner(organId: OrganId): OrganId {
  return DETAIL_MODEL_OWNER[organId] ?? organId
}

interface OverviewDetailState {
  /** Organs currently drawn with their detailed model in the full-body view. */
  active: OrganId[]
  setActive: (organId: OrganId, active: boolean) => void
}

/**
 * Tiny store shared by the overview scene parts: the detailed organ models
 * publish which organs they currently draw, so the coarse body organ meshes
 * can hide and the coarse section spotlight can step aside.
 */
export const useOverviewDetailStore = create<OverviewDetailState>((set, get) => ({
  active: [],
  setActive: (organId, active) => {
    const current = get().active
    const has = current.includes(organId)
    if (has === active) return
    set({ active: active ? [...current, organId] : current.filter((id) => id !== organId) })
  },
}))

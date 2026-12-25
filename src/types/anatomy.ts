/** Every organ or structure in ATLAS is addressed by a stable string id. */
export type OrganId = string

export type AppMode = 'overview' | 'transitioning' | 'organ_focus'

export type TransitionDirection = 'enter' | 'exit'

export type BodySex = 'male' | 'female'

export type OrganSex = 'all' | BodySex

export type AnatomicalLayerId = 'skin' | 'muscular' | 'skeletal' | 'organs'

export type QualityTier = 'high' | 'medium' | 'low'

export type QualityPreference = 'auto' | QualityTier

export type ZoomSource = 'ui' | 'camera' | 'programmatic'

export type SystemId =
  | 'cardiovascular'
  | 'respiratory'
  | 'nervous'
  | 'digestive'
  | 'urinary'
  | 'endocrine'
  | 'reproductive'
  | 'lymphatic'
  | 'musculoskeletal'
  | 'sensory'
  | 'integumentary'
  | 'connective'

export type TissueTone = 'organ' | 'bone' | 'muscle' | 'skin' | 'vessel' | 'nerve'

/** Body-layer systems that a structure can borrow meshes from. */
export type OrganSourceSystem = 'skin' | 'skeleton' | 'muscles' | 'vessels' | 'nerves'

export interface OrganParameter {
  id: string
  label: string
  description: string
  unit: string
  min: number
  max: number
  step: number
  defaultValue: number
  decimals: number
  /** Short educational reading of the current slider value. */
  interpret: (value: number) => string
}

export interface DerivedMetric {
  id: string
  label: string
  unit: string
  decimals: number
  formula: string
  description: string
  compute: (params: Record<string, number>) => number
  interpret: (value: number, params: Record<string, number>) => string
}

export interface OrganFact {
  text: string
  sourceLabel: string
  sourceUrl: string
}

/** Depth tier of an organ section: 0 = major region, 1 = finer region, 2 = deepest detail. */
export type SubregionTier = 0 | 1 | 2

/**
 * A named section of an organ (for example the cerebellum or a heart valve).
 * Sections are shown as glowing labels when the learner zooms close to the
 * whole organ, and can be selected to read a description and highlight the
 * matching part of a focus model.
 */
export interface OrganSubregion {
  id: string
  name: string
  description: string
  /**
   * Glowing-dot anchor in organ-normalised units (bounding-sphere radius = 1).
   * x+ = viewer right, y+ = up, z+ = toward the viewer.
   */
  anchor: [number, number, number]
  /** Reveal tier: 0 appears first, then 1, then 2 at the deepest zoom. */
  tier: SubregionTier
  /** Preferred label side in the full-body view. */
  side: 'left' | 'right'
  /** Optional source key from SRC; defaults to the organ-level section source. */
  source?: string
  /** Name fragments (regular expressions) that match this part in a 3D model. */
  match?: string[]
  /** Name fragments (regular expressions) that must NOT match, even if `match` does. */
  exclude?: string[]
  /**
   * True when the part is not represented by the organ's 3D model at all (for
   * example the lingual tonsil in the palatine tonsil model). Such a section
   * shows its description only and leaves the model unchanged.
   */
  outsideModel?: boolean
  /**
   * Optional extra glow anchors for a section that appears in more than one
   * place (for example the medial meniscus of both knees). When present, these
   * replace `anchor` for the fallback glow.
   */
  anchors?: [number, number, number][]
  /**
   * Radius of the fallback glow patch in organ-normalised units (bounding
   * sphere radius = 1). Used when no mesh matches the section by name. The
   * default depends on the reveal tier.
   */
  region?: number
  /** Present when the section exists on only one body. */
  sex?: BodySex
}

export interface OrganDefinition {
  id: OrganId
  name: string
  /** Shorter label for tight spaces (markers, chips). */
  shortName?: string
  aliases?: string[]
  /** Bodies in which this structure is shown. */
  sex: OrganSex
  /** Catalog keys of body meshes that belong to this structure (for composites). */
  meshNames: string[]
  /** Optional whole body layers used by tissue-level entries (skeleton, muscles, …). */
  sourceSystems?: OrganSourceSystem[]
  /** Optional lazy-loaded high-detail GLB(s) shared by both bodies. */
  detailModelPaths: string[]
  /** Sex-specific high-detail GLBs; overrides detailModelPaths when present. */
  detailModelPathsBySex?: Partial<Record<BodySex, string[]>>
  system: SystemId
  systemLabel: string
  accentColor: string
  /** Optional base colour for the 3D tissue material. */
  baseColor?: string
  /** Tissue tone used for the focus material and fallbacks (defaults to organ). */
  tissueTone?: TissueTone
  tagline: string
  description: string
  /** Note about the 3D model or, when absent, how the structure is represented. */
  detailNote: string
  /** Related structure with a 3D model (shown on structures without their own mesh). */
  relatedOrganId?: OrganId
  funFacts: OrganFact[]
  params: OrganParameter[]
  derivedMetrics: DerivedMetric[]
  suggestedQuestions: string[]
  systemPrompt: string
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  createdAt: number
  source?: 'model' | 'offline'
}

export interface ChatHistoryItem {
  role: 'user' | 'assistant'
  content: string
}

export interface ChatRequestBody {
  organId: OrganId
  systemPrompt: string
  parameters: Record<string, number>
  history: ChatHistoryItem[]
  message: string
}

export interface LayerDefinition {
  id: AnatomicalLayerId
  label: string
  shortLabel: string
  depth: number
  range: [number, number]
  accent: string
  description: string
}

export interface LayerOpacities {
  skin: number
  muscles: number
  skeleton: number
  organs: number
  vessels: number
  nerves: number
}

export interface OrganRuntimeSnapshot {
  organId: OrganId
  center: [number, number, number]
  radius: number
}

export interface PreparedOrganDetail {
  organId: OrganId
  group: import('three').Group
  radius: number
  center: [number, number, number]
  triangles: number
  source: string
}

export interface SelectedSection {
  organId: OrganId
  sectionId: string
}

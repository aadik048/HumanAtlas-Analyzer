import { MAX_ZOOM, zoomForOverviewDistance } from './anatomy'
import { SRC, type SourceKey } from './structureHelpers'
import { SECTIONS_A } from './sectionsA'
import { SECTIONS_B } from './sectionsB'
import { SECTIONS_C } from './sectionsC'
import { SECTIONS_D } from './sectionsD'
import { SECTIONS_E } from './sectionsE'
import { SECTIONS_F } from './sectionsF'
import { SECTIONS_G } from './sectionsG'
import { SECTIONS_H } from './sectionsH'
import type { BodySex, OrganId, OrganSubregion, SubregionTier } from '../types/anatomy'
import { clamp } from '../utils/animations'

function mergeSections(...parts: Record<string, OrganSubregion[]>[]): Record<string, OrganSubregion[]> {
  const merged: Record<string, OrganSubregion[]> = {}
  for (const part of parts) {
    for (const [organId, list] of Object.entries(part)) {
      merged[organId] = merged[organId] ? [...merged[organId], ...list] : [...list]
    }
  }
  return merged
}

/** Every named section for every organ, keyed by organ id. */
export const SUBREGIONS: Record<string, OrganSubregion[]> = mergeSections(
  SECTIONS_A,
  SECTIONS_B,
  SECTIONS_C,
  SECTIONS_D,
  SECTIONS_E,
  SECTIONS_F,
  SECTIONS_G,
  SECTIONS_H,
)

/** Default public source for the sections of an organ. */
export const SUBREGION_SOURCE: Partial<Record<OrganId, SourceKey>> = {
  brain: 'nindsBrain',
  cerebellum: 'nindsBrain',
  hypothalamus: 'nindsBrain',
  brainstem: 'nindsBrain',
  spinal_cord: 'nindsBrain',
  pituitary_gland: 'medPituitary',
  pineal_gland: 'medEndocrine',
  heart: 'nhlbiHeart',
  lungs: 'nhlbiLungs',
  bronchi: 'nhlbiLungs',
  trachea: 'nhlbiLungs',
  larynx: 'medVoice',
  pharynx: 'medVoice',
  nose: 'medSmell',
  nasal_cavity: 'medSmell',
  olfactory_epithelium: 'medSmell',
  ears: 'medHearing',
  vestibular_system: 'medBalance',
  eyes: 'medEyes',
  liver: 'niddkDigestive',
  gallbladder: 'niddkDigestive',
  pancreas: 'niddkDigestive',
  stomach: 'ncbiStomach',
  small_intestine: 'niddkDigestive',
  large_intestine: 'niddkDigestive',
  colon: 'niddkDigestive',
  rectum: 'niddkDigestive',
  anus: 'niddkDigestive',
  appendix: 'niddkDigestive',
  esophagus: 'niddkDigestive',
  mouth: 'niddkDigestive',
  teeth: 'medDental',
  tongue: 'niddkDigestive',
  salivary_glands: 'niddkDigestive',
  diaphragm: 'nhlbiBreathing',
  mesentery: 'lancetMesentery',
  interstitium: 'natureInterstitium',
  kidneys: 'niddkKidneys',
  ureters: 'niddkUrinary',
  bladder: 'niddkUrinary',
  urethra: 'niddkUrinary',
  adrenal_glands: 'medAdrenal',
  thyroid: 'medThyroid',
  parathyroid_glands: 'medParathyroid',
  prostate: 'medProstate',
  testes: 'medTesticular',
  penis: 'medMale',
  scrotum: 'medMale',
  vas_deferens: 'medMale',
  seminal_vesicles: 'medMale',
  bulbourethral_glands: 'medMale',
  uterus: 'medFemale',
  cervix: 'medCervical',
  fallopian_tubes: 'medFemale',
  ovaries: 'medOvarian',
  vagina: 'medVaginal',
  vulva: 'medFemale',
  clitoris: 'medFemale',
  mammary_glands: 'medFemale',
  placenta: 'medPregnancy',
  spleen: 'medLymphatic',
  thymus: 'medImmune',
  tonsils: 'medTonsillitis',
  lymph_nodes: 'cancerLymphoma',
  lymphatic_vessels: 'cancerLymphedema',
  thoracic_duct: 'cancerLymphedema',
  joints: 'medBones',
  skin: 'medSkin',
  hair_follicles: 'medSkin',
  nails: 'medSkin',
  subcutaneous_tissue: 'medSkin',
}

/**
 * Organs whose sections are shown only in the info panel, not as dots in the
 * full-body view: whole-body layers, list-only structures and large flat
 * sheets where a per-section anchor would be misleading.
 */
export const SUBREGION_MARKER_EXCLUDED: OrganId[] = [
  'spinal_cord',
  'skin',
  'subcutaneous_tissue',
  'teeth',
  'diaphragm',
  'mouth',
  'skeletal_muscles',
  'bones',
  'ligaments',
  'tendons',
  'skeleton',
  'arteries',
  'veins',
  'nerves',
  'capillaries',
  'interstitium',
  'bone_marrow',
  'lymphatic_vessels',
  'mesentery',
  // Alias entries whose structure already appears under its main organ.
  'colon',
  'genitals',
]

export function getSubregions(organId: OrganId): OrganSubregion[] {
  return SUBREGIONS[organId] ?? []
}

export function getSubregionsForSex(organId: OrganId, sex: BodySex): OrganSubregion[] {
  const list = SUBREGIONS[organId]
  if (!list) return []
  return list.filter((section) => !section.sex || section.sex === sex)
}

export function getSubregion(organId: OrganId, sectionId: string, sex?: BodySex): OrganSubregion | undefined {
  const list = SUBREGIONS[organId]
  if (!list) return undefined
  return list.find((section) => section.id === sectionId && (!sex || !section.sex || section.sex === sex))
}

export function getSubregionSource(organId: OrganId, section: OrganSubregion): { label: string; url: string } {
  let key: SourceKey | undefined
  if (section.source && section.source in SRC) key = section.source as SourceKey
  if (!key) key = SUBREGION_SOURCE[organId]
  if (!key && organId === 'genitals') key = section.sex === 'female' ? 'medFemale' : 'medMale'
  const entry = SRC[key ?? 'niddkDigestive'] ?? SRC.niddkDigestive
  return { label: entry.label, url: entry.url }
}

/**
 * Zoom level at which an organ's sections begin to appear in the full-body
 * view. It depends on how large the organ looks on screen: big organs such as
 * the brain and lungs reveal themselves as soon as the camera is close, while
 * small ones wait until the camera is much nearer.
 */
export function sectionRevealZoom(radius: number): number {
  return clamp(zoomForOverviewDistance(radius * 9), 1.35, 2.85)
}

/**
 * Zoom level at which a section tier appears. Tier 0 is the major regions,
 * tier 1 the finer regions and tier 2 the deepest detail. Each tier fills an
 * equal share of the remaining zoom range after the organ's reveal zoom so
 * later tiers always have room to appear.
 */
export function sectionTierMinZoom(radius: number, tier: SubregionTier): number {
  const reveal = sectionRevealZoom(radius)
  const span = Math.max(0.2, MAX_ZOOM - 0.06 - reveal)
  const fraction = tier === 0 ? 0 : tier === 1 ? 0.38 : 0.72
  return reveal + fraction * span
}

import type {
  BodySex,
  OrganDefinition,
  OrganFact,
  OrganSex,
  OrganSourceSystem,
  SystemId,
  TissueTone,
} from '../types/anatomy'
import { buildPrompt } from './prompt'

export const SYSTEM_META: Record<SystemId, { label: string; accent: string }> = {
  cardiovascular: { label: 'Cardiovascular', accent: '#D45A5A' },
  respiratory: { label: 'Respiratory', accent: '#5EBAD8' },
  nervous: { label: 'Nervous', accent: '#9D8AEB' },
  digestive: { label: 'Digestive', accent: '#E2A554' },
  urinary: { label: 'Urinary', accent: '#DDA05F' },
  endocrine: { label: 'Endocrine', accent: '#D6A35C' },
  reproductive: { label: 'Reproductive', accent: '#DB86A0' },
  lymphatic: { label: 'Lymphatic & immune', accent: '#6FBA93' },
  musculoskeletal: { label: 'Musculoskeletal', accent: '#C4B199' },
  sensory: { label: 'Sensory', accent: '#78B5DE' },
  integumentary: { label: 'Integumentary', accent: '#D79B7C' },
  connective: { label: 'Connective tissue', accent: '#9AA9BD' },
}

/** Reusable, verified public sources for the structure library. */
export const SRC = {
  niddkDigestive: {
    label: 'NIDDK — Your Digestive System & How It Works',
    url: 'https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works',
  },
  niddkUrinary: {
    label: 'NIDDK — The Urinary Tract & How It Works',
    url: 'https://www.niddk.nih.gov/health-information/urologic-diseases/urinary-tract-how-it-works',
  },
  niddkKidneys: {
    label: 'NIDDK — Your Kidneys & How They Work',
    url: 'https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work',
  },
  niddkEndocrine: {
    label: 'NIDDK — Endocrine Diseases',
    url: 'https://www.niddk.nih.gov/health-information/endocrine-diseases',
  },
  nhlbiHeart: {
    label: 'NHLBI — How the Heart Works',
    url: 'https://www.nhlbi.nih.gov/health/heart',
  },
  nhlbiBeats: {
    label: 'NHLBI — How the Heart Beats',
    url: 'https://www.nhlbi.nih.gov/health/heart/heart-beats',
  },
  nhlbiLungs: {
    label: 'NHLBI — Your Lungs & Respiratory System',
    url: 'https://www.nhlbi.nih.gov/health/lungs',
  },
  nhlbiBreathing: {
    label: 'NHLBI — What Breathing Does for the Body',
    url: 'https://www.nhlbi.nih.gov/health/lungs/breathing-benefits',
  },
  nhlbiSleep: {
    label: 'NHLBI — Sleep',
    url: 'https://www.nhlbi.nih.gov/health/sleep',
  },
  nhlbiSleepCycle: {
    label: 'NHLBI — Sleep-Wake Cycle',
    url: 'https://www.nhlbi.nih.gov/health/sleep/sleep-wake-cycle',
  },
  nindsBrain: {
    label: 'NINDS — Brain Basics',
    url: 'https://www.ninds.nih.gov/health-information/public-education/brain-basics',
  },
  brainFacts: {
    label: 'BrainFacts.org — How Much Energy Does the Brain Use?',
    url: 'https://www.brainfacts.org/brain-anatomy-and-function/anatomy/2019/how-much-energy-does-the-brain-use-020119',
  },
  ncbiBrain: {
    label: 'InformedHealth.org (NCBI Bookshelf) — How does the brain work?',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK279302',
  },
  ncbiLungs: {
    label: 'InformedHealth.org (NCBI Bookshelf) — How do lungs work?',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK401240',
  },
  ncbiStomach: {
    label: 'InformedHealth.org (NCBI Bookshelf) — How does the stomach work?',
    url: 'https://www.ncbi.nlm.nih.gov/books/NBK279304',
  },
  alaLungs: {
    label: 'American Lung Association — How Your Lungs Work',
    url: 'https://www.lung.org/blog/how-your-lungs-work',
  },
  clevelandHeart: {
    label: 'Cleveland Clinic — Fun Facts About Your Heart',
    url: 'https://health.clevelandclinic.org/fun-facts-about-your-heart',
  },
  niamsTopics: {
    label: 'NIAMS — Health Topics (bones, joints, muscles and skin)',
    url: 'https://www.niams.nih.gov/health-topics',
  },
  niamsOsteo: {
    label: 'NIAMS — Osteoporosis',
    url: 'https://www.niams.nih.gov/health-topics/osteoporosis',
  },
  medEndocrine: {
    label: 'MedlinePlus — Endocrine System',
    url: 'https://medlineplus.gov/endocrinesystem.html',
  },
  medThyroid: {
    label: 'MedlinePlus — Thyroid Diseases',
    url: 'https://medlineplus.gov/thyroiddiseases.html',
  },
  medAdrenal: {
    label: 'MedlinePlus — Adrenal Gland Disorders',
    url: 'https://medlineplus.gov/adrenalglanddisorders.html',
  },
  medPituitary: {
    label: 'MedlinePlus — Pituitary Disorders',
    url: 'https://medlineplus.gov/pituitarydisorders.html',
  },
  medParathyroid: {
    label: 'MedlinePlus — Parathyroid Disorders',
    url: 'https://medlineplus.gov/parathyroiddisorders.html',
  },
  medFemale: {
    label: 'MedlinePlus — Female Reproductive System',
    url: 'https://medlineplus.gov/femalereproductivesystem.html',
  },
  medMale: {
    label: 'MedlinePlus — Male Reproductive System',
    url: 'https://medlineplus.gov/malereproductivesystem.html',
  },
  medLymphatic: {
    label: 'MedlinePlus — Lymphatic Diseases',
    url: 'https://medlineplus.gov/lymphaticdiseases.html',
  },
  medImmune: {
    label: 'MedlinePlus — Immune System and Disorders',
    url: 'https://medlineplus.gov/immunesystemanddisorders.html',
  },
  medBones: {
    label: 'MedlinePlus — Bones, Joints and Muscles',
    url: 'https://medlineplus.gov/bonesjointsandmuscles.html',
  },
  medSkin: {
    label: 'MedlinePlus — Skin Conditions',
    url: 'https://medlineplus.gov/skinconditions.html',
  },
  medEyes: {
    label: 'MedlinePlus — Eyes and Vision',
    url: 'https://medlineplus.gov/eyesandvision.html',
  },
  medDental: {
    label: 'MedlinePlus — Dental Health',
    url: 'https://medlineplus.gov/dentalhealth.html',
  },
  medToothDecay: {
    label: 'MedlinePlus — Tooth Decay',
    url: 'https://medlineplus.gov/toothdecay.html',
  },
  medBalance: {
    label: 'MedlinePlus — Balance Problems',
    url: 'https://medlineplus.gov/balanceproblems.html',
  },
  medSmell: {
    label: 'MedlinePlus — Taste and Smell Disorders',
    url: 'https://medlineplus.gov/tasteandsmelldisorders.html',
  },
  medHearing: {
    label: 'MedlinePlus — Hearing Disorders and Deafness',
    url: 'https://medlineplus.gov/hearingdisordersanddeafness.html',
  },
  medVoice: {
    label: 'MedlinePlus — Voice Disorders',
    url: 'https://medlineplus.gov/voicedisorders.html',
  },
  medTonsillitis: {
    label: 'MedlinePlus — Tonsillitis',
    url: 'https://medlineplus.gov/tonsillitis.html',
  },
  medCervical: {
    label: 'MedlinePlus — Cervical Cancer',
    url: 'https://medlineplus.gov/cervicalcancer.html',
  },
  medOvarian: {
    label: 'MedlinePlus — Ovarian Cancer',
    url: 'https://medlineplus.gov/ovariancancer.html',
  },
  medTesticular: {
    label: 'MedlinePlus — Testicular Cancer',
    url: 'https://medlineplus.gov/testicularcancer.html',
  },
  medProstate: {
    label: 'MedlinePlus — Prostate Cancer',
    url: 'https://medlineplus.gov/prostatecancer.html',
  },
  medVaginal: {
    label: 'MedlinePlus — Vaginal Diseases',
    url: 'https://medlineplus.gov/vaginaldiseases.html',
  },
  medPregnancy: {
    label: 'MedlinePlus — Pregnancy',
    url: 'https://medlineplus.gov/pregnancy.html',
  },
  medBirthControl: {
    label: 'MedlinePlus — Birth Control',
    url: 'https://medlineplus.gov/birthcontrol.html',
  },
  nhlbiSleepDisorders: {
    label: 'MedlinePlus — Sleep Disorders',
    url: 'https://medlineplus.gov/sleepdisorders.html',
  },
  cancerLymphedema: {
    label: 'National Cancer Institute — Lymphedema',
    url: 'https://www.cancer.gov/about-cancer/treatment/side-effects/lymphedema',
  },
  cancerLymphoma: {
    label: 'National Cancer Institute — Lymphoma',
    url: 'https://www.cancer.gov/types/lymphoma',
  },
  natureInterstitium: {
    label: 'Scientific Reports (2018) — Structure and Distribution of an Unrecognized Interstitium in Human Tissues',
    url: 'https://www.nature.com/articles/s41598-018-23062-6',
  },
  lancetMesentery: {
    label: 'The Lancet Gastroenterology & Hepatology — The mesentery: structure, function, and role in disease',
    url: 'https://www.thelancet.com/journals/langastro/article/PIIS2468-1253(16)00026-8/abstract',
  },
} as const

export type SourceKey = keyof typeof SRC

export function F(text: string, source: SourceKey): OrganFact {
  const entry = SRC[source]
  return { text, sourceLabel: entry.label, sourceUrl: entry.url }
}

export interface StructureInput {
  id: string
  name: string
  shortName?: string
  aliases?: string[]
  sex: OrganSex
  system: SystemId
  tagline: string
  description: string
  detailNote: string
  facts: OrganFact[]
  questions: string[]
  /** What the AI tutor should focus on. */
  focus: string
  meshNames?: string[]
  sourceSystems?: OrganSourceSystem[]
  detailModelPaths?: string[]
  detailModelPathsBySex?: Partial<Record<BodySex, string[]>>
  baseColor?: string
  tissueTone?: TissueTone
  relatedOrganId?: string
  accentColor?: string
}

/** Fills defaults shared by all library-only structures (no simulator params). */
export function makeStructure(input: StructureInput): OrganDefinition {
  const meta = SYSTEM_META[input.system]
  return {
    id: input.id,
    name: input.name,
    shortName: input.shortName,
    aliases: input.aliases,
    sex: input.sex,
    meshNames: input.meshNames ?? [],
    sourceSystems: input.sourceSystems,
    detailModelPaths: input.detailModelPaths ?? [],
    detailModelPathsBySex: input.detailModelPathsBySex,
    system: input.system,
    systemLabel: meta.label,
    accentColor: input.accentColor ?? meta.accent,
    baseColor: input.baseColor,
    tissueTone: input.tissueTone,
    tagline: input.tagline,
    description: input.description,
    detailNote: input.detailNote,
    relatedOrganId: input.relatedOrganId,
    funFacts: input.facts,
    params: [],
    derivedMetrics: [],
    suggestedQuestions: input.questions,
    systemPrompt: buildPrompt(
      input.name,
      input.focus,
      input.facts.map((fact) => fact.text),
      'This structure has no adjustable simulator controls. It is taught through its curated facts, its 3D model or model note, and this conversation only.',
    ),
  }
}

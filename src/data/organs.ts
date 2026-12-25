import type { BodySex, DerivedMetric, OrganDefinition, OrganFact, OrganId, OrganParameter, SystemId } from '../types/anatomy'
import catalogJson from './anatomy-catalog.json'
import { EXTRA_ORGANS_A } from './extraOrgansA'
import { EXTRA_ORGANS_B } from './extraOrgansB'
import { EXTRA_ORGANS_C } from './extraOrgansC'
import { EXTRA_ORGANS_D } from './extraOrgansD'
import { EXTRA_ORGANS_E } from './extraOrgansE'
import { buildPrompt } from './prompt'

export const SYSTEM_ACCENTS: Record<string, string> = {
  cardiovascular: '#D45A5A',
  respiratory: '#5EBAD8',
  nervous: '#9D8AEB',
  digestive: '#E2A554',
  urinary: '#DDA05F',
  skeletal: '#BFC8D6',
  muscular: '#D16A4B',
  endocrine: '#D6A35C',
  reproductive: '#DB86A0',
  lymphatic: '#6FBA93',
  musculoskeletal: '#C4B199',
  sensory: '#78B5DE',
  integumentary: '#D79B7C',
  connective: '#9AA9BD',
}

export const SIMULATION_DISCLAIMER =
  'Simplified educational model. Values are illustrative and are not medical advice.'

export const CHAT_DISCLAIMER = 'Educational information only — not medical advice.'

const heartRateParam: OrganParameter = {
  id: 'heartRate',
  label: 'Heart rate',
  description: 'How many times the heart beats each minute. At rest, a typical adult heart beats about 60–100 times per minute.',
  unit: 'bpm',
  min: 40,
  max: 200,
  step: 1,
  defaultValue: 72,
  decimals: 0,
  interpret: (value) => {
    if (value < 60) return 'Slower than a typical adult resting rate (about 60–100 bpm). Endurance athletes often have lower resting rates.'
    if (value <= 100) return 'Within the typical adult resting range of about 60–100 beats per minute.'
    if (value <= 150) return 'Faster than a typical resting rate — similar to what can happen during exercise or excitement.'
    return 'Well above a typical resting rate. In this model the pump is working very fast; real bodies vary widely.'
  },
}

const strokeVolumeParam: OrganParameter = {
  id: 'strokeVolume',
  label: 'Stroke volume',
  description: 'The volume of blood the left ventricle ejects with each beat. A typical resting value is roughly 60–100 mL.',
  unit: 'mL',
  min: 40,
  max: 120,
  step: 1,
  defaultValue: 70,
  decimals: 0,
  interpret: (value) => {
    if (value < 60) return 'A relatively small volume per beat. The heart would need more beats per minute to maintain the same output.'
    if (value <= 100) return 'Within the usual range for a resting adult (roughly 60–100 mL per beat).'
    return 'A large volume per beat, similar to what regular endurance training can produce.'
  },
}

const cardiacOutputMetric: DerivedMetric = {
  id: 'cardiacOutput',
  label: 'Cardiac output',
  unit: 'L/min',
  decimals: 1,
  formula: 'heart rate × stroke volume ÷ 1000',
  description: 'The total volume of blood pumped by one ventricle each minute.',
  compute: (p) => (p.heartRate * p.strokeVolume) / 1000,
  interpret: (value) => {
    if (value < 4) return 'Below the typical resting range for an adult (about 4–8 L/min). In this simulation the pump is moving less blood per minute.'
    if (value <= 8) return 'Within the typical resting range for an adult, roughly 4–8 litres per minute.'
    if (value <= 14) return 'Above the typical resting range. This resembles the higher output the heart produces during physical activity.'
    return 'Far above a typical resting output. In a real body this would be an extreme workload that could not be sustained for long.'
  },
}

const respiratoryRateParam: OrganParameter = {
  id: 'respiratoryRate',
  label: 'Respiratory rate',
  description: 'The number of breaths taken each minute. A typical resting adult breathes about 12–20 times per minute.',
  unit: 'breaths/min',
  min: 8,
  max: 40,
  step: 1,
  defaultValue: 14,
  decimals: 0,
  interpret: (value) => {
    if (value < 12) return 'Slower than a typical resting rate (about 12–20 breaths per minute).'
    if (value <= 20) return 'Within the typical resting range for an adult.'
    if (value <= 28) return 'Faster than resting — similar to the breathing rate during light or moderate activity.'
    return 'Rapid breathing, comparable to vigorous exercise or a strong stress response.'
  },
}

const tidalVolumeParam: OrganParameter = {
  id: 'tidalVolume',
  label: 'Tidal volume',
  description: 'The volume of air moved into or out of the lungs in one quiet breath. A typical resting value is about 500 mL.',
  unit: 'mL',
  min: 300,
  max: 1000,
  step: 10,
  defaultValue: 500,
  decimals: 0,
  interpret: (value) => {
    if (value < 450) return 'A shallower breath than the typical resting volume of about 500 mL.'
    if (value <= 600) return 'Close to the typical resting tidal volume of roughly 500 mL per breath.'
    if (value <= 800) return 'A deeper breath, like the larger volumes used during exercise.'
    return 'A very deep breath. During vigorous activity, extra muscle work helps the lungs take in larger volumes.'
  },
}

const minuteVentilationMetric: DerivedMetric = {
  id: 'minuteVentilation',
  label: 'Minute ventilation',
  unit: 'L/min',
  decimals: 1,
  formula: 'respiratory rate × tidal volume ÷ 1000',
  description: 'The total volume of air moved through the lungs each minute.',
  compute: (p) => (p.respiratoryRate * p.tidalVolume) / 1000,
  interpret: (value) => {
    if (value < 4) return 'Below the usual resting range (roughly 5–8 L/min). This model is moving less air per minute.'
    if (value <= 8.5) return 'Within the typical resting range for an adult, roughly 5–8 litres per minute.'
    if (value <= 15) return 'Above resting. This resembles the extra ventilation the body uses during light to moderate activity.'
    return 'High ventilation, similar to what happens during hard exercise, when breathing becomes both faster and deeper.'
  },
}

const brainActivityParam: OrganParameter = {
  id: 'activityLevel',
  label: 'Activity level',
  description: 'A simplified dial for how strongly neurons are signalling. In reality, brain activity is distributed across many specialised networks at once.',
  unit: '%',
  min: 0,
  max: 100,
  step: 1,
  defaultValue: 50,
  decimals: 0,
  interpret: (value) => {
    if (value < 30) return 'Quiet baseline. The simulation shows a gentle, low-frequency shimmer.'
    if (value <= 70) return 'Moderate activity. The glow and shimmer stay balanced and steady.'
    return 'High activity. The surface shimmers more brightly and slightly faster — an illustrative effect, not a measurement of real brain waves.'
  },
}

const brainActivityMetric: DerivedMetric = {
  id: 'activityIndex',
  label: 'Simulated neural activity',
  unit: '%',
  decimals: 0,
  formula: 'activity level',
  description: 'A relative index used only to drive the visual simulation.',
  compute: (p) => p.activityLevel,
  interpret: (value) => {
    if (value < 30) return 'The model is in a quiet state: dim, slow shimmer across the cortex.'
    if (value <= 70) return 'The model shows moderate signalling: a steady glow with gentle variation.'
    return 'The model shows strong signalling: brighter, faster shimmer. Real brains recruit different networks rather than simply turning up one global dial.'
  },
}

const hepaticFlowParam: OrganParameter = {
  id: 'hepaticBloodFlow',
  label: 'Hepatic blood flow',
  description: 'A simplified value for blood flowing through the liver each minute. At rest, the liver normally receives about 25% of the heart’s output.',
  unit: 'mL/min',
  min: 500,
  max: 2000,
  step: 10,
  defaultValue: 1350,
  decimals: 0,
  interpret: (value) => {
    if (value < 1000) return 'A relatively low liver blood flow for this model. Less blood means fewer nutrients and waste products reach the processing tissue each minute.'
    if (value <= 1600) return 'Near the typical resting range for total liver blood flow (roughly 1–1.5 litres per minute).'
    return 'A high liver blood flow, as could occur when the digestive tract is very active after a meal.'
  },
}

const bileOutputParam: OrganParameter = {
  id: 'bileOutput',
  label: 'Bile production',
  description: 'The volume of bile the liver makes each day. Bile helps digest fats and carries away waste products such as bilirubin.',
  unit: 'mL/day',
  min: 300,
  max: 1500,
  step: 10,
  defaultValue: 800,
  decimals: 0,
  interpret: (value) => {
    if (value < 700) return 'Below the typical range of roughly 800–1,000 mL of bile per day, as used in this model.'
    if (value <= 1000) return 'Within the typical reference range: the liver makes about 800–1,000 mL of bile each day.'
    return 'More bile than the typical reference range. Bile production rises and falls with meals and signals from the digestive tract.'
  },
}

const hepaticShareMetric: DerivedMetric = {
  id: 'hepaticShare',
  label: 'Share of resting cardiac output',
  unit: '%',
  decimals: 0,
  formula: 'hepatic blood flow ÷ 5000 mL/min × 100',
  description: 'Compares liver blood flow with a fixed resting cardiac output of 5 L/min (5,000 mL/min).',
  compute: (p) => (p.hepaticBloodFlow / 5000) * 100,
  interpret: (value) => {
    if (value < 18) return 'Below the usual resting share. The liver normally receives about one quarter of the blood pumped by the heart at rest.'
    if (value <= 32) return 'Close to the expected resting share of roughly 25%, reflecting the liver’s rich blood supply.'
    return 'Above the usual resting share of cardiac output. In this simplified model, a larger fraction of blood is passing through the liver.'
  },
}

const bilePerHourMetric: DerivedMetric = {
  id: 'bilePerHour',
  label: 'Bile output per hour',
  unit: 'mL/h',
  decimals: 1,
  formula: 'bile production ÷ 24 hours',
  description: 'Spreads daily bile production evenly across 24 hours for comparison.',
  compute: (p) => p.bileOutput / 24,
  interpret: () => 'Bile is not released evenly in real life. The liver makes it continuously, and the gallbladder stores and concentrates it between meals.',
}

const renalFlowParam: OrganParameter = {
  id: 'renalBloodFlow',
  label: 'Renal blood flow',
  description: 'A simplified value for blood flowing through both kidneys each minute. At rest, the kidneys together receive about 20–25% of cardiac output.',
  unit: 'mL/min',
  min: 500,
  max: 1500,
  step: 10,
  defaultValue: 1050,
  decimals: 0,
  interpret: (value) => {
    if (value < 900) return 'A relatively low renal blood flow for this model. Filtration depends on steady blood delivery, so lower flow means less raw material to filter.'
    if (value <= 1250) return 'Close to the typical resting range for both kidneys together (about 1.0–1.2 litres per minute).'
    return 'A high renal blood flow. The kidneys are intensely perfused because filtering plasma requires a large, constant blood supply.'
  },
}

const renalShareMetric: DerivedMetric = {
  id: 'renalShare',
  label: 'Share of resting cardiac output',
  unit: '%',
  decimals: 0,
  formula: 'renal blood flow ÷ 5000 mL/min × 100',
  description: 'Compares kidney blood flow with a fixed resting cardiac output of 5 L/min (5,000 mL/min).',
  compute: (p) => (p.renalBloodFlow / 5000) * 100,
  interpret: (value) => {
    if (value < 17) return 'Below the usual resting share. For their small size, the kidneys normally receive a remarkable 20–25% of cardiac output.'
    if (value <= 27) return 'Within the typical resting share of roughly 20–25% of cardiac output.'
    return 'Above the usual resting share. In this simplified model, a larger fraction of blood is being sent to the kidneys.'
  },
}

const gastricActivityParam: OrganParameter = {
  id: 'gastricActivity',
  label: 'Gastric activity',
  description: 'A simplified dial for the strength and pace of the stomach wall’s mixing contractions. Real gastric activity rises and falls with meals and signals from the gut and brain.',
  unit: '%',
  min: 0,
  max: 100,
  step: 1,
  defaultValue: 45,
  decimals: 0,
  interpret: (value) => {
    if (value < 25) return 'A quiet stomach. In the simulation, the wall barely moves — similar to the fasting state between meals.'
    if (value <= 70) return 'Moderate mixing activity, as the stomach churns food with digestive juice to form chyme.'
    return 'Vigorous mixing contractions. The model shows stronger, faster waves across the stomach wall.'
  },
}

const gastricIndexMetric: DerivedMetric = {
  id: 'gastricIndex',
  label: 'Simulated contractile index',
  unit: '%',
  decimals: 0,
  formula: 'gastric activity',
  description: 'A relative index used only to drive the visual simulation.',
  compute: (p) => p.gastricActivity,
  interpret: (value) => {
    if (value < 25) return 'The model is resting: slow, shallow waves and a calm surface.'
    if (value <= 70) return 'The model is mixing: steady rumbling waves of contraction and relaxation.'
    return 'The model is working hard: strong, quicker waves. Real stomach contractions are controlled by pacemaker cells in the stomach wall and by the nervous system.'
  },
}

const heartFacts: OrganFact[] = [
  {
    text: 'The familiar “lub-dub” of a heartbeat is the sound of heart valves closing: first the valves between the atria and ventricles, then the valves at the exits of the ventricles.',
    sourceLabel: 'NHLBI — How the Heart Beats',
    sourceUrl: 'https://www.nhlbi.nih.gov/health/heart/heart-beats',
  },
  {
    text: 'The heart is a four-chambered muscular pump about the size of a closed fist. Its right side sends oxygen-poor blood to the lungs, and its left side pumps oxygen-rich blood to the rest of the body.',
    sourceLabel: 'NHLBI — How the Heart Works',
    sourceUrl: 'https://www.nhlbi.nih.gov/health/heart',
  },
  {
    text: 'A typical adult heart beats about 100,000 times a day and pumps nearly 1.5 gallons (about 5.7 litres) of blood each minute.',
    sourceLabel: 'Cleveland Clinic — Fun Facts About Your Heart',
    sourceUrl: 'https://health.clevelandclinic.org/fun-facts-about-your-heart',
  },
]

const lungFacts: OrganFact[] = [
  {
    text: 'The right lung has three lobes and the left lung has two. The left lung is slightly smaller and has a notch that makes room for the heart.',
    sourceLabel: 'American Lung Association — How Your Lungs Work',
    sourceUrl: 'https://www.lung.org/blog/how-your-lungs-work',
  },
  {
    text: 'Healthy lungs contain roughly 300 million tiny air sacs called alveoli, each wrapped in a fine net of capillaries where oxygen enters the blood and carbon dioxide leaves it.',
    sourceLabel: 'InformedHealth.org (NCBI Bookshelf) — How do lungs work?',
    sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK401240',
  },
  {
    text: 'Breathing is mostly driven by the diaphragm. When it contracts and moves downward, the chest cavity expands and air flows into the lungs.',
    sourceLabel: 'NHLBI — What Breathing Does for the Body',
    sourceUrl: 'https://www.nhlbi.nih.gov/health/lungs/breathing-benefits',
  },
]

const brainFacts: OrganFact[] = [
  {
    text: 'The adult brain weighs about three pounds (roughly 1.4 kg) and contains tens of billions of neurons. One widely cited estimate puts the number of neurons at about 86 billion.',
    sourceLabel: 'NINDS — Brain Basics',
    sourceUrl: 'https://www.ninds.nih.gov/health-information/public-education/brain-basics',
  },
  {
    text: 'The brain makes up only about 2% of body weight, yet it uses about 20% of the body’s energy at rest.',
    sourceLabel: 'BrainFacts.org — How Much Energy Does the Brain Use?',
    sourceUrl: 'https://www.brainfacts.org/brain-anatomy-and-function/anatomy/2019/how-much-energy-does-the-brain-use-020119',
  },
  {
    text: 'The brain has three major parts: the cerebrum for thought, memory and voluntary movement; the cerebellum for coordination and balance; and the brainstem for automatic functions such as breathing and heart rate.',
    sourceLabel: 'InformedHealth.org (NCBI Bookshelf) — How does the brain work?',
    sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK279302',
  },
]

const liverFacts: OrganFact[] = [
  {
    text: 'The liver is the body’s largest internal organ and largest gland. Most adult livers weigh about three pounds (roughly 1.4 kg).',
    sourceLabel: 'NIH News in Health — Consider Your Liver',
    sourceUrl: 'https://newsinhealth.nih.gov/2025/04/consider-your-liver',
  },
  {
    text: 'The liver receives about 25% of the heart’s output. Most of that blood arrives through the portal vein, carrying nutrients absorbed from the digestive tract for processing.',
    sourceLabel: 'NCBI Bookshelf — Hepatic Circulation, Overview',
    sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK53069',
  },
  {
    text: 'The liver has a unique ability to regenerate. It can regrow to a normal size even after a large portion is removed, though it can still suffer lasting damage from disease.',
    sourceLabel: 'NIH Research Matters — Cells that maintain and repair the liver identified',
    sourceUrl: 'https://www.nih.gov/our-science/nih-research-matters/cells-maintain-and-repair-liver-identified',
  },
]

const kidneyFacts: OrganFact[] = [
  {
    text: 'Each kidney contains about a million filtering units called nephrons. Each nephron filters blood through a glomerulus and then fine-tunes what is returned to the blood or left in urine.',
    sourceLabel: 'NIDDK — Your Kidneys & How They Work',
    sourceUrl: 'https://www.niddk.nih.gov/health-information/kidney-disease/kidneys-how-they-work',
  },
  {
    text: 'Together, healthy kidneys filter about 120 to 150 quarts of blood each day and produce roughly 1 to 2 quarts of urine.',
    sourceLabel: 'NIDDK — The Urinary Tract & How It Works',
    sourceUrl: 'https://www.niddk.nih.gov/health-information/urologic-diseases/urinary-tract-how-it-works',
  },
  {
    text: 'Beyond making urine, the kidneys help control blood pressure, balance salts and minerals, and produce signals that support red blood cell production and activate vitamin D.',
    sourceLabel: 'NIDDK — Making Sense of CKD: A Concise Guide',
    sourceUrl: 'https://www.niddk.nih.gov/-/media/Files/Health-Information/Health-Professionals/Kidney-Disease/ckd-primary-care-guide-508.pdf',
  },
]

const stomachFacts: OrganFact[] = [
  {
    text: 'An empty stomach is small, but it can stretch to hold about 1.5 litres of food and drink, and sometimes considerably more.',
    sourceLabel: 'InformedHealth.org (NCBI Bookshelf) — How does the stomach work?',
    sourceUrl: 'https://www.ncbi.nlm.nih.gov/books/NBK279304',
  },
  {
    text: 'The stomach’s muscular wall churns food with acidic digestive juice and enzymes, turning a meal into a thick liquid called chyme before slowly releasing it into the small intestine.',
    sourceLabel: 'NIDDK — Your Digestive System & How It Works',
    sourceUrl: 'https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works',
  },
  {
    text: 'The upper stomach relaxes to let food enter, while the lower part mixes food with digestive juices. The stomach then empties chyme into the small intestine in small amounts.',
    sourceLabel: 'NIDDK — Your Digestive System & How It Works',
    sourceUrl: 'https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works',
  },
]

const CORE_ORGANS: OrganDefinition[] = [
  {
    id: 'heart',
    name: 'Heart',
    sex: 'all',
    meshNames: ['heart'],
    detailModelPaths: ['/models/organs/heart.glb'],
    system: 'cardiovascular',
    systemLabel: 'Cardiovascular',
    accentColor: '#D45A5A',
    baseColor: '#8E2B2A',
    tagline: 'The body’s muscular pump',
    description:
      'The heart is a four-chambered muscular pump about the size of a closed fist. It sits in the centre of the chest, slightly tilted to the left. Every beat sends oxygen-poor blood to the lungs and oxygen-rich blood to the rest of the body.',
    detailNote: 'High-detail model: Human Reference Atlas heart (CC BY 4.0).',
    funFacts: heartFacts,
    params: [heartRateParam, strokeVolumeParam],
    derivedMetrics: [cardiacOutputMetric],
    suggestedQuestions: [
      'Why does my heart beat faster when I exercise?',
      'What is cardiac output, in simple words?',
      'What happens during one heartbeat?',
    ],
    systemPrompt: buildPrompt(
      'Heart',
      'Explain how the four chambers, heart valves, coronary blood supply and electrical conduction system work together to pump blood through the pulmonary and systemic circulations.',
      heartFacts.map((fact) => fact.text),
      'The learner can adjust heartRate (40–200 bpm, default 72) and strokeVolume (40–120 mL, default 70). The simulator computes cardiac output = heart rate × stroke volume ÷ 1000 in L/min. A typical resting adult cardiac output is about 4–8 L/min.',
    ),
  },
  {
    id: 'lungs',
    name: 'Lungs',
    sex: 'all',
    meshNames: ['lung_l', 'lung_r'],
    detailModelPaths: ['/models/organs/lungs.glb'],
    system: 'respiratory',
    systemLabel: 'Respiratory',
    accentColor: '#5EBAD8',
    baseColor: '#9C5158',
    tagline: 'Where every breath meets the blood',
    description:
      'The lungs are two spongy organs on either side of the heart. They bring oxygen into the blood and remove carbon dioxide. The right lung has three lobes; the left has two and a notch that makes room for the heart.',
    detailNote:
      'High-detail model: Human Reference Atlas lung reference model (male dataset, CC BY 4.0), used as a shared reference for both bodies.',
    funFacts: lungFacts,
    params: [respiratoryRateParam, tidalVolumeParam],
    derivedMetrics: [minuteVentilationMetric],
    suggestedQuestions: [
      'How does oxygen get into my blood?',
      'What is the difference between tidal volume and vital capacity?',
      'Why does the left lung have only two lobes?',
    ],
    systemPrompt: buildPrompt(
      'Lungs',
      'Explain the airways (trachea, bronchi, bronchioles), alveoli, gas exchange, the role of the diaphragm and the difference between the right and left lungs.',
      lungFacts.map((fact) => fact.text),
      'The learner can adjust respiratoryRate (8–40 breaths/min, default 14) and tidalVolume (300–1000 mL, default 500). The simulator computes minute ventilation = respiratory rate × tidal volume ÷ 1000 in L/min. Typical resting adult minute ventilation is roughly 5–8 L/min.',
    ),
  },
  {
    id: 'brain',
    name: 'Brain',
    sex: 'all',
    meshNames: ['brain', 'cerebellum', 'brainstem'],
    detailModelPaths: [],
    detailModelPathsBySex: {
      male: ['/models/organs/brain-male.glb'],
      female: ['/models/organs/brain-female.glb'],
    },
    system: 'nervous',
    systemLabel: 'Nervous',
    accentColor: '#9D8AEB',
    baseColor: '#9C7678',
    tagline: 'The body’s command centre',
    description:
      'The brain is the control centre of the nervous system. Its wrinkled outer cerebrum handles thought, memory, senses and voluntary movement. The cerebellum coordinates movement and balance, while the brainstem keeps automatic functions such as breathing and heart rate running.',
    detailNote:
      'Focus view uses the HRA 3D reference brain with 283 named Allen Brain Atlas regions. Select a section to glow its matching region.',
    funFacts: brainFacts,
    params: [brainActivityParam],
    derivedMetrics: [brainActivityMetric],
    suggestedQuestions: [
      'What does the cerebellum do?',
      'Why does the brain use so much energy?',
      'How do neurons send messages?',
    ],
    systemPrompt: buildPrompt(
      'Brain',
      'Explain major brain regions (cerebrum, cerebellum, brainstem), neurons and synapses, how the brain controls the body, and why brain activity is distributed across networks rather than a single on/off switch.',
      brainFacts.map((fact) => fact.text),
      'The learner can adjust activityLevel (0–100%, default 50). This dial only drives a visual shimmer in the model; it is not a measurement of brain waves or neural activity.',
    ),
  },
  {
    id: 'liver',
    name: 'Liver',
    sex: 'all',
    meshNames: ['liver'],
    detailModelPaths: ['/models/organs/liver.glb'],
    system: 'digestive',
    systemLabel: 'Digestive',
    accentColor: '#E2A554',
    baseColor: '#6B3025',
    tagline: 'The body’s chemical processing plant',
    description:
      'The liver is the largest internal organ and the body’s largest gland. Tucked under the diaphragm on the right side, it processes nutrients, builds proteins, makes bile, stores energy and clears harmful substances from the blood.',
    detailNote: 'High-detail model: Human Reference Atlas liver (CC BY 4.0).',
    funFacts: liverFacts,
    params: [hepaticFlowParam, bileOutputParam],
    derivedMetrics: [hepaticShareMetric, bilePerHourMetric],
    suggestedQuestions: [
      'What does the liver do with the food I eat?',
      'Why is the liver’s blood supply unusual?',
      'How does the liver help digest fat?',
    ],
    systemPrompt: buildPrompt(
      'Liver',
      'Explain the liver’s role in metabolism, bile production, protein synthesis, detoxification and storage. Mention its dual blood supply (portal vein and hepatic artery) and its ability to regenerate.',
      liverFacts.map((fact) => fact.text),
      'The learner can adjust hepaticBloodFlow (500–2000 mL/min, default 1350) and bileOutput (300–1500 mL/day, default 800). Derived values: share of a fixed resting cardiac output (5,000 mL/min) and bile output per hour. Real liver blood flow varies widely with meals and activity.',
    ),
  },
  {
    id: 'kidneys',
    name: 'Kidneys',
    sex: 'all',
    meshNames: ['kidney_l', 'kidney_r'],
    detailModelPaths: ['/models/organs/kidney_l.glb', '/models/organs/kidney_r.glb'],
    system: 'urinary',
    systemLabel: 'Urinary',
    accentColor: '#DDA05F',
    baseColor: '#82322F',
    tagline: 'Precision filters that keep blood in balance',
    description:
      'The kidneys are two bean-shaped organs below the rib cage, one on each side of the spine. They filter waste and extra fluid from the blood to make urine, and they help regulate blood pressure, electrolytes and red blood cell production.',
    detailNote: 'High-detail models: Human Reference Atlas left and right kidneys (CC BY 4.0).',
    funFacts: kidneyFacts,
    params: [renalFlowParam],
    derivedMetrics: [renalShareMetric],
    suggestedQuestions: [
      'What exactly does a nephron do?',
      'Why do the kidneys receive so much blood?',
      'How do the kidneys help control blood pressure?',
    ],
    systemPrompt: buildPrompt(
      'Kidneys',
      'Explain kidney anatomy, nephrons, glomerular filtration, reabsorption, urine formation, fluid and electrolyte balance, blood pressure regulation, erythropoietin and vitamin D activation.',
      kidneyFacts.map((fact) => fact.text),
      'The learner can adjust renalBloodFlow (500–1500 mL/min, default 1050) for both kidneys together. The derived value compares it with a fixed resting cardiac output of 5,000 mL/min. Normal resting renal blood flow is about 20–25% of cardiac output.',
    ),
  },
  {
    id: 'stomach',
    name: 'Stomach',
    sex: 'all',
    meshNames: ['stomach'],
    detailModelPaths: ['/models/organs/stomach.glb'],
    system: 'digestive',
    systemLabel: 'Digestive',
    accentColor: '#E2A554',
    baseColor: '#B37667',
    tagline: 'A muscular mixing chamber',
    description:
      'The stomach is a J-shaped muscular pouch in the upper left abdomen. It stores food, mixes it with acidic digestive juice and enzymes, and slowly releases the resulting chyme into the small intestine for further digestion and absorption.',
    detailNote: 'High-detail model: “Realistic Stomach” from NIH 3D (CC BY), credited to Nevit Dilmen.',
    funFacts: stomachFacts,
    params: [gastricActivityParam],
    derivedMetrics: [gastricIndexMetric],
    suggestedQuestions: [
      'How does the stomach avoid digesting itself?',
      'What is chyme?',
      'Why does the stomach growl when I am hungry?',
    ],
    systemPrompt: buildPrompt(
      'Stomach',
      'Explain the stomach’s regions (cardia, fundus, body, pylorus), its muscular wall, gastric juice and enzymes, the mucus barrier, chyme formation, gastric emptying and its role in protein digestion and vitamin B12 absorption.',
      stomachFacts.map((fact) => fact.text),
      'The learner can adjust gastricActivity (0–100%, default 45), a simplified dial for the strength and pace of mixing contractions. It drives the visual simulation only and is not a measurement of real gastric motility.',
    ),
  },
]

type CatalogEntry = { key: string; label: string; system: string; color: string }
const catalog = catalogJson as CatalogEntry[]

/** Expands whole-layer source systems (skeleton, muscles, vessels, nerves) into mesh keys. */
function resolveMeshNames(organ: OrganDefinition): string[] {
  if (!organ.sourceSystems || organ.sourceSystems.length === 0) return organ.meshNames
  const keys = [...organ.meshNames]
  for (const system of organ.sourceSystems) {
    for (const entry of catalog) {
      if (entry.system === system && !keys.includes(entry.key)) keys.push(entry.key)
    }
  }
  return keys
}

/** Every structure in the explorer: the six simulated core organs plus the library. */
export const ORGANS: OrganDefinition[] = [
  ...CORE_ORGANS,
  ...EXTRA_ORGANS_A,
  ...EXTRA_ORGANS_B,
  ...EXTRA_ORGANS_C,
  ...EXTRA_ORGANS_D,
  ...EXTRA_ORGANS_E,
].map((organ) => ({ ...organ, meshNames: resolveMeshNames(organ) }))

export const ORGAN_IDS: OrganId[] = ORGANS.map((organ) => organ.id)

export const ORGAN_BY_ID: Record<OrganId, OrganDefinition> = ORGANS.reduce(
  (map, organ) => {
    map[organ.id] = organ
    return map
  },
  {} as Record<OrganId, OrganDefinition>,
)

/** Featured structures shown in the overview list and marker layer for each body. */
export const FEATURED_ORGAN_IDS: Record<BodySex, OrganId[]> = {
  male: ['heart', 'lungs', 'brain', 'liver', 'kidneys', 'stomach', 'prostate', 'genitals'],
  female: ['heart', 'lungs', 'brain', 'liver', 'kidneys', 'stomach', 'uterus', 'ovaries'],
}

/** Order of system filters in the structure library. */
export const SYSTEM_ORDER: SystemId[] = [
  'cardiovascular',
  'respiratory',
  'nervous',
  'digestive',
  'urinary',
  'endocrine',
  'reproductive',
  'lymphatic',
  'musculoskeletal',
  'sensory',
  'integumentary',
  'connective',
]

export const BODY_SEX_LABEL: Record<BodySex, string> = { male: 'Male', female: 'Female' }

export function isOrganForSex(organ: OrganDefinition, sex: BodySex): boolean {
  return organ.sex === 'all' || organ.sex === sex
}

export function getOrgansForSex(sex: BodySex): OrganDefinition[] {
  return ORGANS.filter((organ) => isOrganForSex(organ, sex))
}

export function getFeaturedOrgans(sex: BodySex): OrganDefinition[] {
  return FEATURED_ORGAN_IDS[sex].map((id) => ORGAN_BY_ID[id]).filter(Boolean)
}

export function isFeaturedForSex(organId: OrganId, sex: BodySex): boolean {
  return FEATURED_ORGAN_IDS[sex].includes(organId)
}

/**
 * Assigns each organ-system mesh key to one primary selectable owner. Specific
 * organs claim keys that match their own id first; composite entries (brain,
 * genitals) then share those meshes for focus without stealing ownership.
 */
function organOrganKey(key: string): boolean {
  return catalog.some((entry) => entry.system === 'organs' && entry.key === key)
}

/** Keys whose body mesh stays with an existing owner so hover highlights keep working. */
const MESH_OWNER_OVERRIDES: Record<string, OrganId> = {
  colon: 'large_intestine',
}

export const MESH_TO_ORGAN: Record<string, OrganId> = (() => {
  const owners: Record<string, OrganId> = {}
  const organMeshKeys = new Set(catalog.filter((entry) => entry.system === 'organs').map((entry) => entry.key))
  const organEntries = ORGANS.filter((organ) => organ.meshNames.some((key) => organMeshKeys.has(key)))
  for (const organ of organEntries) {
    if (organOrganKey(organ.id) && organ.meshNames.includes(organ.id) && !(organ.id in MESH_OWNER_OVERRIDES)) {
      owners[organ.id] = organ.id
    }
  }
  for (const [key, owner] of Object.entries(MESH_OWNER_OVERRIDES)) owners[key] = owner
  const bySpecificity = [...organEntries].sort((a, b) => a.meshNames.length - b.meshNames.length)
  for (const organ of bySpecificity) {
    for (const key of organ.meshNames) {
      if (organMeshKeys.has(key) && !(key in owners)) owners[key] = organ.id
    }
  }
  return owners
})()

export function isOrganId(value: unknown): value is OrganId {
  return typeof value === 'string' && value in ORGAN_BY_ID
}

export function getDefaultOrganParams(organId: OrganId): Record<string, number> {
  const organ = ORGAN_BY_ID[organId]
  const values: Record<string, number> = {}
  for (const param of organ.params) values[param.id] = param.defaultValue
  return values
}

export function getAllDefaultParams(): Record<OrganId, Record<string, number>> {
  return ORGANS.reduce(
    (map, organ) => {
      map[organ.id] = getDefaultOrganParams(organ.id)
      return map
    },
    {} as Record<OrganId, Record<string, number>>,
  )
}

export function getParamDefinition(organId: OrganId, paramId: string): OrganParameter | undefined {
  return ORGAN_BY_ID[organId]?.params.find((param) => param.id === paramId)
}

export function computeDerivedMetrics(organId: OrganId, params: Record<string, number>) {
  const organ = ORGAN_BY_ID[organId]
  if (!organ) return []
  return organ.derivedMetrics.map((metric) => {
    const value = metric.compute(params)
    return {
      id: metric.id,
      label: metric.label,
      unit: metric.unit,
      decimals: metric.decimals,
      formula: metric.formula,
      description: metric.description,
      value,
      interpretation: metric.interpret(value, params),
    }
  })
}

export function formatMetricValue(value: number, decimals: number): string {
  return value.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })
}

/** Used by the offline guide fallback in /api/chat when no model key is configured. */
export function buildOfflineGuideAnswer(
  organId: OrganId,
  params: Record<string, number>,
  message: string,
): string {
  const organ = ORGAN_BY_ID[organId]
  const metrics = computeDerivedMetrics(organId, params)
  const text = message.toLowerCase()
  const greeting = /\b(hi|hello|hey|good (morning|evening|afternoon))\b/.test(text)
  const hasParams = organ.params.length > 0
  const asksParameter =
    hasParams &&
    (/\b(slider|parameter|value|number|mean|interpret|output|ventilation|activity|flow|bile|rate|volume)\b/.test(text) ||
      organ.params.some((param) => text.includes(param.label.toLowerCase())))
  const asksFact = /\b(fact|interesting|amazing|surpris|did you know)\b/.test(text)
  const asksAboutOrgan = /\b(what|how|why|does|do|can|where|function|role|work)\b/.test(text)

  const paramLines = organ.params.map((param) => {
    const value = params[param.id] ?? param.defaultValue
    return `• ${param.label}: ${formatMetricValue(value, param.decimals)} ${param.unit} — ${param.interpret(value)}`
  })
  const metricLines = metrics.map(
    (metric) =>
      `• ${metric.label}: ${formatMetricValue(metric.value, metric.decimals)} ${metric.unit} (${metric.formula}). ${metric.interpretation}`,
  )

  if (greeting && text.length < 40) {
    const offer = hasParams
      ? `I can explain how the ${organ.name.toLowerCase()} works or what the simulator values mean.`
      : `I can explain how the ${organ.name.toLowerCase()} works and why it matters.`
    return `Hello! I’m the offline ${organ.name.toLowerCase()} guide. ${offer} Ask me a question, or try one of the suggested prompts. For personal health concerns, please speak with a qualified healthcare professional.`
  }

  if (asksParameter || (asksAboutOrgan && metricLines.length > 0 && /\b(this|simulation|simulator|result|calculate)\b/.test(text))) {
    return `Here is how the ${organ.name.toLowerCase()} looks in the current simulation:\n\n${paramLines.join('\n')}${metricLines.length ? `\n\n${metricLines.join('\n')}` : ''}\n\n${SIMULATION_DISCLAIMER} For personal health concerns, please speak with a qualified healthcare professional.`
  }

  if (asksFact) {
    const fact = organ.funFacts[Math.floor(Math.random() * organ.funFacts.length)] ?? organ.funFacts[0]
    return `Here is an interesting fact about the ${organ.name.toLowerCase()}:\n\n${fact.text}\n\nSource: ${fact.sourceLabel}. This offline guide uses a small set of verified notes. For personal health concerns, please speak with a qualified healthcare professional.`
  }

  const fact = organ.funFacts[0]
  const simulatorLine = hasParams
    ? `In the simulator, you can adjust the sliders on the left (or in the Simulate tab on mobile) and watch the model respond. ${SIMULATION_DISCLAIMER}`
    : organ.detailNote
  return `About the ${organ.name.toLowerCase()}: ${organ.description}\n\n${fact.text}\n\n${simulatorLine}\n\nThis reply comes from the built-in offline guide. Add an LLM API key on the server to enable full AI answers. For personal health concerns, please speak with a qualified healthcare professional.`
}

/** Canonical system prompt builder used by the serverless endpoint. */
export function buildServerSystemMessage(organId: OrganId, params: Record<string, number>): string {
  const organ = ORGAN_BY_ID[organId]
  const metrics = computeDerivedMetrics(organId, params)
  const paramSummary = organ.params
    .map((param) => `${param.label}: ${formatMetricValue(params[param.id] ?? param.defaultValue, param.decimals)} ${param.unit}`)
    .join('; ')
  if (organ.params.length === 0) {
    return `${organ.systemPrompt}\n\nThis structure has no adjustable simulator controls.`
  }
  const metricSummary = metrics.length
    ? ` Computed values: ${metrics.map((metric) => `${metric.label} = ${formatMetricValue(metric.value, metric.decimals)} ${metric.unit}`).join('; ')}.`
    : ''
  return `${organ.systemPrompt}\n\nCurrent simulator values (illustrative only): ${paramSummary}.${metricSummary}`
}

export const ORGAN_ATTRIBUTION = [
  'Male body model: BodyParts3D © The Database Center for Life Science (DBCLS), CC BY 4.0; adapted by open-anatomy-3d (https://github.com/MervinR07/open-anatomy-3d), CC BY 4.0.',
  'Female body model: MakeHuman female base mesh (CC0) combined with Human Reference Atlas united-female v1.10 organs (CC BY 4.0) and fitted BodyParts3D structures (CC BY 4.0); adapted by open-anatomy-3d (CC BY 4.0).',
  'Focus organ models: Human Reference Atlas 3D Reference Organs, HuBMAP (CC BY 4.0) for heart, lungs, liver, kidneys, thymus, lymph node, trachea, main bronchi, larynx, pancreas, spleen, urinary bladder, ureters, uterus, fallopian tubes, prostate, large and small intestine, knee joints, palatine tonsils, full-term placenta and adipose tissue; “Realistic Stomach” from NIH 3D (CC BY), credited to Nevit Dilmen.',
  'Medical facts are summarized from NIH institutes (NHLBI, NIDDK, NINDS, NIAMS, NCI), MedlinePlus, NCBI Bookshelf / InformedHealth.org, BrainFacts.org, Cleveland Clinic, the American Lung Association, Scientific Reports and The Lancet Gastroenterology & Hepatology. See each structure’s facts for links.',
]

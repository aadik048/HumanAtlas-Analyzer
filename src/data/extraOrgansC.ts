import type { OrganDefinition } from '../types/anatomy'
import { F, makeStructure } from './structureHelpers'

/** Structure library, part C (mammary glands to pituitary gland). */
export const EXTRA_ORGANS_C: OrganDefinition[] = [
  makeStructure({
    id: 'mammary_glands',
    name: 'Mammary glands',
    aliases: ['Breasts'],
    sex: 'female',
    system: 'reproductive',
    meshNames: ['breast_l', 'breast_r'],
    baseColor: '#C99286',
    tagline: 'The milk-producing glands of the breast',
    description:
      'The mammary glands are the milk-producing glands in the breasts. Each gland is made of 15-20 lobes of glandular tissue, embedded in fat and connective tissue, with ducts that open at the nipple.',
    detailNote: 'Focus view uses the left and right mammary glands from the female body model.',
    facts: [
      F(
        'Mammary glands become fully active during pregnancy, when hormones such as prolactin and progesterone prepare them to make milk.',
        'medFemale',
      ),
      F(
        'Milk production is driven mainly by prolactin. Oxytocin released during feeding causes milk to be ejected.',
        'medFemale',
      ),
      F(
        'Breast size is determined mainly by fat and connective tissue, not by the amount of milk-making tissue.',
        'medFemale',
      ),
    ],
    questions: [
      'How do mammary glands make milk?',
      'What do prolactin and oxytocin do?',
      'Does breast size affect milk supply?',
    ],
    focus:
      'Explain mammary gland anatomy (lobes, lobules, alveoli, lactiferous ducts, nipple, areola, suspensory ligaments), hormonal control of milk production and let-down, and breast changes during pregnancy and breastfeeding.',
  }),
  makeStructure({
    id: 'mesentery',
    name: 'Mesentery',
    sex: 'all',
    system: 'digestive',
    relatedOrganId: 'small_intestine',
    baseColor: '#C7A477',
    tagline: 'The fold that anchors the gut and carries its vessels',
    description:
      'The mesentery is a continuous fold of tissue that attaches the intestines to the back wall of the abdomen. It carries blood vessels, lymphatics and nerves to the gut and holds the intestines in place while allowing them to move.',
    detailNote:
      'No separate 3D mesh is included for the mesentery. It is the sheet of tissue that suspends the intestines, which are modelled separately.',
    facts: [
      F(
        'In 2016 researchers argued that the mesentery is one continuous organ. The 2020 42nd edition of Gray Anatomy recognised it as a true organ.',
        'lancetMesentery',
      ),
      F(
        'The mesentery keeps the small and large intestines connected to the back of the abdominal wall rather than floating freely.',
        'niddkDigestive',
      ),
      F(
        'Blood vessels, lymph vessels and nerves travel between its two layers to reach the gut.',
        'niddkDigestive',
      ),
    ],
    questions: [
      'Why is the mesentery now considered an organ?',
      'What does the mesentery attach to?',
      'What travels through the mesentery to reach the intestines?',
    ],
    focus:
      'Explain the mesentery: its double layer of peritoneum, attachment of small and large intestine to the posterior abdominal wall, vessels, lymphatics and nerves, the 2016/2020 reclassification as an organ, and why it is not a separate 3D mesh here.',
  }),
  makeStructure({
    id: 'mouth',
    name: 'Mouth',
    aliases: ['Oral cavity'],
    sex: 'all',
    system: 'digestive',
    relatedOrganId: 'tongue',
    baseColor: '#B97D75',
    tagline: 'Where digestion begins',
    description:
      'The mouth, or oral cavity, is where digestion begins. It contains the teeth, tongue, gums, palate, tonsils and salivary glands. Chewing breaks food into smaller pieces, saliva lubricates it and salivary enzymes start digesting starch.',
    detailNote:
      'No separate 3D mesh is included for the mouth as a whole. Its parts are modelled separately: tongue, teeth and salivary glands; the pharynx is modelled next to it.',
    facts: [
      F(
        'Saliva contains amylase, an enzyme that starts breaking down starch into sugars while food is still in the mouth.',
        'niddkDigestive',
      ),
      F(
        'The tongue moves food around and pushes it into the pharynx to swallow. Teeth cut and grind food into smaller pieces.',
        'niddkDigestive',
      ),
      F(
        'The mouth is lined by a fast-renewing epithelium, and taste buds on the tongue detect sweet, sour, salty, bitter and umami.',
        'medSmell',
      ),
    ],
    questions: [
      'What happens to food in the mouth?',
      'How does saliva help digestion?',
      'Which structures are inside the mouth?',
    ],
    focus:
      'Explain the oral cavity: lips, cheeks, palate, teeth, tongue, salivary glands, saliva and amylase, mastication, taste, swallowing and oral mucosa.',
  }),
  makeStructure({
    id: 'nails',
    name: 'Nails',
    sex: 'all',
    system: 'integumentary',
    relatedOrganId: 'skin',
    baseColor: '#D9B6A6',
    tagline: 'Hard keratin plates that protect the fingertips',
    description:
      'Nails are hard plates of keratin made by specialised skin cells at the ends of the fingers and toes. They protect the fingertips and help with scratching, picking up small objects and precise touch.',
    detailNote:
      'No separate 3D mesh is included for nails. They are small keratin plates on the digits, which are part of the skin and skeleton layers.',
    facts: [
      F(
        'Fingernails grow about 3 mm per month, faster than toenails, and grow faster on the hand you use most.',
        'medSkin',
      ),
      F(
        'The pink colour of a healthy nail comes from blood vessels in the nail bed beneath it.',
        'medSkin',
      ),
      F(
        'Nails are made of hard keratin similar to hair. The growing area is called the matrix, and the skin fold over its base is the cuticle.',
        'medSkin',
      ),
    ],
    questions: [
      'What are nails made of?',
      'Why do nails grow faster than toenails?',
      'What does the nail matrix do?',
    ],
    focus:
      'Explain nail anatomy (nail plate, nail bed, matrix, lunula, cuticle, eponychium), keratin, growth rates, functions and what nail changes can reflect in general educational terms without giving personal medical advice.',
  }),
  makeStructure({
    id: 'nasal_cavity',
    name: 'Nasal cavity',
    sex: 'all',
    system: 'respiratory',
    baseColor: '#B57E76',
    tagline: 'The air-conditioned passage behind the nose',
    description:
      'The nasal cavity is the large air space behind the nose. Its lining warms, moistens and filters inhaled air, and its upper surface contains smell receptors. It also drains the sinuses and the tear ducts.',
    detailNote:
      'No separate 3D mesh is included for the nasal cavity. It is the air space inside the skull and nose, which are shown with the skeleton and skin layers.',
    facts: [
      F(
        'Tiny hairs (cilia) and mucus in the nasal lining trap dust, pollen and germs, which are swept toward the throat to be swallowed.',
        'nhlbiLungs',
      ),
      F(
        'The nasal cavity warms air close to body temperature and adds moisture before it reaches the lungs.',
        'nhlbiLungs',
      ),
      F(
        'Tears from the eyes drain into the nasal cavity through the nasolacrimal ducts, which is one reason crying makes the nose run.',
        'medEyes',
      ),
    ],
    questions: [
      'How does the nose warm and clean the air I breathe?',
      'Why does crying make my nose run?',
      'What is the job of mucus in the nasal cavity?',
    ],
    focus:
      'Explain the nasal cavity: conchae, meatuses, respiratory epithelium, mucus and cilia, warming and humidifying air, paranasal sinuses, nasolacrimal drainage and the olfactory region.',
  }),
  makeStructure({
    id: 'nerves',
    name: 'Nerves',
    sex: 'all',
    system: 'nervous',
    sourceSystems: ['nerves'],
    tissueTone: 'nerve',
    baseColor: '#A797F0',
    tagline: 'The body electrical wiring',
    description:
      'Nerves are bundles of nerve fibres (axons) wrapped in connective tissue. They carry electrical signals between the brain and spinal cord and the rest of the body, enabling movement, sensation and organ control.',
    detailNote: 'Focus view isolates the nerve overlay layer (spinal cord and cranial nerves) from the full-body model.',
    facts: [
      F(
        'The nervous system has two main divisions: the central nervous system (brain and spinal cord) and the peripheral nervous system (nerves throughout the body).',
        'nindsBrain',
      ),
      F(
        'Sensory nerves carry signals toward the central nervous system. Motor nerves carry commands away from it to muscles and glands.',
        'nindsBrain',
      ),
      F(
        'Many long axons are wrapped in myelin, a fatty insulating layer that speeds up signal conduction.',
        'nindsBrain',
      ),
    ],
    questions: [
      'How do nerves send signals?',
      'What is myelin and why is it important?',
      'What is the difference between sensory and motor nerves?',
    ],
    focus:
      'Explain neurons and nerves, central versus peripheral nervous system, sensory and motor pathways, cranial and spinal nerves, myelin and nerve signal conduction.',
  }),
  makeStructure({
    id: 'nose',
    name: 'Nose',
    sex: 'all',
    system: 'respiratory',
    baseColor: '#C28B7E',
    tagline: 'The entrance to the airway and the organ of smell',
    description:
      'The nose is the main opening of the respiratory tract. Its external shape is formed by bone and cartilage, and its two nostrils lead into the nasal cavity. It also houses smell receptors and adds resonance to the voice.',
    detailNote:
      'No separate 3D mesh is included for the nose. Its external shape is part of the skin layer and its bridge is formed by skull bones, which are shown separately.',
    facts: [
      F(
        'Most people breathe mainly through the nose at rest. Nasal breathing filters and humidifies air and adds resistance that helps the lungs expand.',
        'nhlbiLungs',
      ),
      F(
        'The bridge of the nose is supported by bone, while the lower tip and nostrils are shaped by flexible cartilage.',
        'medEyes',
      ),
      F(
        'The nose can recognise a vast range of odours through olfactory receptor cells high in the nasal cavity.',
        'medSmell',
      ),
    ],
    questions: [
      'Why is breathing through the nose different from breathing through the mouth?',
      'What is the nose made of?',
      'How does the nose detect smells?',
    ],
    focus:
      'Explain external nose anatomy (bones, septal and alar cartilages, nostrils), its role in breathing, air conditioning and smell, and its connection to the nasal cavity and paranasal sinuses.',
  }),
  makeStructure({
    id: 'olfactory_epithelium',
    name: 'Olfactory epithelium',
    sex: 'all',
    system: 'sensory',
    baseColor: '#D3B37A',
    tagline: 'The smell-sensing patch high in the nose',
    description:
      'The olfactory epithelium is a small patch of specialised tissue high in the nasal cavity. It contains millions of olfactory receptor neurons that detect odour molecules and send signals directly to the brain olfactory bulb.',
    detailNote:
      'No separate 3D mesh is included for the olfactory epithelium. It is a microscopic patch of tissue about the size of a postage stamp high inside the nasal cavity.',
    facts: [
      F(
        'Odour molecules dissolve in mucus and bind to receptors on the hair-like cilia of olfactory neurons, triggering electrical signals.',
        'medSmell',
      ),
      F(
        'Olfactory receptor neurons are unusual: they are replaced throughout life from stem cells in the epithelium.',
        'medSmell',
      ),
      F(
        'Signals from smell reach the olfactory bulb and then areas such as the amygdala and hippocampus, linking smells with emotion and memory.',
        'medSmell',
      ),
    ],
    questions: [
      'How do smell receptors detect odours?',
      'Why can olfactory neurons regenerate?',
      'Why do smells trigger strong memories?',
    ],
    focus:
      'Explain the olfactory epithelium: location in the roof of the nasal cavity, olfactory receptor neurons, cilia, mucus, olfactory bulb and tract, regeneration, and links to emotion and memory.',
  }),
  makeStructure({
    id: 'ovaries',
    name: 'Ovaries',
    sex: 'female',
    system: 'reproductive',
    meshNames: ['ovary_l', 'ovary_r'],
    detailModelPathsBySex: {
      female: ['/models/organs/ovary-female-l.glb', '/models/organs/ovary-female-r.glb'],
    },
    baseColor: '#D1A08D',
    tagline: 'The female gonads: eggs and hormones',
    description:
      'The ovaries are two small almond-shaped organs on either side of the uterus. They produce eggs (ova) and make the main female sex hormones, oestrogen and progesterone.',
    detailNote:
      'Focus view uses the HRA left and right ovary reference models. Section descriptions are shown in the info panel.',
    facts: [
      F(
        'A female is born with all her eggs: roughly 1-2 million immature eggs in both ovaries at birth, falling to about 300,000-400,000 by puberty.',
        'medFemale',
      ),
      F(
        'Usually one ovary releases a mature egg at ovulation each menstrual cycle, roughly midway through the cycle.',
        'medFemale',
      ),
      F(
        'The ovaries also make oestrogen and progesterone, which control the menstrual cycle and support pregnancy.',
        'medFemale',
      ),
    ],
    questions: [
      'What do the ovaries do besides release eggs?',
      'What happens during ovulation?',
      'How many eggs does a person have at birth?',
    ],
    focus:
      'Explain the ovaries: structure (cortex, follicles, corpus luteum), oogenesis before birth, follicular development, ovulation, oestrogen and progesterone, the ovarian cycle and menopause in general terms.',
  }),
  makeStructure({
    id: 'pancreas',
    name: 'Pancreas',
    sex: 'all',
    system: 'digestive',
    meshNames: ['pancreas'],
    detailModelPathsBySex: {
      male: ['/models/organs/pancreas-male.glb'],
      female: ['/models/organs/pancreas-female.glb'],
    },
    baseColor: '#C9A066',
    tagline: 'A dual-purpose gland for digestion and blood sugar',
    description:
      'The pancreas is an elongated gland behind the stomach and next to the duodenum. It has two jobs: exocrine cells make digestive enzymes and bicarbonate that are released into the small intestine, while endocrine cells in the islets of Langerhans make hormones such as insulin and glucagon.',
    detailNote:
      'High-detail model: Human Reference Atlas pancreas (male/female reference, CC BY 4.0), showing the head, neck, body, tail and uncinate process.',
    facts: [
      F(
        'Most of the pancreas is exocrine tissue. It produces about 1-2 litres of digestive juice a day, rich in enzymes and bicarbonate.',
        'niddkDigestive',
      ),
      F(
        'The islets of Langerhans contain alpha cells (glucagon), beta cells (insulin) and delta cells (somatostatin), which keep blood sugar balanced.',
        'niddkEndocrine',
      ),
      F(
        'Bicarbonate from the pancreas neutralises acidic chyme arriving from the stomach so intestinal enzymes can work.',
        'niddkDigestive',
      ),
    ],
    questions: [
      'How does the pancreas help digest food?',
      'What do insulin and glucagon do?',
      'What are the islets of Langerhans?',
    ],
    focus:
      'Explain the pancreas: head, body and tail, exocrine acini and ducts, pancreatic juice enzymes and bicarbonate, islets of Langerhans, insulin, glucagon, somatostatin and blood glucose regulation.',
  }),
  makeStructure({
    id: 'parathyroid_glands',
    name: 'Parathyroid glands',
    sex: 'all',
    system: 'endocrine',
    baseColor: '#C9A473',
    tagline: 'Four tiny glands that control blood calcium',
    description:
      'The parathyroid glands are usually four tiny glands on the back of the thyroid gland, each about the size of a grain of rice. They make parathyroid hormone (PTH), the main regulator of calcium and phosphate levels in the blood.',
    detailNote:
      'No separate 3D mesh is included for the parathyroid glands. They are tiny glands on the back of the thyroid, which is not separately modelled in the body dataset.',
    facts: [
      F(
        'PTH raises blood calcium by stimulating bone to release calcium, increasing calcium reabsorption in the kidneys and activating vitamin D.',
        'medParathyroid',
      ),
      F(
        'When blood calcium falls, the parathyroids release more PTH. When calcium rises, they release less.',
        'medEndocrine',
      ),
      F(
        'Some people have three, five or more parathyroid glands. The exact number varies from person to person.',
        'medParathyroid',
      ),
    ],
    questions: [
      'What does parathyroid hormone do?',
      'How does the body keep blood calcium steady?',
      'Why are the parathyroids called the calcium thermostat?',
    ],
    focus:
      'Explain the parathyroid glands: location behind the thyroid, PTH actions on bone, kidneys and vitamin D, calcium and phosphate balance, negative feedback and common variations in gland number.',
  }),
  makeStructure({
    id: 'penis',
    name: 'Penis',
    sex: 'male',
    system: 'reproductive',
    relatedOrganId: 'genitals',
    baseColor: '#BF7F80',
    tagline: 'The male external sex organ',
    description:
      'The penis is the male external sex organ. It contains two columns of erectile tissue, the corpora cavernosa, and the corpus spongiosum around the urethra, which carries both urine and semen out of the body.',
    detailNote:
      'No separate 3D mesh is included for the penis. It is part of the combined male reproductive tract mesh shown when you open the genitals model.',
    facts: [
      F(
        'During arousal, blood enters the erectile tissue faster than it leaves, making the penis rigid. This is controlled by nerves and blood vessels.',
        'medMale',
      ),
      F(
        'The tip, called the glans, is covered by the prepuce (foreskin) unless removed by circumcision.',
        'medMale',
      ),
      F(
        'The urethra inside the penis belongs to both the urinary and reproductive systems. A sphincter helps prevent urine and semen from mixing.',
        'medMale',
      ),
    ],
    questions: [
      'How does an erection happen?',
      'What are the parts of the penis?',
      'Why does the same tube carry urine and semen?',
    ],
    focus:
      'Explain penile anatomy (corpora cavernosa, corpus spongiosum, glans, prepuce, spongy urethra), erectile physiology, ejaculation and urinary function in clear, respectful educational language.',
  }),
  makeStructure({
    id: 'pharynx',
    name: 'Pharynx',
    aliases: ['Throat'],
    sex: 'all',
    system: 'respiratory',
    meshNames: ['pharynx'],
    baseColor: '#B4827E',
    tagline: 'The shared passage for air and food',
    description:
      'The pharynx (throat) is a muscular tube behind the mouth and nasal cavity that leads to the esophagus and larynx. It has three parts, the nasopharynx, oropharynx and laryngopharynx. It carries air and food and helps with speech.',
    detailNote: 'Focus view uses the pharynx from the full-body model.',
    facts: [
      F(
        'During swallowing, the soft palate lifts to close off the nasopharynx while the epiglottis tips over the larynx to protect the airway.',
        'niddkDigestive',
      ),
      F(
        'The pharynx also acts as a resonating chamber that shapes the sound produced by the larynx.',
        'medVoice',
      ),
      F(
        'Tonsils and adenoids sit in the walls of the pharynx and guard against inhaled or swallowed germs.',
        'medImmune',
      ),
    ],
    questions: [
      'How does the throat keep food out of the windpipe?',
      'What are the three parts of the pharynx?',
      'How does the throat affect my voice?',
    ],
    focus:
      'Explain the pharynx: nasopharynx, oropharynx, laryngopharynx, muscles of swallowing, coordination with soft palate and epiglottis, role in speech resonance and pharyngeal tonsils.',
  }),
  makeStructure({
    id: 'pineal_gland',
    name: 'Pineal gland',
    sex: 'all',
    system: 'endocrine',
    relatedOrganId: 'brain',
    baseColor: '#B08F7A',
    tagline: 'A tiny gland that keeps time with light and dark',
    description:
      'The pineal gland is a small pine-cone-shaped gland deep in the brain, behind the thalamus. It makes melatonin, a hormone that helps set the body sleep-wake rhythm.',
    detailNote:
      'No separate 3D mesh is included for the pineal gland. It is a tiny gland deep in the brain, which is modelled separately.',
    facts: [
      F(
        'Melatonin production rises in darkness and falls with light, helping synchronise the body circadian clock.',
        'nhlbiSleepCycle',
      ),
      F(
        'Light signals reach the pineal gland through a circuit from the retina to the suprachiasmatic nucleus of the hypothalamus, then through sympathetic nerves.',
        'nhlbiSleepCycle',
      ),
      F(
        'The pineal gland often accumulates calcium deposits by adulthood. These are sometimes called brain sand (corpora arenacea) and can be seen on X-rays.',
        'medEndocrine',
      ),
    ],
    questions: [
      'How does the pineal gland control melatonin?',
      'Why is light important for sleep?',
      'What is the circadian clock?',
    ],
    focus:
      'Explain the pineal gland: location near the third ventricle, melatonin synthesis from serotonin, light input via the retina and suprachiasmatic nucleus, circadian rhythm, and corpora arenacea.',
  }),
  makeStructure({
    id: 'pituitary_gland',
    name: 'Pituitary gland',
    aliases: ['Hypophysis'],
    sex: 'all',
    system: 'endocrine',
    meshNames: ['pituitary'],
    baseColor: '#B88B78',
    tagline: 'The master gland that controls other hormones',
    description:
      'The pituitary gland is a pea-sized gland hanging below the hypothalamus at the base of the brain. Often called the master gland, it makes hormones that control growth, reproduction, thyroid and adrenal function, water balance and milk production.',
    detailNote: 'Focus view uses the pituitary gland from the full-body model.',
    facts: [
      F(
        'The anterior pituitary makes growth hormone, thyroid-stimulating hormone, ACTH, FSH, LH and prolactin. The posterior pituitary stores and releases oxytocin and vasopressin (ADH).',
        'medPituitary',
      ),
      F(
        'The pituitary sits in a small bony pocket called the sella turcica, behind the bridge of the nose and below the optic nerves.',
        'medPituitary',
      ),
      F(
        'The hypothalamus controls the pituitary with releasing and inhibiting hormones and with nerve signals.',
        'medPituitary',
      ),
    ],
    questions: [
      'Why is the pituitary called the master gland?',
      'What is the difference between the anterior and posterior pituitary?',
      'How does the hypothalamus control the pituitary?',
    ],
    focus:
      'Explain the pituitary gland: anterior and posterior lobes, the six anterior hormones, oxytocin and vasopressin, hypothalamic control, sella turcica and optic chiasm relationship.',
  }),
]

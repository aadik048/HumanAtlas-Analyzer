import type { OrganDefinition } from '../types/anatomy'
import { F, makeStructure } from './structureHelpers'

/** Structure library, part B (diaphragm to lymphatic vessels). */
export const EXTRA_ORGANS_B: OrganDefinition[] = [
  makeStructure({
    id: 'diaphragm',
    name: 'Diaphragm',
    sex: 'all',
    system: 'musculoskeletal',
    meshNames: ['diaphragm'],
    tissueTone: 'muscle',
    baseColor: '#A24C42',
    tagline: 'The dome-shaped muscle that powers breathing',
    description:
      'The diaphragm is a dome-shaped sheet of muscle that separates the chest from the abdomen. It is the main muscle of breathing. When it contracts it flattens downwards, enlarging the chest cavity so air flows into the lungs.',
    detailNote: 'Focus view isolates the diaphragm from the muscle layer of the full-body model.',
    facts: [
      F(
        'The diaphragm contracts and moves downward during inhalation. When it relaxes, it rises and helps push air out of the lungs.',
        'nhlbiBreathing',
      ),
      F(
        'It is controlled by the phrenic nerves, which arise from spinal segments C3 to C5. An injury above this level can stop the diaphragm from working.',
        'ncbiLungs',
      ),
      F(
        'Three major openings in the diaphragm let the inferior vena cava, the esophagus and the aorta pass between the chest and abdomen.',
        'nhlbiBreathing',
      ),
    ],
    questions: [
      'How does the diaphragm help me breathe?',
      'What is the phrenic nerve?',
      'What happens when the diaphragm contracts?',
    ],
    focus:
      'Explain the diaphragm: dome shape, origin and insertion, phrenic nerve supply, role in quiet and deep breathing, its three major openings, and how it works with intercostal muscles. Mention hiccups as an example of diaphragm spasm.',
  }),
  makeStructure({
    id: 'ears',
    name: 'Ears',
    sex: 'all',
    system: 'sensory',
    baseColor: '#C9A58B',
    tagline: 'Organs of hearing and balance',
    description:
      'The ear has three regions: the outer ear collects sound, the middle ear relays vibrations through three tiny bones, and the inner ear turns fluid movements into nerve signals for hearing and balance.',
    detailNote:
      'No separate 3D mesh is included for the ears. The middle and inner ear sit inside the temporal bone of the skull, which is part of the skeleton model.',
    facts: [
      F(
        'The three smallest bones in the body, the malleus, incus and stapes, sit in the middle ear and pass vibrations to the inner ear.',
        'medHearing',
      ),
      F(
        'The cochlea is a snail-shaped, fluid-filled organ in the inner ear that converts sound vibrations into nerve impulses.',
        'medHearing',
      ),
      F(
        'Earwax, produced in the outer ear canal, protects the skin and traps dust and small objects.',
        'medHearing',
      ),
    ],
    questions: [
      'How does sound reach the brain?',
      'What do the three tiny ear bones do?',
      'Why does the ear also control balance?',
    ],
    focus:
      'Explain the outer, middle and inner ear, tympanic membrane, ossicles, cochlea, hair cells, auditory nerve, Eustachian tube and the balance organs of the inner ear.',
  }),
  makeStructure({
    id: 'esophagus',
    name: 'Esophagus',
    sex: 'all',
    system: 'digestive',
    meshNames: ['esophagus'],
    baseColor: '#AE7C68',
    tagline: 'The muscular tube from throat to stomach',
    description:
      'The esophagus is a muscular tube about 25 cm long that carries food and drink from the throat to the stomach. Its walls squeeze in waves called peristalsis, and valves at each end help keep contents moving in one direction.',
    detailNote: 'Focus view uses the esophagus from the full-body model.',
    facts: [
      F(
        'Peristalsis pushes a swallow from the pharynx to the stomach in about 5-10 seconds.',
        'niddkDigestive',
      ),
      F(
        'Upper and lower esophageal sphincters act as gates. The lower sphincter relaxes to let food into the stomach and tightens to help prevent acid reflux.',
        'niddkDigestive',
      ),
      F(
        'The esophagus passes through an opening in the diaphragm, called the esophageal hiatus, to reach the stomach.',
        'niddkDigestive',
      ),
    ],
    questions: [
      'How does food move down the esophagus?',
      'Why does stomach acid sometimes splash back into the esophagus?',
      'What is peristalsis?',
    ],
    focus:
      'Explain the esophagus: layers of muscle, swallowing and peristalsis, upper and lower esophageal sphincters, the esophageal hiatus and gastroesophageal reflux in general educational terms.',
  }),
  makeStructure({
    id: 'eyes',
    name: 'Eyes',
    sex: 'all',
    system: 'sensory',
    meshNames: ['eye_l', 'eye_r'],
    detailModelPathsBySex: {
      male: ['/models/organs/eye-male-l.glb', '/models/organs/eye-male-r.glb'],
      female: ['/models/organs/eye-female-l.glb', '/models/organs/eye-female-r.glb'],
    },
    baseColor: '#C7B9AE',
    tagline: 'Paired organs that turn light into sight',
    description:
      'The eyes are paired sensory organs that detect light and send visual signals to the brain. Light passes through the cornea and lens and is focused onto the retina, where photoreceptor cells convert it into nerve impulses.',
    detailNote:
      'Focus view uses the HRA 3D eye reference models, with 25 named parts per eye (cornea, iris, lens, retina, choroid and more). Select a section to glow its matching part.',
    facts: [
      F(
        'The retina contains two main types of light-sensitive cells: rods for dim light and peripheral vision, and cones for colour and fine detail.',
        'medEyes',
      ),
      F(
        'The cornea does most of the focusing. The lens fine-tunes focus by changing shape, a process called accommodation.',
        'medEyes',
      ),
      F(
        'Each eye has a natural blind spot where the optic nerve leaves the retina. The brain fills in the missing detail.',
        'medEyes',
      ),
    ],
    questions: [
      'How does the eye focus light?',
      'What is the difference between rods and cones?',
      'Why do we have a blind spot?',
    ],
    focus:
      'Explain eye anatomy (cornea, iris, pupil, lens, retina, rods and cones, optic nerve), how light is focused, accommodation, the blind spot and how the brain interprets visual signals.',
  }),
  makeStructure({
    id: 'fallopian_tubes',
    name: 'Fallopian tubes',
    aliases: ['Uterine tubes', 'Oviducts'],
    sex: 'female',
    system: 'reproductive',
    meshNames: ['fallopian_tubes'],
    detailModelPathsBySex: {
      female: ['/models/organs/fallopian_tubes-female-l.glb', '/models/organs/fallopian_tubes-female-r.glb'],
    },
    baseColor: '#C5868C',
    tagline: 'Tubes that carry the egg from ovary to uterus',
    description:
      'The fallopian tubes are two narrow tubes about 10-12 cm long that lead from the ovaries to the uterus. Their finger-like ends, called fimbriae, sweep up the egg released at ovulation. Fertilisation usually happens inside a tube.',
    detailNote:
      'High-detail models: Human Reference Atlas left and right fallopian tubes (female reference, CC BY 4.0), showing the fimbriae, infundibulum, ampulla and isthmus.',
    facts: [
      F(
        'At ovulation, the fimbriae sweep the released egg into the tube. Tiny hair-like cilia and gentle muscle contractions move it toward the uterus.',
        'medFemale',
      ),
      F(
        'Fertilisation most often takes place in the wider outer part of the fallopian tube, called the ampulla.',
        'medFemale',
      ),
      F(
        'An ectopic pregnancy happens when a fertilised egg implants outside the uterus, most commonly in a fallopian tube.',
        'medFemale',
      ),
    ],
    questions: [
      'Where does fertilisation normally happen?',
      'What do the fimbriae do?',
      'What is an ectopic pregnancy?',
    ],
    focus:
      'Explain the fallopian tubes: infundibulum and fimbriae, ampulla, isthmus, cilia and smooth muscle transport, fertilisation site, and ectopic pregnancy in general terms.',
  }),
  makeStructure({
    id: 'gallbladder',
    name: 'Gallbladder',
    sex: 'all',
    system: 'digestive',
    meshNames: ['gallbladder'],
    baseColor: '#7E8B45',
    tagline: 'A small sac that stores and concentrates bile',
    description:
      'The gallbladder is a small pear-shaped sac under the liver. It stores and concentrates bile made by the liver, then releases it into the small intestine after a meal to help digest fats.',
    detailNote: 'Focus view uses the gallbladder from the full-body model.',
    facts: [
      F(
        'The gallbladder can hold about 30-50 mL of bile. Between meals it absorbs water and salts to concentrate the bile.',
        'niddkDigestive',
      ),
      F(
        'When fatty food enters the small intestine, the hormone cholecystokinin (CCK) makes the gallbladder contract and the sphincter of Oddi relax.',
        'niddkDigestive',
      ),
      F(
        'The liver makes bile continuously, but bile reaches the small intestine in bursts timed with meals.',
        'niddkDigestive',
      ),
    ],
    questions: [
      'What is bile and why does the body need it?',
      'How does the gallbladder know when to release bile?',
      'What happens to digestion without a gallbladder?',
    ],
    focus:
      'Explain the gallbladder: location under the liver, storage and concentration of bile, CCK and meal-timed release through the cystic and common bile ducts, and fat digestion in general terms. Mention gallstones only as general education.',
  }),
  makeStructure({
    id: 'genitals',
    name: 'Genitals',
    aliases: ['Reproductive organs', 'Genitalia'],
    sex: 'all',
    system: 'reproductive',
    meshNames: ['reproductive', 'uterus', 'vagina', 'ovary_l', 'ovary_r', 'fallopian_tubes'],
    baseColor: '#C68086',
    tagline: 'The organs of reproduction, matched to each body',
    description:
      'The genitals, or reproductive organs, differ between sexes. In the male body they include the penis, testes, scrotum and ducts that carry sperm. In the female body they include the vagina, uterus, ovaries and fallopian tubes, with the vulva and clitoris externally. Switch the body tab to see the matching anatomy.',
    detailNote:
      'Focus view shows the reproductive organs present in the active body: the male reproductive tract with prostate, or the female internal organs (uterus, ovaries, fallopian tubes and vagina). The external genitals are described in their own entries and are not separately modelled.',
    facts: [
      F(
        'Sex is usually determined at fertilisation by sex chromosomes: typically XX in females and XY in males. The SRY gene on the Y chromosome starts testis development.',
        'medFemale',
      ),
      F(
        'Male and female external genitals develop from the same embryonic structures, guided by hormones such as testosterone.',
        'medMale',
      ),
      F(
        'The gonads, testes or ovaries, have two jobs: making gametes (sperm or eggs) and producing sex hormones such as testosterone, oestrogen and progesterone.',
        'medEndocrine',
      ),
    ],
    questions: [
      'How do male and female reproductive organs develop?',
      'What do the testes and ovaries have in common?',
      'Which organs belong to the male and female reproductive systems?',
    ],
    focus:
      'Explain the male and female reproductive systems accurately and respectfully, noting homologous structures, gonads, gametes, hormones and sex differences. State clearly which structures belong to each body.',
  }),
  makeStructure({
    id: 'hair_follicles',
    name: 'Hair follicles',
    sex: 'all',
    system: 'integumentary',
    relatedOrganId: 'skin',
    baseColor: '#A47A5F',
    tagline: 'Tiny organs in the skin that grow hair',
    description:
      'Hair follicles are tiny, pocket-like structures in the skin that produce hair. Each follicle extends into the dermis and has a bulb at its base where hair is built, plus a sebaceous gland that oils the skin and hair.',
    detailNote:
      'No separate 3D mesh is included for hair follicles because they are microscopic. They are part of the skin layer, which is modelled separately.',
    facts: [
      F(
        'A person is born with all their hair follicles. Their number does not increase with age, though many follicles become inactive.',
        'medSkin',
      ),
      F(
        'Follicles grow hair in cycles: an active growth phase (anagen), a transition phase (catagen) and a resting phase (telogen).',
        'medSkin',
      ),
      F(
        'Scalp hair grows about 1 cm per month on average, making hair one of the fastest-growing tissues in the body.',
        'medSkin',
      ),
    ],
    questions: [
      'What happens inside a hair follicle?',
      'Why does hair fall out after chemotherapy?',
      'What is the hair growth cycle?',
    ],
    focus:
      'Explain hair follicle anatomy (bulb, papilla, matrix, root sheaths, arrector pili, sebaceous gland), the hair growth cycle, types of hair and why follicles are microscopic structures within the skin.',
  }),
  makeStructure({
    id: 'hypothalamus',
    name: 'Hypothalamus',
    sex: 'all',
    system: 'endocrine',
    relatedOrganId: 'brain',
    baseColor: '#B38B7B',
    tagline: 'The brain region that links nerves and hormones',
    description:
      'The hypothalamus is a small region at the base of the brain, below the thalamus and above the pituitary gland. It is a main control centre linking the nervous and endocrine systems: it helps regulate body temperature, hunger, thirst, sleep and hormones.',
    detailNote:
      'No separate 3D mesh is included for the hypothalamus. It is a small region of the brain, which is modelled separately.',
    facts: [
      F(
        'The hypothalamus controls the pituitary gland: it sends releasing and inhibiting hormones to the anterior pituitary and makes oxytocin and vasopressin (ADH), which are stored in the posterior pituitary.',
        'medPituitary',
      ),
      F(
        'It contains the body main temperature control centre and triggers sweating or shivering to keep temperature near 37 degrees Celsius.',
        'medEndocrine',
      ),
      F(
        'Groups of hypothalamic neurons help regulate hunger, thirst, sleep-wake cycles and the stress response.',
        'medEndocrine',
      ),
    ],
    questions: [
      'How does the hypothalamus control the pituitary gland?',
      'How does the brain regulate body temperature?',
      'What hormones does the hypothalamus make?',
    ],
    focus:
      'Explain the hypothalamus: location around the third ventricle, hypothalamic-pituitary axis, releasing and inhibiting hormones, oxytocin and vasopressin, and roles in temperature, hunger, thirst, sleep and stress.',
  }),
  makeStructure({
    id: 'interstitium',
    name: 'Interstitium',
    sex: 'all',
    system: 'connective',
    baseColor: '#9AA9BD',
    tagline: 'A body-wide network of fluid-filled spaces',
    description:
      'The interstitium is the network of fluid-filled spaces in connective tissue that surrounds organs, lines blood vessels and sits beneath the skin. Once thought to be a simple support layer, imaging studies suggest it may be a body-wide network of collagen-lined spaces that helps absorb shock and move fluid.',
    detailNote:
      'No separate 3D mesh is included for the interstitium. It is a microscopic, body-wide network of spaces within tissues rather than a single organ that can be isolated.',
    facts: [
      F(
        'Fluid in these spaces, called interstitial fluid, bathes cells and exchanges nutrients and waste with blood and lymph.',
        'medLymphatic',
      ),
      F(
        'In 2018 researchers described a continuous, fluid-filled network of collagen-lined spaces in human tissues and proposed it as a distinct structure. Whether it should count as a separate organ is still debated.',
        'natureInterstitium',
      ),
      F(
        'Interstitial fluid is constantly drained by lymphatic vessels and returned to the bloodstream, helping prevent tissue swelling (oedema).',
        'cancerLymphedema',
      ),
    ],
    questions: [
      'What is the interstitium?',
      'Why is the interstitium sometimes called a new organ?',
      'How is interstitial fluid drained from tissues?',
    ],
    focus:
      'Explain the interstitium and interstitial fluid, the 2018 imaging study by Benias et al., the debate about whether it is a distinct organ, its relationship to connective tissue, lymph and oedema, and why no single 3D mesh exists.',
  }),
  makeStructure({
    id: 'joints',
    name: 'Joints',
    sex: 'all',
    system: 'musculoskeletal',
    relatedOrganId: 'skeleton',
    detailModelPathsBySex: {
      male: ['/models/organs/joints-male-l.glb', '/models/organs/joints-male-r.glb'],
      female: ['/models/organs/joints-female-l.glb', '/models/organs/joints-female-r.glb'],
    },
    baseColor: '#C8BBA7',
    tagline: 'Where bones meet and movement happens',
    description:
      'Joints are the places where two or more bones meet. Some move freely, like the shoulder or knee; some move slightly, like the joints between vertebrae; and others do not move, like the sutures of the skull.',
    detailNote:
      'High-detail models: Human Reference Atlas knee joints, left and right (male/female reference, CC BY 4.0). Each knee includes the femur, tibia, patella, articular cartilage, menisci and ligaments as an example of a synovial joint. The body model shows the skeleton and every other joint.',
    facts: [
      F(
        'Synovial joints, the freely moving kind, have a lubricated cavity lined by a membrane that makes synovial fluid.',
        'medBones',
      ),
      F(
        'Articular cartilage covers the bone ends in synovial joints, reducing friction and absorbing load.',
        'niamsOsteo',
      ),
      F(
        'Ligaments hold bones together at joints. Tendons attach muscles to bones and pull across joints to produce movement.',
        'medBones',
      ),
    ],
    questions: [
      'What are the different types of joints?',
      'How does synovial fluid protect a joint?',
      'Why do knees and hips wear out with age?',
    ],
    focus:
      'Explain joint classification (fibrous, cartilaginous, synovial), synovial joint anatomy (cartilage, capsule, synovial membrane, fluid), ligaments and tendons, and common joint problems such as osteoarthritis in general terms.',
  }),
  makeStructure({
    id: 'larynx',
    name: 'Larynx',
    aliases: ['Voice box'],
    sex: 'all',
    system: 'respiratory',
    meshNames: ['larynx'],
    detailModelPathsBySex: {
      male: ['/models/organs/larynx-male.glb'],
      female: ['/models/organs/larynx-female.glb'],
    },
    baseColor: '#B28C85',
    tagline: 'The voice box that guards the airway',
    description:
      'The larynx, or voice box, is a short passage in the neck between the pharynx and trachea. It keeps food and drink out of the airway and contains the vocal folds, which vibrate to produce voice.',
    detailNote:
      'High-detail model: Human Reference Atlas larynx (male/female reference, CC BY 4.0), showing the thyroid, cricoid, epiglottic and arytenoid cartilages.',
    facts: [
      F(
        'The thyroid cartilage is the largest cartilage of the larynx. In males it grows larger during puberty, forming the Adam apple and lengthening the vocal folds so the voice is usually deeper.',
        'medVoice',
      ),
      F(
        'The epiglottis is a flap of cartilage that folds over the airway during swallowing so food and liquid go into the esophagus.',
        'ncbiLungs',
      ),
      F(
        'Vocal folds are two bands of tissue in the larynx. Air from the lungs makes them vibrate, and their tension and length change pitch.',
        'medVoice',
      ),
    ],
    questions: [
      'How do the vocal cords make sound?',
      'Why do voices get deeper during puberty?',
      'How does the epiglottis protect the airway?',
    ],
    focus:
      'Explain the larynx: cartilages (thyroid, cricoid, epiglottis, arytenoids), vocal folds, intrinsic muscles, voice production, airway protection during swallowing and voice changes at puberty.',
  }),
  makeStructure({
    id: 'ligaments',
    name: 'Ligaments',
    sex: 'all',
    system: 'musculoskeletal',
    relatedOrganId: 'skeleton',
    baseColor: '#B8AD9C',
    tagline: 'Tough bands that connect bone to bone',
    description:
      'Ligaments are tough bands of fibrous connective tissue that connect bone to bone and help stabilise joints. They guide normal joint movement and limit unwanted movement.',
    detailNote:
      'No separate 3D mesh is included for ligaments. They are small bands around joints, which are shown with the skeleton model.',
    facts: [
      F(
        'Ligaments are made mainly of parallel collagen fibres with some elastin, giving them strength with a little stretch.',
        'niamsTopics',
      ),
      F(
        'Many ligaments contain nerve endings that help the brain sense joint position and protect against overstretching.',
        'medBones',
      ),
      F(
        'Sprains are stretches or tears of ligaments. Common sites include the ankle, knee and wrist.',
        'niamsTopics',
      ),
    ],
    questions: [
      'What is the difference between a ligament and a tendon?',
      'How does a sprain happen?',
      'Why do ligaments heal slowly?',
    ],
    focus:
      'Explain ligaments: collagen structure, attachment of bone to bone, joint stability, proprioceptive nerve endings, sprains and healing, compared with tendons.',
  }),
  makeStructure({
    id: 'lymph_nodes',
    name: 'Lymph nodes',
    sex: 'all',
    system: 'lymphatic',
    detailModelPathsBySex: {
      male: ['/models/organs/lymph_nodes-male.glb'],
      female: ['/models/organs/lymph_nodes-female.glb'],
    },
    baseColor: '#7FA98A',
    tagline: 'Small filters along the lymphatic network',
    description:
      'Lymph nodes are small, bean-shaped organs along lymphatic vessels. They filter lymph and contain dense populations of immune cells, especially B and T lymphocytes, that detect and respond to germs and abnormal cells.',
    detailNote:
      'High-detail model: Human Reference Atlas lymph node reference model (male/female, CC BY 4.0). It shows one node with its capsule, follicles, paracortex, medulla and afferent and efferent vessels. The body contains hundreds of nodes grouped in chains.',
    facts: [
      F(
        'Hundreds of lymph nodes are grouped in the neck, armpits, chest, abdomen and groin. They often swell when the body fights an infection.',
        'medLymphatic',
      ),
      F(
        'Lymph carries fluid, proteins, fats and immune cells from tissues back into the bloodstream. Nodes filter it before it returns.',
        'cancerLymphedema',
      ),
      F(
        'Lymph nodes are where immune cells meet antigens and become activated, so they enlarge during immune responses.',
        'cancerLymphoma',
      ),
    ],
    questions: [
      'Why do lymph nodes swell when I am sick?',
      'What is inside a lymph node?',
      'How are lymph nodes different from the spleen?',
    ],
    focus:
      'Explain lymph node structure (cortex, paracortex, medulla, germinal centres), their role in filtering lymph and activating B and T cells, where nodes are grouped, swelling, and their difference from the spleen.',
  }),
  makeStructure({
    id: 'lymphatic_vessels',
    name: 'Lymphatic vessels',
    sex: 'all',
    system: 'lymphatic',
    baseColor: '#7FA98A',
    tagline: 'Thin tubes that return tissue fluid to the blood',
    description:
      'Lymphatic vessels are a network of thin, blind-ended tubes that collect excess fluid from tissues and return it to the blood. They also carry absorbed dietary fats and immune cells.',
    detailNote:
      'No separate 3D mesh is included for lymphatic vessels. They form a microscopic and diffuse network alongside the blood vessels, which are shown in the vessel layer.',
    facts: [
      F(
        'Lymphatic capillaries begin as tiny closed-ended tubes in most tissues and join to form larger vessels that pass through lymph nodes.',
        'medLymphatic',
      ),
      F(
        'Unlike blood vessels, lymphatic vessels have no central pump. Lymph moves when surrounding muscles squeeze them, helped by one-way valves.',
        'cancerLymphedema',
      ),
      F(
        'Several litres of fluid leave blood capillaries into tissues each day and are returned to the blood by the lymphatic system.',
        'medLymphatic',
      ),
    ],
    questions: [
      'How does lymph move without a heart to pump it?',
      'What happens when lymphatic vessels are blocked?',
      'Where do lymphatic vessels empty into the blood?',
    ],
    focus:
      'Explain lymphatic capillaries, collecting vessels, valves, lymph propulsion by skeletal muscle and breathing, lymph nodes, thoracic duct and lymphedema in general terms.',
  }),
]

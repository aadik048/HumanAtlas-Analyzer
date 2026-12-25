import type { OrganDefinition } from '../types/anatomy'
import { F, makeStructure } from './structureHelpers'

/** Structure library, part A (adrenal glands to large intestine). */
export const EXTRA_ORGANS_A: OrganDefinition[] = [
  makeStructure({
    id: 'adrenal_glands',
    name: 'Adrenal glands',
    sex: 'all',
    system: 'endocrine',
    meshNames: ['adrenal_l', 'adrenal_r'],
    baseColor: '#C9974E',
    tagline: 'Two small hormone factories on top of the kidneys',
    description:
      'The adrenal glands are two triangle-shaped endocrine glands that sit on top of each kidney. Each gland has an outer cortex, which makes steroid hormones such as cortisol and aldosterone, and an inner medulla, which releases adrenaline and noradrenaline during stress.',
    detailNote: 'Focus view uses the left and right adrenal glands from the full-body model.',
    facts: [
      F(
        'The adrenal cortex makes cortisol, which helps control blood sugar, blood pressure and inflammation, and aldosterone, which helps the kidneys keep sodium and water while excreting potassium.',
        'medAdrenal',
      ),
      F(
        'The adrenal medulla releases adrenaline (epinephrine) and noradrenaline into the blood as part of the rapid fight-or-flight response.',
        'medEndocrine',
      ),
      F(
        'Each gland is only about 3-5 cm long and weighs a few grams, yet it has one of the richest blood supplies per gram of any organ.',
        'medAdrenal',
      ),
    ],
    questions: [
      'What is the difference between the adrenal cortex and medulla?',
      'What does cortisol do in the body?',
      'Why does adrenaline make my heart race?',
    ],
    focus:
      'Explain the adrenal cortex (cortisol, aldosterone, androgens) and adrenal medulla (adrenaline, noradrenaline), how the hypothalamus and pituitary control the cortex, and how the glands sit on the kidneys.',
  }),
  makeStructure({
    id: 'anus',
    name: 'Anus',
    sex: 'all',
    system: 'digestive',
    relatedOrganId: 'large_intestine',
    baseColor: '#A9685A',
    tagline: 'The final gateway of the digestive tract',
    description:
      'The anus is the opening at the end of the digestive tract, about 2.5-4 cm long in adults. It is surrounded by two rings of muscle, the internal and external anal sphincters, that control the release of stool.',
    detailNote:
      'No separate 3D mesh is included for the anus. It is the opening at the end of the large intestine, which is modelled separately.',
    facts: [
      F(
        'The internal anal sphincter is made of smooth muscle and works involuntarily; the external anal sphincter is skeletal muscle that you can tighten voluntarily.',
        'niddkDigestive',
      ),
      F(
        'The anal canal has a rich network of veins. Swelling of these veins is called hemorrhoids.',
        'niddkDigestive',
      ),
      F(
        'Nerve endings in the anal canal are sensitive and help the brain tell gas, liquid and solid stool apart.',
        'niddkDigestive',
      ),
    ],
    questions: [
      'How do the two anal sphincters work together?',
      'What causes hemorrhoids?',
      'How does the body control a bowel movement?',
    ],
    focus:
      'Explain the anal canal, internal and external anal sphincters, the defecation reflex, hemorrhoids, and how the rectum and anus complete the digestive tract.',
  }),
  makeStructure({
    id: 'appendix',
    name: 'Appendix',
    sex: 'all',
    system: 'digestive',
    meshNames: ['appendix'],
    baseColor: '#B9796C',
    tagline: 'A small pouch attached to the start of the large intestine',
    description:
      'The appendix is a narrow, finger-like pouch attached to the caecum, the first part of the large intestine, in the lower right abdomen. It contains lymphoid tissue and is part of the gut-associated immune system. Its exact role is still debated; it may act as a safe house for helpful gut bacteria.',
    detailNote: 'Focus view uses the appendix from the full-body model.',
    facts: [
      F(
        'The appendix is rich in lymphoid tissue and supports the immune system, especially during childhood.',
        'niddkDigestive',
      ),
      F(
        'Appendicitis happens when the appendix becomes blocked and inflamed. It is a common cause of emergency abdominal surgery.',
        'niddkDigestive',
      ),
      F(
        'The appendix averages about 8-9 cm long, although its length and position vary widely from person to person.',
        'niddkDigestive',
      ),
    ],
    questions: [
      'Where exactly is the appendix?',
      'What are the signs of appendicitis?',
      'Does the body need the appendix?',
    ],
    focus:
      'Explain the appendix, its attachment to the caecum, its lymphoid tissue and possible role as a reservoir for gut bacteria, plus appendicitis in general terms without giving personal medical advice.',
  }),
  makeStructure({
    id: 'arteries',
    name: 'Arteries',
    sex: 'all',
    system: 'cardiovascular',
    meshNames: [
      'aorta',
      'arteries_abdomen',
      'arteries_thorax',
      'arteries_head',
      'arteries_arm_l',
      'arteries_arm_r',
      'arteries_leg_l',
      'arteries_leg_r',
      'arteries_pelvis',
      'carotid_l',
      'carotid_r',
      'coronary_arteries',
    ],
    tissueTone: 'vessel',
    baseColor: '#B5403C',
    tagline: 'High-pressure pipelines that carry blood away from the heart',
    description:
      'Arteries are muscular, elastic blood vessels that carry blood away from the heart to the rest of the body. Most carry oxygen-rich blood; the pulmonary arteries are the exception and carry oxygen-poor blood to the lungs. Their walls stretch with each heartbeat and help keep blood moving between beats.',
    detailNote: 'Focus view isolates the artery meshes from the vessel overlay layer of the full-body model.',
    facts: [
      F(
        'The aorta is the largest artery in the body. The coronary arteries branch from its base to supply the heart muscle itself.',
        'nhlbiHeart',
      ),
      F(
        'Large elastic arteries stretch as the heart ejects blood and spring back between beats, helping keep blood flowing continuously.',
        'nhlbiHeart',
      ),
      F(
        'Arteries branch into smaller arterioles, which regulate blood pressure and direct blood to tissues, and finally into capillaries.',
        'nhlbiHeart',
      ),
    ],
    questions: [
      'How is an artery different from a vein?',
      'What does the aorta do?',
      'How do arteries help control blood pressure?',
    ],
    focus:
      'Explain artery structure (intima, elastic and muscular layers), the aorta and major arterial branches, coronary arteries, arterioles, blood pressure, and how arteries differ from veins and capillaries.',
  }),
  makeStructure({
    id: 'bladder',
    name: 'Urinary bladder',
    shortName: 'Bladder',
    aliases: ['Bladder (urinary)', 'Bladder'],
    sex: 'all',
    system: 'urinary',
    meshNames: ['bladder'],
    detailModelPathsBySex: {
      male: ['/models/organs/bladder-male.glb'],
      female: ['/models/organs/bladder-female.glb'],
    },
    baseColor: '#CB9A62',
    tagline: 'A stretchy storage tank for urine',
    description:
      'The urinary bladder is a hollow, stretchy muscular organ in the pelvis that stores urine until it is released. Two ureters bring urine from the kidneys, and a single urethra carries it out of the body.',
    detailNote:
      'High-detail model: Human Reference Atlas urinary bladder (male/female reference, CC BY 4.0), showing the outer wall, trigone and ureteric openings.',
    facts: [
      F(
        'An empty adult bladder holds only a few tablespoons of urine. When full it can hold roughly 400-600 mL and stretches upward into the lower abdomen.',
        'niddkUrinary',
      ),
      F(
        'The bladder wall contains the detrusor muscle, which relaxes to store urine and contracts to empty the bladder.',
        'niddkUrinary',
      ),
      F(
        'Nerves from the brain and spinal cord coordinate the bladder and its sphincters. The brain decides when it is appropriate to urinate.',
        'niddkUrinary',
      ),
    ],
    questions: [
      'How does the bladder know when it is full?',
      'What is the detrusor muscle?',
      'Why do I need to urinate more often when I am nervous?',
    ],
    focus:
      'Explain bladder anatomy (detrusor muscle, trigone, ureteric openings, sphincters), storage and voiding reflexes, bladder capacity, and brain control of urination. Do not give personal medical advice.',
  }),
  makeStructure({
    id: 'bone_marrow',
    name: 'Bone marrow',
    sex: 'all',
    system: 'musculoskeletal',
    relatedOrganId: 'skeleton',
    baseColor: '#A34D4B',
    tagline: 'The blood-forming tissue inside bones',
    description:
      'Bone marrow is the soft, spongy tissue inside bones. Red marrow makes red blood cells, white blood cells and platelets; yellow marrow stores fat. In adults most active red marrow is in the pelvis, spine, ribs, sternum and the ends of long bones.',
    detailNote:
      'No separate 3D mesh is included for bone marrow. It sits inside the bones of the skeleton, which is modelled separately.',
    facts: [
      F(
        'Red marrow makes all three main types of blood cells: oxygen-carrying red blood cells, immune white blood cells and clot-forming platelets.',
        'medBones',
      ),
      F(
        'At birth nearly all marrow is red. With age, much of the marrow in long bones is replaced by fat-rich yellow marrow that can still store energy.',
        'medBones',
      ),
      F(
        'Stem cells in bone marrow can be transplanted to treat some blood and immune diseases, replacing damaged marrow with healthy blood-forming cells.',
        'cancerLymphoma',
      ),
    ],
    questions: [
      'What is the difference between red and yellow marrow?',
      'How does bone marrow make blood cells?',
      'Where in the body is active bone marrow found in adults?',
    ],
    focus:
      'Explain red and yellow bone marrow, haematopoiesis (red blood cells, white blood cells and platelets), where marrow is found in children and adults, and the general idea of bone marrow transplant.',
  }),
  makeStructure({
    id: 'skeleton',
    name: 'Skeleton',
    shortName: 'Skeleton',
    aliases: ['Skeletal system'],
    sex: 'all',
    system: 'musculoskeletal',
    sourceSystems: ['skeleton'],
    tissueTone: 'bone',
    baseColor: '#CDC1AA',
    tagline: 'The living scaffold of the body',
    description:
      'The adult human skeleton has 206 named bones. It supports the body, protects organs, stores minerals such as calcium and phosphorus, and gives muscles something to pull against. It also houses bone marrow, where blood cells are made.',
    detailNote: 'Focus view isolates the skeleton layer from the full-body model.',
    facts: [
      F(
        'A newborn baby has about 270 bones. Many fuse during growth, leaving 206 bones in a typical adult.',
        'medBones',
      ),
      F(
        'The smallest bones are the malleus, incus and stapes in the middle ear. The femur (thigh bone) is the longest and strongest bone.',
        'niamsTopics',
      ),
      F(
        'Bone is living tissue that is continually remodelled by osteoclasts, which break down bone, and osteoblasts, which build it.',
        'niamsOsteo',
      ),
    ],
    questions: [
      'How many bones are in the adult human body?',
      'What does bone actually do besides support?',
      'How do broken bones heal?',
    ],
    focus:
      'Explain the axial and appendicular skeleton, bone structure (compact and spongy bone, marrow), bone remodelling, calcium storage and the main functions of the skeleton.',
  }),
  makeStructure({
    id: 'bronchi',
    name: 'Bronchi',
    sex: 'all',
    system: 'respiratory',
    meshNames: ['bronchi'],
    detailModelPathsBySex: {
      male: ['/models/organs/bronchi-male.glb'],
      female: ['/models/organs/bronchi-female.glb'],
    },
    baseColor: '#9B7C82',
    tagline: 'The two main branches of the airway',
    description:
      'The bronchi are the two main branches of the windpipe (trachea) that enter the lungs. They divide repeatedly into smaller bronchioles, carrying air to millions of alveoli. Their walls contain cartilage plates and smooth muscle.',
    detailNote:
      'High-detail model: Human Reference Atlas main bronchi (male/female reference, CC BY 4.0), showing the right and left main bronchi with their cartilage plates.',
    facts: [
      F(
        'The right main bronchus is wider and more vertical than the left. For this reason inhaled objects are more likely to lodge on the right side.',
        'ncbiLungs',
      ),
      F(
        'Cartilage rings and plates keep the bronchi open, while smooth muscle in their walls can narrow the airway.',
        'nhlbiLungs',
      ),
      F(
        'The airways branch about 23 times from the trachea down to tiny bronchioles and alveoli.',
        'alaLungs',
      ),
    ],
    questions: [
      'How are the bronchi different from the trachea?',
      'What happens to the airways during an asthma attack?',
      'How does air reach the alveoli?',
    ],
    focus:
      'Explain the tracheal bifurcation, right and left main bronchi, the bronchial tree, cartilage plates, bronchioles and alveoli. Mention asthma and airway smooth muscle in general educational terms.',
  }),
  makeStructure({
    id: 'bulbourethral_glands',
    name: 'Bulbourethral glands',
    aliases: ["Cowper's glands"],
    sex: 'male',
    system: 'reproductive',
    relatedOrganId: 'genitals',
    baseColor: '#C6867F',
    tagline: 'Two tiny glands that prepare the urethra',
    description:
      'The bulbourethral glands (also called Cowper glands) are two pea-sized glands below the prostate, beside the urethra as it passes through the pelvic floor. During sexual arousal they release a clear, alkaline mucus before ejaculation.',
    detailNote:
      'No separate 3D mesh is included for the bulbourethral glands. They sit beside the urethra below the prostate, within the male reproductive tract shown in the genitals model.',
    facts: [
      F(
        'Their secretion neutralises leftover acidic urine in the urethra and provides lubrication before semen passes.',
        'medMale',
      ),
      F(
        'They are homologous to the greater vestibular (Bartholin) glands in the female body, which develop from the same embryonic structures.',
        'medMale',
      ),
      F(
        'They lie within the deep perineal pouch and empty into the spongy urethra through small ducts.',
        'medMale',
      ),
    ],
    questions: [
      'What do the bulbourethral glands secrete?',
      'Why is their fluid alkaline?',
      'How are they related to female glands?',
    ],
    focus:
      'Explain the bulbourethral (Cowper) glands: location beside the membranous urethra, alkaline mucus secretion during arousal, role in neutralising urine residue, and homology with Bartholin glands.',
  }),
  makeStructure({
    id: 'capillaries',
    name: 'Capillaries',
    sex: 'all',
    system: 'cardiovascular',
    relatedOrganId: 'arteries',
    baseColor: '#B56762',
    tagline: 'Microscopic exchange vessels where blood meets tissue',
    description:
      'Capillaries are the smallest blood vessels, tiny tubes only wide enough for red blood cells to pass mostly in single file. They form dense networks in nearly all tissues, where oxygen, nutrients, hormones and waste products are exchanged between blood and cells.',
    detailNote:
      'No separate 3D mesh is included for capillaries because they are microscopic (about 5-10 micrometres wide). They form the connection between the smallest arteries and veins, which are shown in the vessel layer.',
    facts: [
      F(
        'A capillary wall is a single layer of endothelial cells, often wrapped by supporting pericytes. This thin wall makes exchange between blood and tissue easy.',
        'nhlbiHeart',
      ),
      F(
        'Most capillaries are thinner than a human hair, roughly 5-10 micrometres across, and red blood cells usually pass through them in single file.',
        'nhlbiHeart',
      ),
      F(
        'Some tissues, such as the cornea, lens and cartilage, have no capillaries and receive nutrients by diffusion.',
        'nhlbiHeart',
      ),
    ],
    questions: [
      'How does oxygen leave a capillary and enter a cell?',
      'Why are capillaries only one cell thick?',
      'What is the difference between capillaries, arteries and veins?',
    ],
    focus:
      'Explain capillary structure (endothelium, basement membrane, pericytes), exchange of gases, nutrients and waste by diffusion, capillary beds and Starling forces in simple terms, and why capillaries are microscopic.',
  }),
  makeStructure({
    id: 'cerebellum',
    name: 'Cerebellum',
    sex: 'all',
    system: 'nervous',
    meshNames: ['cerebellum'],
    baseColor: '#A07A80',
    tagline: 'The brain region that fine-tunes movement and balance',
    description:
      'The cerebellum is the little brain at the back and base of the brain, behind the brainstem. It coordinates voluntary movement, posture, balance and motor learning. It contains more than half of the brain neurons, packed into a tightly folded surface.',
    detailNote: 'Focus view uses the cerebellum from the full-body model.',
    facts: [
      F(
        'Although the cerebellum is only about 10% of the brain volume, it contains more than half of the brain neurons.',
        'ncbiBrain',
      ),
      F(
        'The cerebellum compares intended movement with sensory feedback from muscles and the balance organs, then fine-tunes the output.',
        'nindsBrain',
      ),
      F(
        'Damage to the cerebellum causes problems with coordination, balance and fine movement (ataxia), rather than paralysis.',
        'nindsBrain',
      ),
    ],
    questions: [
      'What does the cerebellum do?',
      'How does the cerebellum help me ride a bike?',
      'Why does the cerebellum contain so many neurons?',
    ],
    focus:
      'Explain the cerebellum: location behind the brainstem, folded cortex, cerebellar peduncles, roles in coordination, posture, balance, motor learning and its comparison of intended and actual movement.',
  }),
  makeStructure({
    id: 'cervix',
    name: 'Cervix',
    sex: 'female',
    system: 'reproductive',
    meshNames: ['uterus'],
    detailModelPathsBySex: {
      female: ['/models/organs/uterus-female.glb'],
    },
    baseColor: '#BE727E',
    tagline: 'The narrow lower opening of the uterus',
    description:
      'The cervix is the narrow, muscular lower part of the uterus. It forms the passage between the uterus and the vagina. Its opening, the cervical canal, lets menstrual blood flow out and sperm swim in, and it widens greatly during childbirth.',
    detailNote:
      'High-detail model: Human Reference Atlas uterus (female reference, CC BY 4.0). It shows the whole uterus; the cervix is its lower portion and the canal at its base.',
    facts: [
      F(
        'The cervix makes mucus that changes through the menstrual cycle. Around ovulation it becomes thin and slippery to help sperm travel.',
        'medFemale',
      ),
      F(
        'During pregnancy the cervix forms a protective barrier. Near birth it softens, thins (effaces) and opens (dilates).',
        'medFemale',
      ),
      F(
        'The cervix is the site of Pap tests, which look for abnormal cells linked to human papillomavirus (HPV) infection.',
        'medCervical',
      ),
    ],
    questions: [
      'What does the cervix do during pregnancy?',
      'How does cervical mucus change during the cycle?',
      'What is a Pap test checking for?',
    ],
    focus:
      'Explain the cervix: its position between uterus and vagina, cervical canal, mucus changes across the menstrual cycle, role in pregnancy and labour (effacement and dilation), and cervical screening in general terms.',
  }),
  makeStructure({
    id: 'clitoris',
    name: 'Clitoris',
    sex: 'female',
    system: 'reproductive',
    relatedOrganId: 'genitals',
    baseColor: '#CF7C9A',
    tagline: 'A highly sensitive erectile organ at the front of the vulva',
    description:
      'The clitoris is a sensitive erectile organ at the front of the vulva. Its visible part, the glans, sits where the inner labia meet, but most of the organ lies beneath the surface as paired crura, a body and bulbs that extend around the vaginal opening.',
    detailNote:
      'No separate 3D mesh is included for the clitoris. It is an external structure shown with the vulva; the female genitals model shows the internal reproductive organs.',
    facts: [
      F(
        'The clitoris has thousands of nerve endings, and its only known function is sexual pleasure.',
        'medFemale',
      ),
      F(
        'It develops from the same embryonic structure, the genital tubercle, as the penis.',
        'medFemale',
      ),
      F(
        'Most of the clitoris, including the crura and vestibular bulbs, is internal and becomes engorged with blood during arousal.',
        'medFemale',
      ),
    ],
    questions: [
      'Where is the clitoris located?',
      'What is the difference between the glans and the rest of the clitoris?',
      'How does the clitoris develop before birth?',
    ],
    focus:
      'Explain clitoral anatomy (glans, body, crura, vestibular bulbs), its nerve supply and erectile tissue, its embryonic relationship to the penis, and its role in sexual response in clear educational language.',
  }),
  makeStructure({
    id: 'large_intestine',
    name: 'Large intestine',
    shortName: 'Large intestine',
    aliases: ['Large bowel', 'Bowel (large)'],
    sex: 'all',
    system: 'digestive',
    meshNames: ['colon'],
    detailModelPathsBySex: {
      male: ['/models/organs/large_intestine-male.glb'],
      female: ['/models/organs/large_intestine-female.glb'],
    },
    baseColor: '#B47660',
    tagline: 'Where water is reclaimed and stool is formed',
    description:
      'The large intestine is the last part of the digestive tract. It includes the caecum, appendix, colon, rectum and anal canal. It absorbs water and salts, forms and stores stool, and hosts a large community of helpful bacteria.',
    detailNote:
      'High-detail model: Human Reference Atlas large intestine (male/female reference, CC BY 4.0), showing the colon, rectum and appendix.',
    facts: [
      F(
        'The colon is about 1.5 metres long and has four main sections: ascending, transverse, descending and sigmoid.',
        'niddkDigestive',
      ),
      F(
        'Gut bacteria in the colon ferment undigested fibre and make some vitamins, including vitamin K and some B vitamins.',
        'niddkDigestive',
      ),
      F(
        'The main job of the colon is to absorb water and electrolytes, turning liquid chyme into firmer stool.',
        'niddkDigestive',
      ),
    ],
    questions: [
      'What is the difference between the small and large intestine?',
      'What do gut bacteria do in the colon?',
      'How does the colon absorb water?',
    ],
    focus:
      'Explain the large intestine (caecum, appendix, colon sections, rectum and anal canal), water and electrolyte absorption, gut microbiota, stool formation and common colon conditions in general educational terms.',
  }),
  makeStructure({
    id: 'colon',
    name: 'Colon',
    aliases: ['Large bowel', 'Large intestine (colon)'],
    sex: 'all',
    system: 'digestive',
    meshNames: ['colon'],
    detailModelPathsBySex: {
      male: ['/models/organs/large_intestine-male.glb'],
      female: ['/models/organs/large_intestine-female.glb'],
    },
    baseColor: '#B47660',
    tagline: 'The four-part section of the large intestine that absorbs water',
    description:
      'The colon is the longest part of the large intestine, about 1.5 metres long. It starts at the caecum in the lower right abdomen and travels through the ascending, transverse, descending and sigmoid colon before it reaches the rectum. It absorbs water and salts and houses a dense community of gut bacteria.',
    detailNote:
      'High-detail model: Human Reference Atlas large intestine (male/female reference, CC BY 4.0). The focus view shows the colon; the same model also includes the rectum, appendix and anal canal.',
    facts: [
      F(
        'The colon has four named sections: ascending, transverse, descending and sigmoid. Their names describe the direction in which food residue travels.',
        'niddkDigestive',
      ),
      F(
        'The colon absorbs water and electrolytes, turning liquid chyme arriving from the small intestine into firmer stool.',
        'niddkDigestive',
      ),
      F(
        'Trillions of helpful bacteria live in the colon. They ferment undigested fibre and make some vitamins, including vitamin K and some B vitamins.',
        'niddkDigestive',
      ),
    ],
    questions: [
      'What are the four parts of the colon?',
      'How long does food residue spend in the colon?',
      'What do gut bacteria do in the colon?',
    ],
    focus:
      'Explain the colon: caecum, ascending, transverse, descending and sigmoid sections, their positions in the abdomen, water and electrolyte absorption, motility, gut microbiota and common colon conditions in general educational terms.',
  }),
  makeStructure({
    id: 'bones',
    name: 'Bones',
    aliases: ['Bone tissue', 'Osseous tissue'],
    sex: 'all',
    system: 'musculoskeletal',
    sourceSystems: ['skeleton'],
    tissueTone: 'bone',
    baseColor: '#CDC1AA',
    tagline: 'Living organs that build the skeleton',
    description:
      'Bones are living organs that make up the skeleton. Each bone has a hard outer layer of compact bone and a lighter inner network of spongy bone, plus marrow, blood vessels and nerves. Bones support the body, protect organs, store minerals and work with muscles to produce movement.',
    detailNote:
      'Focus view isolates the skeleton layer from the full-body model, so every bone is shown in place. A separate knee-joint model is available under Joints.',
    facts: [
      F(
        'Bone is living tissue that is continually remodelled by osteoclasts, which break down bone, and osteoblasts, which build it.',
        'niamsOsteo',
      ),
      F(
        'Bones store most of the body supply of minerals such as calcium and phosphorus and release them when other tissues need them.',
        'niamsTopics',
      ),
      F(
        'The femur (thigh bone) is the longest and strongest bone. The smallest bones are the malleus, incus and stapes in the middle ear.',
        'niamsTopics',
      ),
    ],
    questions: [
      'What is the difference between compact and spongy bone?',
      'How do bones grow and repair themselves?',
      'How does bone release calcium when the body needs it?',
    ],
    focus:
      'Explain bone as a living organ: compact and spongy bone, periosteum, bone marrow, osteoblasts and osteoclasts, bone remodelling, calcium and phosphorus storage, and how bones protect organs and work with muscles and joints.',
  }),
]

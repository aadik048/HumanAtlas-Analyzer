import type { OrganDefinition } from '../types/anatomy'
import { F, makeStructure } from './structureHelpers'

/** Structure library, part E (thoracic duct to brainstem). */
export const EXTRA_ORGANS_E: OrganDefinition[] = [
  makeStructure({
    id: 'thoracic_duct',
    name: 'Thoracic duct',
    sex: 'all',
    system: 'lymphatic',
    baseColor: '#7FA98A',
    tagline: 'The largest lymphatic vessel in the body',
    description:
      'The thoracic duct is the body largest lymphatic vessel. It runs from the abdomen up through the chest and empties into a vein near the left collarbone, returning lymph from most of the body to the blood.',
    detailNote:
      'No separate 3D mesh is included for the thoracic duct. It is a long, thin lymphatic vessel running beside the spine and aorta, which are shown separately.',
    facts: [
      F(
        'The thoracic duct begins in the abdomen as a sac-like dilation called the cisterna chyli. It drains lymph from both legs, the pelvis, the abdomen and the left side of the chest, head and arm.',
        'medLymphatic',
      ),
      F(
        'Fat absorbed from the small intestine travels through intestinal lymph vessels into the thoracic duct, bypassing the liver at first.',
        'niddkDigestive',
      ),
      F(
        'The right lymphatic duct drains the upper right side of the body and empties near the right collarbone.',
        'medLymphatic',
      ),
    ],
    questions: [
      'Which parts of the body does the thoracic duct drain?',
      'What is the cisterna chyli?',
      'How does dietary fat reach the blood?',
    ],
    focus:
      'Explain the thoracic duct: cisterna chyli, course through the posterior mediastinum, drainage of both lower limbs, abdomen and left upper body, termination at the left venous angle, and the right lymphatic duct.',
  }),
  makeStructure({
    id: 'thymus',
    name: 'Thymus',
    sex: 'all',
    system: 'lymphatic',
    meshNames: ['thymus'],
    detailModelPathsBySex: {
      male: ['/models/organs/thymus-male.glb'],
      female: ['/models/organs/thymus-female.glb'],
    },
    baseColor: '#B99A8B',
    tagline: 'Where T cells learn to defend the body',
    description:
      'The thymus is a two-lobed organ in the upper chest behind the sternum. It is a primary lymphoid organ where T lymphocytes mature and learn to recognise foreign targets while tolerating the body own tissues.',
    detailNote:
      'High-detail model: Human Reference Atlas thymus (male/female reference, CC BY 4.0), showing the left and right lobes.',
    facts: [
      F(
        'The thymus is largest relative to body size in infancy. It reaches its greatest weight around puberty, then gradually shrinks and is replaced by fat.',
        'medImmune',
      ),
      F(
        'Immature T cells from bone marrow travel to the thymus, where they are tested. Most do not survive the selection process.',
        'medImmune',
      ),
      F(
        'The thymus makes hormones such as thymosin that support T-cell development.',
        'medLymphatic',
      ),
    ],
    questions: [
      'What happens to T cells inside the thymus?',
      'Why does the thymus shrink after puberty?',
      'How does the thymus differ from bone marrow?',
    ],
    focus:
      'Explain the thymus: lobules, cortex and medulla, thymocytes, positive and negative selection, central tolerance, thymic hormones, age-related involution and its role as a primary lymphoid organ.',
  }),
  makeStructure({
    id: 'thyroid',
    name: 'Thyroid',
    aliases: ['Thyroid gland'],
    sex: 'all',
    system: 'endocrine',
    baseColor: '#C99270',
    tagline: 'The butterfly-shaped gland that sets metabolic speed',
    description:
      'The thyroid is a butterfly-shaped gland in the front of the neck, wrapped around the trachea below the larynx. It makes thyroid hormones (T3 and T4), which control the speed of metabolism, and calcitonin, which helps regulate calcium.',
    detailNote:
      'No separate 3D mesh is included for the thyroid. It sits on the front of the trachea below the larynx, which are modelled separately.',
    facts: [
      F(
        'The thyroid uses iodine from the diet to make T3 and T4. Without enough iodine it cannot produce these hormones.',
        'medThyroid',
      ),
      F(
        'The pituitary gland controls the thyroid by releasing thyroid-stimulating hormone (TSH): low thyroid hormone levels raise TSH, and high levels lower it.',
        'medThyroid',
      ),
      F(
        'Calcitonin, made by C cells in the thyroid, lowers blood calcium by slowing bone breakdown. Its role in healthy adults is minor.',
        'medEndocrine',
      ),
    ],
    questions: [
      'What do T3 and T4 do?',
      'How does the pituitary control the thyroid?',
      'Why does the body need iodine?',
    ],
    focus:
      'Explain the thyroid gland: lobes and isthmus, follicles, T3 and T4 synthesis and iodine, TSH feedback via the hypothalamus-pituitary-thyroid axis, calcitonin, and hypothyroidism and hyperthyroidism in general terms.',
  }),
  makeStructure({
    id: 'tongue',
    name: 'Tongue',
    sex: 'all',
    system: 'digestive',
    meshNames: ['tongue'],
    baseColor: '#BE7877',
    tagline: 'The muscular organ of taste, speech and swallowing',
    description:
      'The tongue is a muscular organ in the mouth that moves food, helps form sounds for speech and carries taste buds. Its surface is covered by a specialised mucosa with four types of papillae.',
    detailNote: 'Focus view uses the tongue from the full-body model.',
    facts: [
      F(
        'The tongue is made of eight muscles, four paired intrinsic and four paired extrinsic muscles, allowing it to change shape and position precisely.',
        'niddkDigestive',
      ),
      F(
        'Taste buds detect sweet, sour, salty, bitter and umami. All five tastes can be detected across the tongue, not in separate zones.',
        'medSmell',
      ),
      F(
        'The tongue moves food into position for chewing and then pushes the bolus into the pharynx to start swallowing.',
        'niddkDigestive',
      ),
    ],
    questions: [
      'Why is the tongue called a muscular hydrostat?',
      'Is the taste map of the tongue real?',
      'How does the tongue help with speech?',
    ],
    focus:
      'Explain the tongue: intrinsic and extrinsic muscles, papillae and taste buds, cranial nerves (hypoglossal, facial, glossopharyngeal, vagus), taste pathways, speech and swallowing.',
  }),
  makeStructure({
    id: 'tonsils',
    name: 'Tonsils',
    sex: 'all',
    system: 'lymphatic',
    detailModelPathsBySex: {
      male: ['/models/organs/tonsils-male-l.glb', '/models/organs/tonsils-male-r.glb'],
      female: ['/models/organs/tonsils-female-l.glb', '/models/organs/tonsils-female-r.glb'],
    },
    baseColor: '#C5918A',
    tagline: 'Immune tissue guarding the entrance to the throat',
    description:
      'The tonsils are small masses of lymphoid tissue in the throat. The palatine tonsils sit on either side at the back of the mouth; other tonsillar tissue includes the adenoids and lingual tonsils. They help trap germs entering through the mouth and nose.',
    detailNote:
      'High-detail model: Human Reference Atlas left and right palatine tonsils, sex-matched (CC BY 4.0).',
    facts: [
      F(
        'Tonsils contain immune cells that sample inhaled and swallowed germs and help start an immune response.',
        'medImmune',
      ),
      F(
        'Tonsillitis is inflammation of the tonsils, usually from a viral infection and sometimes from bacteria such as streptococcus.',
        'medTonsillitis',
      ),
      F(
        'The tonsils are largest in childhood and often shrink after puberty.',
        'medImmune',
      ),
    ],
    questions: [
      'What do tonsils do for the immune system?',
      'What causes tonsillitis?',
      'Why do tonsils shrink as you grow up?',
    ],
    focus:
      'Explain the tonsils: palatine tonsils, lingual tonsils, pharyngeal tonsil (adenoid) and tubal tonsils forming Waldeyer ring, immune surveillance, tonsillitis and tonsillectomy in general terms.',
  }),
  makeStructure({
    id: 'trachea',
    name: 'Trachea',
    aliases: ['Windpipe'],
    sex: 'all',
    system: 'respiratory',
    meshNames: ['trachea'],
    detailModelPathsBySex: {
      male: ['/models/organs/trachea-male.glb'],
      female: ['/models/organs/trachea-female.glb'],
    },
    baseColor: '#A48684',
    tagline: 'The windpipe that carries air to the lungs',
    description:
      'The trachea, or windpipe, is a tube about 10-12 cm long that connects the larynx to the bronchi. It is held open by 16-20 C-shaped rings of cartilage and lined with cilia and mucus that trap dust and germs.',
    detailNote:
      'High-detail model: Human Reference Atlas trachea (male/female reference, CC BY 4.0), showing the tracheal wall, cartilage rings and carina.',
    facts: [
      F(
        'The C-shaped cartilage rings keep the trachea from collapsing during inhalation. The open back allows the esophagus to bulge forward when swallowing.',
        'nhlbiLungs',
      ),
      F(
        'Mucus and cilia form the mucociliary escalator, sweeping trapped particles upward to the throat to be swallowed or coughed out.',
        'nhlbiLungs',
      ),
      F(
        'The trachea divides at the carina into the right and left main bronchi, usually around the level of the sternal angle.',
        'ncbiLungs',
      ),
    ],
    questions: [
      'Why does the trachea have cartilage rings?',
      'How does the trachea clean the air I breathe?',
      'What is the carina?',
    ],
    focus:
      'Explain the trachea: larynx to carina, C-shaped cartilage rings, trachealis muscle, respiratory epithelium, mucociliary escalator, cough reflex, tracheostomy and intubation in general terms.',
  }),
  makeStructure({
    id: 'ureters',
    name: 'Ureters',
    sex: 'all',
    system: 'urinary',
    meshNames: ['ureter_l', 'ureter_r'],
    detailModelPathsBySex: {
      male: ['/models/organs/ureters-male-l.glb', '/models/organs/ureters-male-r.glb'],
      female: ['/models/organs/ureters-female-l.glb', '/models/organs/ureters-female-r.glb'],
    },
    baseColor: '#C79777',
    tagline: 'Muscular tubes that carry urine to the bladder',
    description:
      'The ureters are two narrow muscular tubes, about 25-30 cm long, that carry urine from the kidneys to the bladder. Waves of muscle contraction push urine along, and valves at the bladder entrance stop it flowing back.',
    detailNote:
      'High-detail models: Human Reference Atlas left and right ureters (male/female reference, CC BY 4.0). Each file includes the ureter with the renal pelvis and calyces that collect urine from the kidney.',
    facts: [
      F(
        'Urine does not simply drain by gravity. Stretching of the renal pelvis triggers peristaltic contractions that propel urine down the ureter.',
        'niddkUrinary',
      ),
      F(
        'The ureters enter the bladder wall at an angle, creating a one-way flap valve that helps prevent urine reflux when the bladder contracts.',
        'niddkUrinary',
      ),
      F(
        'Each ureter narrows at three points, where kidney stones are most likely to get stuck.',
        'niddkUrinary',
      ),
    ],
    questions: [
      'How does urine move from the kidney to the bladder?',
      'Why do kidney stones get stuck in the ureter?',
      'How does the ureter prevent urine from flowing backward?',
    ],
    focus:
      'Explain the ureters: renal pelvis to bladder, smooth muscle peristalsis, three anatomical constrictions, ureterovesical junction valve, kidney stones and hydronephrosis in general educational terms.',
  }),
  makeStructure({
    id: 'urethra',
    name: 'Urethra',
    sex: 'all',
    system: 'urinary',
    relatedOrganId: 'bladder',
    baseColor: '#C99770',
    tagline: 'The tube that carries urine out of the bladder',
    description:
      'The urethra is the tube that carries urine from the bladder to the outside of the body. It is short, about 4 cm, in females and longer, about 20 cm, in males, where it also carries semen.',
    detailNote:
      'No separate 3D mesh is included for the urethra. It is a narrow tube leaving the bladder, which is modelled separately.',
    facts: [
      F(
        'In females the urethra opens just in front of the vagina. Its short length is one reason urinary tract infections are more common in women.',
        'niddkUrinary',
      ),
      F(
        'In males the urethra runs through the prostate and penis and is divided into prostatic, membranous and spongy parts.',
        'medMale',
      ),
      F(
        'Two sphincters control urination: the internal sphincter is involuntary smooth muscle, and the external sphincter is voluntary skeletal muscle.',
        'niddkUrinary',
      ),
    ],
    questions: [
      'How is the male urethra different from the female urethra?',
      'How do the urinary sphincters work?',
      'Why are urinary tract infections more common in women?',
    ],
    focus:
      'Explain the urethra in both sexes: female length and opening, male prostatic, membranous and spongy urethra, internal and external sphincters, micturition and dual urinary-reproductive role in males.',
  }),
  makeStructure({
    id: 'uterus',
    name: 'Uterus',
    aliases: ['Womb'],
    sex: 'female',
    system: 'reproductive',
    meshNames: ['uterus'],
    detailModelPathsBySex: {
      female: ['/models/organs/uterus-female.glb'],
    },
    baseColor: '#C1767F',
    tagline: 'The muscular organ where a fetus develops',
    description:
      'The uterus (womb) is a hollow, pear-shaped muscular organ in the pelvis. Its lining, the endometrium, thickens each cycle for a possible pregnancy and is shed during menstruation if none occurs. During pregnancy it expands to hold and nourish the fetus.',
    detailNote:
      'High-detail model: Human Reference Atlas uterus (female reference, CC BY 4.0), showing the fundus, body, lower uterine segment and cervix.',
    facts: [
      F(
        'The uterus has a thick muscular wall (myometrium) that can stretch greatly during pregnancy and contracts strongly during labour.',
        'medFemale',
      ),
      F(
        'The endometrium is shed during menstruation in response to falling oestrogen and progesterone levels at the end of a cycle without pregnancy.',
        'medFemale',
      ),
      F(
        'The uterus is pear-shaped and usually tilts forward over the bladder (anteversion). The fallopian tubes enter its upper corners.',
        'medFemale',
      ),
    ],
    questions: [
      'What are the layers of the uterus?',
      'What happens to the uterus during pregnancy?',
      'What is the endometrium?',
    ],
    focus:
      'Explain the uterus: fundus, body, cervix, endometrium, myometrium, perimetrium, uterine tubes and ligaments, menstrual cycle changes, implantation, pregnancy and labour.',
  }),
  makeStructure({
    id: 'vagina',
    name: 'Vagina',
    sex: 'female',
    system: 'reproductive',
    meshNames: ['vagina'],
    baseColor: '#C3808B',
    tagline: 'The elastic canal from the cervix to the outside',
    description:
      'The vagina is a stretchy muscular canal about 8-10 cm long that connects the cervix to the outside of the body. It serves as the birth canal, the passage for menstrual blood and the organ for sexual intercourse.',
    detailNote:
      'Focus view uses the female vaginal canal model from the body dataset. External structures such as the vulva are separate and not separately modelled.',
    facts: [
      F(
        'The vaginal lining is made of folded, elastic tissue that lets it stretch greatly during childbirth. Its surface is kept moist by cervical mucus and secretions.',
        'medFemale',
      ),
      F(
        'The vagina maintains an acidic environment, about pH 3.8-4.5, that helps protect against harmful microbes.',
        'medVaginal',
      ),
      F(
        'Its muscular wall and elastic fibres allow it to expand and return to shape. The upper two-thirds have relatively few pain receptors.',
        'medFemale',
      ),
    ],
    questions: [
      'What are the functions of the vagina?',
      'Why is the vaginal environment acidic?',
      'How does the vagina change during childbirth?',
    ],
    focus:
      'Explain the vagina: fornices, rugae, muscular wall, epithelial lining, cervical mucus, vaginal microbiome and acidity, roles in menstruation, intercourse and childbirth, and the external vulva.',
  }),
  makeStructure({
    id: 'vas_deferens',
    name: 'Vas deferens',
    aliases: ['Ductus deferens'],
    sex: 'male',
    system: 'reproductive',
    relatedOrganId: 'genitals',
    baseColor: '#C08880',
    tagline: 'The muscular tube that carries sperm from each testis',
    description:
      'The vas deferens (ductus deferens) is a long, muscular tube that carries sperm from the epididymis to the ejaculatory duct near the prostate. Each side has one duct.',
    detailNote:
      'No separate 3D mesh is included for the vas deferens. It is part of the combined male reproductive tract mesh shown when you open the genitals model.',
    facts: [
      F(
        'During ejaculation, strong waves of muscle contraction push sperm quickly along the vas deferens.',
        'medMale',
      ),
      F(
        'The vas deferens is the tube cut or blocked in a vasectomy, a form of permanent male contraception.',
        'medBirthControl',
      ),
      F(
        'It travels from the scrotum through the inguinal canal into the pelvis, loops over the bladder and joins the duct of the seminal vesicle.',
        'medMale',
      ),
    ],
    questions: [
      'What is the path of the vas deferens?',
      'How does a vasectomy work?',
      'How does sperm move through the vas deferens?',
    ],
    focus:
      'Explain the vas deferens: epididymis to ejaculatory duct, scrotal and pelvic course, inguinal canal, thick smooth muscle wall, peristalsis during ejaculation and vasectomy.',
  }),
  makeStructure({
    id: 'veins',
    name: 'Veins',
    sex: 'all',
    system: 'cardiovascular',
    meshNames: [
      'vena_cava_inferior',
      'vena_cava_superior',
      'veins_abdomen',
      'veins_thorax',
      'veins_arm_l',
      'veins_arm_r',
      'veins_leg_l',
      'veins_leg_r',
      'veins_pelvis',
    ],
    tissueTone: 'vessel',
    baseColor: '#3B5F93',
    tagline: 'Low-pressure return lines to the heart',
    description:
      'Veins are thin, stretchy blood vessels that carry blood toward the heart. Most carry oxygen-poor blood from the tissues, while the pulmonary veins carry oxygen-rich blood from the lungs to the heart. Many veins have valves that keep blood flowing one way.',
    detailNote: 'Focus view isolates the vein meshes from the vessel overlay layer of the full-body model.',
    facts: [
      F(
        'Veins act as blood volume reservoirs: at rest they hold roughly 60-70% of the body blood.',
        'nhlbiHeart',
      ),
      F(
        'Skeletal muscles squeeze veins as they contract, and one-way valves keep blood moving toward the heart, especially in the legs.',
        'nhlbiHeart',
      ),
      F(
        'The superior and inferior venae cavae are the largest veins and empty into the right atrium. The portal vein carries nutrient-rich blood from the gut to the liver.',
        'nhlbiHeart',
      ),
    ],
    questions: [
      'How do veins return blood to the heart against gravity?',
      'Why do veins have valves?',
      'How is a vein different from an artery?',
    ],
    focus:
      'Explain veins: thin walls, large lumens, capacitance vessels, valves, skeletal muscle pump and breathing pump, venae cavae, portal vein, pulmonary veins and varicose veins in general terms.',
  }),
  makeStructure({
    id: 'vestibular_system',
    name: 'Vestibular system',
    sex: 'all',
    system: 'sensory',
    baseColor: '#B9A3C9',
    tagline: 'The inner ear balance organ',
    description:
      'The vestibular system is the balance organ of the inner ear. It has three fluid-filled semicircular canals that detect rotation and two otolith organs, the utricle and saccule, that detect head position and linear movement.',
    detailNote:
      'No separate 3D mesh is included for the vestibular system. It is a tiny set of fluid-filled canals inside the temporal bone of the skull, which is part of the skeleton model.',
    facts: [
      F(
        'Hair cells in the semicircular canals bend when the head turns, sending signals about rotational movement to the brain.',
        'medBalance',
      ),
      F(
        'The utricle and saccule contain tiny calcium carbonate crystals called otoconia that let them sense gravity and straight-line acceleration.',
        'medBalance',
      ),
      F(
        'Vestibular signals work with vision and proprioception (position sense) to keep balance and stabilise gaze. Conflicts between them can cause motion sickness.',
        'medBalance',
      ),
    ],
    questions: [
      'How do the semicircular canals detect head rotation?',
      'What causes motion sickness?',
      'What are otoconia?',
    ],
    focus:
      'Explain the vestibular system: semicircular canals, ampullae, cristae, utricle, saccule, maculae, otoconia, hair cells, vestibular nerve, vestibulo-ocular reflex, balance and vertigo in general terms.',
  }),
  makeStructure({
    id: 'vulva',
    name: 'Vulva',
    sex: 'female',
    system: 'reproductive',
    relatedOrganId: 'genitals',
    baseColor: '#C98495',
    tagline: 'The external female genitals',
    description:
      'The vulva is the collective name for the external female genitals. It includes the mons pubis, labia majora and minora, clitoris, vestibule, vaginal opening and urethral opening.',
    detailNote:
      'No separate 3D mesh is included for the vulva. It is an external structure; the female genitals model shows the internal reproductive organs (uterus, ovaries, fallopian tubes and vagina).',
    facts: [
      F(
        'The labia majora are outer folds of skin and fat that protect the inner structures. The labia minora are thinner inner folds around the vestibule.',
        'medFemale',
      ),
      F(
        'The vulva contains many nerve endings and glands. Bartholin glands near the vaginal opening release mucus during arousal.',
        'medFemale',
      ),
      F(
        'Oestrogen helps keep vulvar tissue thick and lubricated. After menopause, lower oestrogen can make the tissue thinner and drier.',
        'medFemale',
      ),
    ],
    questions: [
      'Which structures make up the vulva?',
      'What do the Bartholin glands do?',
      'How does the vulva change across the lifespan?',
    ],
    focus:
      'Explain vulvar anatomy: mons pubis, labia majora and minora, clitoris, vestibule, urethral and vaginal openings, Bartholin and Skene glands, innervation and blood supply, and how it changes with hormones.',
  }),
  makeStructure({
    id: 'brainstem',
    name: 'Brainstem',
    sex: 'all',
    system: 'nervous',
    meshNames: ['brainstem'],
    baseColor: '#A38688',
    tagline: 'The brain stalk that keeps the body running',
    description:
      'The brainstem is the stalk of the brain connecting it to the spinal cord. It has three parts, the midbrain, pons and medulla oblongata, and controls automatic functions such as breathing, heart rate, blood pressure, swallowing and sleep-wake cycles. Ten of the twelve cranial nerves arise from it.',
    detailNote: 'Focus view uses the brainstem from the full-body model.',
    facts: [
      F(
        'The brainstem controls vital reflex functions including breathing, heart rate and blood pressure, often without conscious effort.',
        'nindsBrain',
      ),
      F(
        'All signals between the brain and the rest of the body pass through the brainstem. Many cross over there, so each side of the brain controls the opposite side of the body.',
        'ncbiBrain',
      ),
      F(
        'Ten of the twelve pairs of cranial nerves emerge from the brainstem. The other two, the olfactory and optic nerves, arise from the forebrain.',
        'nindsBrain',
      ),
    ],
    questions: [
      'What are the three parts of the brainstem?',
      'How does the brainstem control breathing and heart rate?',
      'Which cranial nerves come from the brainstem?',
    ],
    focus:
      'Explain the brainstem: midbrain, pons and medulla oblongata, reticular formation, vital centres, cranial nerves III-XII, ascending and descending tracts, decussation of pyramids and consciousness.',
  }),
]

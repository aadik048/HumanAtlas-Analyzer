import type { OrganDefinition } from '../types/anatomy'
import { F, makeStructure } from './structureHelpers'

/** Structure library, part D (placenta to testes). */
export const EXTRA_ORGANS_D: OrganDefinition[] = [
  makeStructure({
    id: 'placenta',
    name: 'Placenta',
    sex: 'female',
    system: 'reproductive',
    detailModelPathsBySex: {
      female: ['/models/organs/placenta.glb'],
    },
    baseColor: '#A8534F',
    tagline: 'The temporary organ that supports pregnancy',
    description:
      'The placenta is a temporary organ that develops in the uterus during pregnancy. It connects the developing fetus to the uterine wall through the umbilical cord, delivering oxygen and nutrients and removing waste. It also makes hormones that support pregnancy. It is present only during pregnancy.',
    detailNote:
      'High-detail model: Human Reference Atlas full-term placenta (CC BY 4.0). Shown for the female body; the placenta exists only during pregnancy.',
    facts: [
      F(
        'Villi from the fetal side of the placenta project into pools of the mother blood, allowing oxygen, nutrients and waste to be exchanged without the two bloodstreams mixing directly.',
        'medPregnancy',
      ),
      F(
        'The placenta makes human chorionic gonadotropin (hCG), which keeps the corpus luteum making progesterone early in pregnancy. Pregnancy tests detect hCG in urine.',
        'medPregnancy',
      ),
      F(
        'After birth, the placenta detaches from the uterine wall and is delivered in the third stage of labour.',
        'medPregnancy',
      ),
    ],
    questions: [
      'How does the placenta exchange substances between mother and fetus?',
      'What hormones does the placenta make?',
      'What happens to the placenta after birth?',
    ],
    focus:
      'Explain the placenta: development from trophoblast, maternal and fetal surfaces, chorionic villi, umbilical cord, exchange of gases and nutrients, hormone production (hCG, progesterone, oestrogen, hPL) and delivery after birth.',
  }),
  makeStructure({
    id: 'prostate',
    name: 'Prostate',
    sex: 'male',
    system: 'reproductive',
    meshNames: ['prostate'],
    detailModelPathsBySex: {
      male: ['/models/organs/prostate-male.glb'],
    },
    baseColor: '#C18D86',
    tagline: 'A walnut-sized gland that adds fluid to semen',
    description:
      'The prostate is a walnut-sized gland below the bladder and in front of the rectum; the urethra passes through it. It adds a slightly alkaline fluid that makes up part of semen and helps sperm survive.',
    detailNote:
      'High-detail model: Human Reference Atlas prostate (male reference, CC BY 4.0). The model includes the prostatic urethra, ejaculatory ducts, seminal vesicles and the nearby ends of the vas deferens.',
    facts: [
      F(
        'Prostate fluid contains enzymes, zinc and citrate and makes up roughly 20-30% of semen volume.',
        'medMale',
      ),
      F(
        'The prostate grows slowly throughout life. After age 50 it often enlarges (benign prostatic hyperplasia), which can narrow the urethra and cause urinary symptoms.',
        'medProstate',
      ),
      F(
        'The prostate sits in front of the rectum, which is why a doctor can feel it during a digital rectal examination.',
        'medProstate',
      ),
    ],
    questions: [
      'What does the prostate add to semen?',
      'Why does the prostate get larger with age?',
      'Where is the prostate located?',
    ],
    focus:
      'Explain prostate anatomy (base, apex, zones, urethra, ejaculatory ducts), prostatic fluid and semen, benign prostatic hyperplasia, prostatitis and prostate cancer screening in general terms without personal medical advice.',
  }),
  makeStructure({
    id: 'rectum',
    name: 'Rectum',
    sex: 'all',
    system: 'digestive',
    relatedOrganId: 'large_intestine',
    baseColor: '#AE6E5D',
    tagline: 'The final storage segment of the large intestine',
    description:
      'The rectum is the final 12-15 cm of the large intestine. It stores stool until a bowel movement and sends signals that create the urge to defecate.',
    detailNote:
      'No separate 3D mesh is included for the rectum. It is the final straight segment of the large intestine, which is modelled separately.',
    facts: [
      F(
        'Stretch receptors in the rectal wall signal fullness to the brain. The internal sphincter relaxes automatically, while the external sphincter can be held closed voluntarily for a time.',
        'niddkDigestive',
      ),
      F(
        'The rectum follows the curve of the sacrum and ends at the anal canal.',
        'niddkDigestive',
      ),
      F(
        'The rectum is usually empty until stool is pushed into it by a mass movement of the colon.',
        'niddkDigestive',
      ),
    ],
    questions: [
      'How does the rectum signal that it is time for a bowel movement?',
      'Where does the rectum sit in the pelvis?',
      'What is the difference between the rectum and the colon?',
    ],
    focus:
      'Explain the rectum: position in the pelvis following the sacrum, rectal ampulla, storage of stool, stretch receptors, defecation reflex, anal sphincters and relationship to the colon and anal canal.',
  }),
  makeStructure({
    id: 'salivary_glands',
    name: 'Salivary glands',
    sex: 'all',
    system: 'digestive',
    meshNames: ['salivary_glands'],
    baseColor: '#C09482',
    tagline: 'Glands that keep the mouth moist and start digestion',
    description:
      'The salivary glands make saliva, which moistens food, protects teeth and starts digesting starch. Three pairs of major glands, the parotid, submandibular and sublingual glands, plus many small glands in the mouth release saliva through ducts.',
    detailNote: 'Focus view uses the salivary glands from the full-body model.',
    facts: [
      F(
        'The parotid glands, in front of the ears, are the largest salivary glands. They make a watery, enzyme-rich saliva.',
        'niddkDigestive',
      ),
      F(
        'Adults produce about 1 to 1.5 litres of saliva a day, and flow rises when eating or even thinking about food.',
        'niddkDigestive',
      ),
      F(
        'Saliva contains amylase, lysozyme and antibodies (IgA) that begin starch digestion and help control bacteria in the mouth.',
        'niddkDigestive',
      ),
    ],
    questions: [
      'Which salivary glands are the largest?',
      'How much saliva does a person make each day?',
      'What does saliva do besides making food wet?',
    ],
    focus:
      'Explain the major salivary glands (parotid, submandibular, sublingual) and minor glands, saliva composition (amylase, mucus, lysozyme, IgA), nervous control of salivation and functions in digestion, speech and oral health.',
  }),
  makeStructure({
    id: 'scrotum',
    name: 'Scrotum',
    sex: 'male',
    system: 'reproductive',
    relatedOrganId: 'genitals',
    baseColor: '#B98578',
    tagline: 'The pouch that keeps the testes cool',
    description:
      'The scrotum is the pouch of skin and muscle that hangs below the penis and holds the testes. It keeps the testes a few degrees cooler than body temperature, which is needed for healthy sperm production.',
    detailNote:
      'No separate 3D mesh is included for the scrotum. Its outer surface is part of the skin layer of the male body; the testes and ducts inside it belong to the male reproductive tract model.',
    facts: [
      F(
        'Sperm production is most efficient about 2-3 degrees Celsius below core body temperature.',
        'medMale',
      ),
      F(
        'The dartos and cremaster muscles move the testes closer to or farther from the body to help keep temperature steady.',
        'medMale',
      ),
      F(
        'The scrotum develops from the same embryonic swellings that form the labia majora in females.',
        'medMale',
      ),
    ],
    questions: [
      'Why do the testes sit outside the body?',
      'How does the scrotum control temperature?',
      'How does the scrotum develop before birth?',
    ],
    focus:
      'Explain the scrotum: skin, dartos muscle, cremaster muscle, thermoregulation of the testes, embryological development from labioscrotal swellings and homology with the labia majora.',
  }),
  makeStructure({
    id: 'seminal_vesicles',
    name: 'Seminal vesicles',
    sex: 'male',
    system: 'reproductive',
    relatedOrganId: 'genitals',
    baseColor: '#C18B83',
    tagline: 'Glands that supply most of the semen volume',
    description:
      'The seminal vesicles are two coiled glands behind the bladder and above the prostate. They make a thick, alkaline fluid rich in fructose and other substances that makes up most of the volume of semen.',
    detailNote:
      'No separate 3D mesh is included for the seminal vesicles. They are part of the combined male reproductive tract mesh shown when you open the genitals model.',
    facts: [
      F(
        'Seminal vesicle fluid makes up roughly 60-70% of semen volume and provides fructose, the main energy source for sperm.',
        'medMale',
      ),
      F(
        'Its alkaline pH helps neutralise acidity in the urethra and vaginal tract, protecting sperm.',
        'medMale',
      ),
      F(
        'Each seminal vesicle duct joins the vas deferens on its side to form an ejaculatory duct that passes through the prostate into the urethra.',
        'medMale',
      ),
    ],
    questions: [
      'What do the seminal vesicles add to semen?',
      'Why does seminal fluid contain fructose?',
      'How do the seminal vesicles connect to the urethra?',
    ],
    focus:
      'Explain the seminal vesicles: location behind the bladder, coiled tubular glands, fructose-rich alkaline secretion, contribution to semen volume, ejaculatory ducts and smooth muscle contraction during ejaculation.',
  }),
  makeStructure({
    id: 'skeletal_muscles',
    name: 'Skeletal muscles',
    aliases: ['Muscular system', 'Muscles'],
    sex: 'all',
    system: 'musculoskeletal',
    sourceSystems: ['muscles'],
    tissueTone: 'muscle',
    baseColor: '#8F322D',
    tagline: 'Voluntary muscles that move the skeleton',
    description:
      'Skeletal muscles are the striped, voluntary muscles attached to bones by tendons. They contract to move the body, maintain posture and produce heat. They are usually arranged in opposing pairs, such as flexors and extensors.',
    detailNote: 'Focus view isolates the muscle layer from the full-body model.',
    facts: [
      F(
        'There are more than 600 named skeletal muscles in the body, making up roughly 40% of body weight in a typical adult.',
        'niamsTopics',
      ),
      F(
        'Muscles contract when actin and myosin filaments slide past each other, triggered by calcium released after a nerve signal.',
        'niamsTopics',
      ),
      F(
        'Skeletal muscle contraction produces most of the body heat at rest and during exercise, helping maintain body temperature.',
        'niamsTopics',
      ),
    ],
    questions: [
      'How does a muscle contract?',
      'Why do muscles come in opposing pairs?',
      'How do muscles help keep me warm?',
    ],
    focus:
      'Explain skeletal muscle: origin and insertion, tendons, flexors and extensors, muscle fibres, sarcomeres, actin and myosin sliding filament mechanism, neuromuscular junction, motor units and heat production.',
  }),
  makeStructure({
    id: 'skin',
    name: 'Skin',
    aliases: ['Integument'],
    sex: 'all',
    system: 'integumentary',
    sourceSystems: ['skin'],
    tissueTone: 'skin',
    baseColor: '#B27C64',
    tagline: 'The body largest organ and outer barrier',
    description:
      'The skin is the body largest organ. It has two main layers, the outer epidermis and the thicker dermis, with a fatty subcutaneous layer below. It protects against injury and infection, regulates temperature, senses touch and makes vitamin D.',
    detailNote: 'Focus view isolates the skin layer from the full-body model.',
    facts: [
      F(
        'An adult skin covers roughly 1.5-2 square metres and accounts for about 15% of body weight.',
        'medSkin',
      ),
      F(
        'The epidermis continually renews itself. Skin cells move from the base to the surface and are shed in a cycle of roughly 4-6 weeks.',
        'medSkin',
      ),
      F(
        'Skin contains sweat glands for cooling, sebaceous glands for oil, hair follicles, nerve endings and blood vessels that help control body temperature.',
        'medSkin',
      ),
    ],
    questions: [
      'What are the layers of the skin?',
      'How does skin help control body temperature?',
      'How does skin make vitamin D?',
    ],
    focus:
      'Explain skin: epidermis (keratinocytes, melanocytes, Langerhans cells), dermis (collagen, elastin, blood vessels, nerve endings, glands, hair follicles), hypodermis, barrier function, thermoregulation, sensation and vitamin D synthesis.',
  }),
  makeStructure({
    id: 'small_intestine',
    name: 'Small intestine',
    sex: 'all',
    system: 'digestive',
    meshNames: ['small_intestine'],
    detailModelPathsBySex: {
      male: ['/models/organs/small_intestine-male.glb'],
      female: ['/models/organs/small_intestine-female.glb'],
    },
    baseColor: '#C7907C',
    tagline: 'Where most nutrients are absorbed',
    description:
      'The small intestine is a long, narrow tube about 6 metres long where most chemical digestion and nutrient absorption takes place. It has three sections, the duodenum, jejunum and ileum, and its lining is folded into villi to increase surface area.',
    detailNote:
      'High-detail model: Human Reference Atlas small intestine (male/female reference, CC BY 4.0), showing the duodenum, jejunum and ileum.',
    facts: [
      F(
        'The inner lining has circular folds, finger-like villi and microscopic microvilli, giving a huge surface area for absorbing nutrients.',
        'niddkDigestive',
      ),
      F(
        'The duodenum receives bile from the liver and gallbladder, and digestive enzymes and bicarbonate from the pancreas.',
        'niddkDigestive',
      ),
      F(
        'Most nutrients are absorbed by the jejunum and ileum. The ileum also absorbs vitamin B12 and bile salts.',
        'niddkDigestive',
      ),
    ],
    questions: [
      'How does the small intestine absorb nutrients?',
      'What does the duodenum do?',
      'Why is the small intestine so long?',
    ],
    focus:
      'Explain the small intestine: duodenum, jejunum and ileum, circular folds, villi and microvilli, brush border enzymes, bile and pancreatic juice, absorption of nutrients, vitamin B12 and bile salts, and peristalsis.',
  }),
  makeStructure({
    id: 'spinal_cord',
    name: 'Spinal cord',
    sex: 'all',
    system: 'nervous',
    meshNames: ['spinal_cord'],
    detailModelPathsBySex: {
      male: ['/models/organs/spinal-cord-male.glb'],
      female: ['/models/organs/spinal-cord-female.glb'],
    },
    tissueTone: 'nerve',
    baseColor: '#B9A77A',
    tagline: 'The body main nerve highway',
    description:
      'The spinal cord is a long bundle of nerve tissue that runs from the base of the brain down through the spine. It carries signals between the brain and body and contains reflex circuits that act without waiting for the brain.',
    detailNote:
      'Focus view uses the HRA 3D spinal cord reference model, with cervical, thoracic, lumbar and sacral segments. Select a section to glow its matching segments.',
    facts: [
      F(
        'In adults the spinal cord usually ends around the first or second lumbar vertebra (L1-L2). Below that, a bundle of nerve roots called the cauda equina continues down the canal.',
        'nindsBrain',
      ),
      F(
        'The spinal cord is protected by the vertebrae, three membranes called meninges and cerebrospinal fluid.',
        'nindsBrain',
      ),
      F(
        'Spinal reflexes, such as pulling your hand away from a hot object, are completed in the spinal cord before pain signals reach the brain.',
        'nindsBrain',
      ),
    ],
    questions: [
      'How is the spinal cord protected?',
      'What is a reflex arc?',
      'Why does the spinal cord end before the spine does?',
    ],
    focus:
      'Explain the spinal cord: gray and white matter, dorsal and ventral roots, spinal nerves, ascending and descending tracts, meninges, cerebrospinal fluid, reflex arcs, conus medullaris and cauda equina.',
  }),
  makeStructure({
    id: 'spleen',
    name: 'Spleen',
    sex: 'all',
    system: 'lymphatic',
    meshNames: ['spleen'],
    detailModelPathsBySex: {
      male: ['/models/organs/spleen-male.glb'],
      female: ['/models/organs/spleen-female.glb'],
    },
    baseColor: '#7D3C4C',
    tagline: 'A blood filter and immune organ',
    description:
      'The spleen is a bean-shaped organ in the upper left abdomen, behind the stomach and under the diaphragm. It filters blood, removes old or damaged red blood cells, stores some blood and helps fight infection.',
    detailNote:
      'High-detail model: Human Reference Atlas spleen (male/female reference, CC BY 4.0), showing its diaphragmatic, gastric, renal and colic surfaces and the hilum.',
    facts: [
      F(
        'The spleen white pulp contains immune cells that detect blood-borne germs. Its red pulp filters blood and removes aged red blood cells.',
        'medLymphatic',
      ),
      F(
        'Unlike lymph nodes, which filter lymph, the spleen filters blood directly.',
        'medLymphatic',
      ),
      F(
        'The spleen stores platelets and blood, and removes bacteria. People without a spleen have a higher risk of serious infection.',
        'medImmune',
      ),
    ],
    questions: [
      'What does the spleen do with old red blood cells?',
      'How is the spleen different from a lymph node?',
      'Why is the spleen important for fighting infection?',
    ],
    focus:
      'Explain the spleen: location, red pulp and white pulp, filtering blood, removal of old red blood cells, platelet storage, immune responses, and the increased infection risk after splenectomy in general terms.',
  }),
  makeStructure({
    id: 'subcutaneous_tissue',
    name: 'Subcutaneous tissue',
    aliases: ['Hypodermis', 'Subcutaneous fat'],
    sex: 'all',
    system: 'integumentary',
    detailModelPathsBySex: {
      male: ['/models/organs/adipose-male.glb'],
      female: ['/models/organs/adipose-female.glb'],
    },
    baseColor: '#D9B36C',
    tagline: 'The insulating fat layer beneath the skin',
    description:
      'Subcutaneous tissue, or the hypodermis, is the layer of fat and loose connective tissue below the skin. It stores energy, cushions organs and bones, insulates the body and attaches the skin to deeper tissues.',
    detailNote:
      'High-detail model: Human Reference Atlas adipose tissue reference model, sex-matched (CC BY 4.0). The full-body skin layer also covers this region.',
    facts: [
      F(
        'Subcutaneous fat is a major energy store. When the body needs energy, fat is broken down and released into the blood as fatty acids.',
        'medSkin',
      ),
      F(
        'The layer contains larger blood vessels and nerves and helps keep the skin movable over underlying muscle and bone.',
        'medSkin',
      ),
      F(
        'Fat distribution differs between sexes and changes with age and hormones. Subcutaneous fat is distinct from visceral fat around organs.',
        'medEndocrine',
      ),
    ],
    questions: [
      'What is the hypodermis?',
      'How does subcutaneous fat differ from visceral fat?',
      'What jobs does subcutaneous fat do?',
    ],
    focus:
      'Explain subcutaneous tissue (hypodermis): adipocytes, loose connective tissue, blood vessels, nerves, roles in energy storage, insulation and cushioning, difference from visceral fat, and sex-related fat distribution.',
  }),
  makeStructure({
    id: 'teeth',
    name: 'Teeth',
    sex: 'all',
    system: 'digestive',
    meshNames: ['teeth'],
    tissueTone: 'bone',
    baseColor: '#E4DCC6',
    tagline: 'Hard structures that cut, tear and grind food',
    description:
      'Teeth are hard structures set in the jaw that cut, tear and grind food. Each tooth has a crown above the gum and one or more roots below it. Enamel covers the crown, dentine forms most of the tooth, and the pulp at the centre holds nerves and blood vessels.',
    detailNote: 'Focus view uses the teeth from the skeleton layer of the full-body model.',
    facts: [
      F(
        'Enamel is the hardest substance in the human body, made mostly of calcium phosphate mineral.',
        'medDental',
      ),
      F(
        'A typical adult has 32 teeth, including four wisdom teeth. Children have 20 primary (baby) teeth.',
        'medDental',
      ),
      F(
        'Plaque bacteria feed on sugars and make acid that dissolves enamel, causing tooth decay.',
        'medToothDecay',
      ),
    ],
    questions: [
      'What are the parts of a tooth?',
      'How many teeth do adults have?',
      'How does tooth decay happen?',
    ],
    focus:
      'Explain teeth: incisors, canines, premolars and molars, enamel, dentine, pulp, cementum, periodontal ligament, gums, primary and permanent teeth, and dental decay and prevention in general terms.',
  }),
  makeStructure({
    id: 'tendons',
    name: 'Tendons',
    sex: 'all',
    system: 'musculoskeletal',
    relatedOrganId: 'skeletal_muscles',
    baseColor: '#C6B8A5',
    tagline: 'Tough cords that connect muscle to bone',
    description:
      'Tendons are tough cords of fibrous connective tissue that attach muscles to bones. When a muscle contracts, it pulls on the tendon, which pulls the bone and produces movement.',
    detailNote:
      'No separate 3D mesh is included for tendons. They are tough cords at the ends of muscles and are shown with the muscle layer, which is modelled separately.',
    facts: [
      F(
        'Tendons are made mainly of parallel collagen fibres, giving them great strength along the direction of pull.',
        'niamsTopics',
      ),
      F(
        'Some tendons, like the Achilles tendon at the back of the ankle, act like springs that store and return energy when you walk or run.',
        'niamsTopics',
      ),
      F(
        'Tendons have a limited blood supply, so injuries such as tendinitis and tears can heal slowly.',
        'niamsTopics',
      ),
    ],
    questions: [
      'How is a tendon different from a ligament?',
      'Why is the Achilles tendon so strong?',
      'Why do tendon injuries take a long time to heal?',
    ],
    focus:
      'Explain tendons: collagen structure, attachment of muscle to bone, tendon sheaths, elastic energy storage, proprioception, tendinopathy and tears, compared with ligaments.',
  }),
  makeStructure({
    id: 'testes',
    name: 'Testes',
    aliases: ['Testicles'],
    sex: 'male',
    system: 'reproductive',
    relatedOrganId: 'genitals',
    baseColor: '#C08B84',
    tagline: 'The male gonads: sperm and testosterone',
    description:
      'The testes are the two male gonads, located in the scrotum. They produce sperm and make testosterone, the main male sex hormone. Sperm then travel to the epididymis, a coiled tube along the back of each testis, to mature.',
    detailNote:
      'No separate 3D mesh is included for the testes. They are part of the combined male reproductive tract mesh shown when you open the genitals model.',
    facts: [
      F(
        'Inside each testis, tightly packed seminiferous tubules make sperm. If uncoiled, they would stretch for hundreds of metres.',
        'medMale',
      ),
      F(
        'Leydig cells between the tubules make testosterone, which drives sperm production and male secondary sex characteristics.',
        'medEndocrine',
      ),
      F(
        'Sperm production takes roughly two months and continues throughout life, although it slows with age.',
        'medTesticular',
      ),
    ],
    questions: [
      'What do the testes do?',
      'What is the epididymis?',
      'How long does it take to make sperm?',
    ],
    focus:
      'Explain the testes: seminiferous tubules, Sertoli cells, Leydig cells, testosterone, epididymis, spermatogenesis timeline, thermoregulation and testicular self-awareness in general terms.',
  }),
]

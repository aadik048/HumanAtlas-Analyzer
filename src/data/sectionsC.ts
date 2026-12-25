import type { OrganSubregion } from '../types/anatomy'

const COLON_SECTIONS: OrganSubregion[] = [
  {
    id: 'caecum',
    name: 'Caecum',
    description:
      'The pouch-like first part of the large intestine in the lower right abdomen (left side of the screen). The appendix hangs from its base, and the ileocaecal valve lets chyme in from the small intestine.',
    anchor: [-0.48, -0.42, 0.35],
    tier: 0,
    side: 'left',
    match: ['caecum'],
  },
  {
    id: 'ascending_colon',
    name: 'Ascending colon',
    description:
      'The section that travels up the right side of the abdomen from the caecum to the liver. It absorbs water and salts from the remaining food residue.',
    anchor: [-0.5, -0.05, 0.35],
    tier: 0,
    side: 'left',
    match: ['ascending_colon'],
  },
  {
    id: 'hepatic_flexure',
    name: 'Hepatic flexure',
    description:
      'The bend where the ascending colon turns into the transverse colon under the liver, on the right side of the body (left side of the screen).',
    anchor: [-0.42, 0.5, 0.3],
    tier: 1,
    side: 'left',
    match: ['hepatic_flexure'],
  },
  {
    id: 'transverse_colon',
    name: 'Transverse colon',
    description:
      'The longest, most mobile section. It hangs across the upper abdomen from the hepatic flexure to the splenic flexure.',
    anchor: [0.0, 0.45, 0.4],
    tier: 0,
    side: 'right',
    match: ['transverse_colon'],
  },
  {
    id: 'splenic_flexure',
    name: 'Splenic flexure',
    description:
      'The sharp bend where the transverse colon turns downward into the descending colon beside the spleen, on the left side of the body (right side of the screen).',
    anchor: [0.42, 0.52, 0.3],
    tier: 1,
    side: 'right',
    match: ['splenic_flexure'],
  },
  {
    id: 'descending_colon',
    name: 'Descending colon',
    description:
      'The section that runs down the left side of the abdomen. It stores firming stool and pushes it toward the sigmoid colon.',
    anchor: [0.48, 0.05, 0.3],
    tier: 0,
    side: 'right',
    match: ['descending_colon'],
  },
  {
    id: 'sigmoid_colon',
    name: 'Sigmoid colon',
    description:
      'An S-shaped loop that links the descending colon to the rectum in the pelvis. It stores stool until a bowel movement and is a common site for diverticula.',
    anchor: [0.22, -0.45, 0.35],
    tier: 0,
    side: 'right',
    match: ['sigmoid_colon'],
  },
  {
    id: 'haustra',
    name: 'Haustra',
    description:
      'The small pouch-like bulges that give the colon its segmented look. They form because the outer muscle bands are shorter than the colon wall.',
    anchor: [-0.22, 0.28, 0.45],
    tier: 2,
    side: 'left',
  },
  {
    id: 'taenia_coli',
    name: 'Taeniae coli',
    description:
      'Three narrow ribbons of outer muscle running along the colon. Their tone gathers the wall into haustra and helps mix and move stool.',
    anchor: [0.26, 0.32, 0.45],
    tier: 2,
    side: 'right',
  },
]

/** Sections for the gallbladder, appendix, intestines, esophagus and urinary tract. */
export const SECTIONS_C: Record<string, OrganSubregion[]> = {
  gallbladder: [
    {
      id: 'fundus',
      name: 'Fundus',
      description:
        'The rounded blind end of the gallbladder. It usually peeks out below the front edge of the liver and is the part nearest the abdominal wall.',
      anchor: [-0.28, -0.42, 0.4],
      tier: 0,
      side: 'left',
    },
    {
      id: 'body',
      name: 'Body',
      description:
        'The main middle part of the gallbladder. Its folded lining absorbs water and salts, concentrating the stored bile up to ten times.',
      anchor: [-0.08, 0.0, 0.45],
      tier: 0,
      side: 'left',
    },
    {
      id: 'neck',
      name: 'Neck',
      description:
        'The narrow upper end that curves toward the cystic duct. Gallstones can become stuck in this part and block bile flow.',
      anchor: [0.22, 0.35, 0.35],
      tier: 0,
      side: 'right',
    },
    {
      id: 'cystic_duct',
      name: 'Cystic duct',
      description:
        'A short, spiral-folded tube that connects the neck of the gallbladder to the common bile duct. Bile flows both ways through it.',
      anchor: [0.36, 0.48, 0.25],
      tier: 1,
      side: 'right',
    },
    {
      id: 'wall',
      name: 'Gallbladder wall',
      description:
        'The wall has a folded mucosa, a layer of smooth muscle and an outer covering. When cholecystokinin arrives after a fatty meal, the muscle squeezes bile out.',
      anchor: [0.12, -0.32, 0.4],
      tier: 1,
      side: 'right',
    },
  ],
  appendix: [
    {
      id: 'base',
      name: 'Base',
      description:
        'The point where the appendix joins the caecum, usually below the ileocaecal valve. Surgeons use it as a landmark when removing the appendix.',
      anchor: [-0.5, 0.16, 0.25],
      tier: 0,
      side: 'left',
    },
    {
      id: 'body',
      name: 'Body',
      description:
        'The narrow middle part of the appendix. Its wall is rich in lymphoid tissue that supports the immune system.',
      anchor: [0.0, 0.0, 0.4],
      tier: 0,
      side: 'left',
    },
    {
      id: 'tip',
      name: 'Tip',
      description:
        'The free closed end of the appendix. Its position varies widely, which is why appendicitis pain can show up in different places.',
      anchor: [0.55, -0.16, 0.35],
      tier: 0,
      side: 'right',
    },
    {
      id: 'lumen',
      name: 'Lumen',
      description:
        'The narrow inner channel of the appendix. If it becomes blocked by stool or swollen lymphoid tissue, the appendix can become inflamed.',
      anchor: [0.1, 0.14, 0.45],
      tier: 1,
      side: 'right',
    },
    {
      id: 'lymphoid_tissue',
      name: 'Lymphoid tissue',
      description:
        'Dense patches of immune cells in the appendix wall. They may also help helpful gut bacteria repopulate the colon after illness.',
      anchor: [-0.15, -0.12, 0.45],
      tier: 1,
      side: 'left',
    },
  ],
  colon: COLON_SECTIONS,
  large_intestine: [
    ...COLON_SECTIONS,
    {
      id: 'rectum',
      name: 'Rectum',
      description:
        'The fixed, straight final part of the large intestine in the pelvis. Stretch receptors in its wall signal the urge to pass stool.',
      anchor: [0.04, -0.62, 0.25],
      tier: 0,
      side: 'right',
      match: ['rectum'],
    },
    {
      id: 'anal_canal',
      name: 'Anal canal',
      description:
        'The short outlet that passes through the pelvic floor to the anus. Internal and external sphincters around it control continence.',
      anchor: [-0.05, -0.7, 0.15],
      tier: 1,
      side: 'left',
    },
  ],
  small_intestine: [
    {
      id: 'duodenum',
      name: 'Duodenum',
      description:
        'The first, C-shaped part of the small intestine, wrapped around the head of the pancreas. It receives acidic chyme, bile and pancreatic juice and neutralises the acid.',
      anchor: [-0.12, 0.42, 0.2],
      tier: 0,
      side: 'left',
      match: ['duodenum'],
    },
    {
      id: 'jejunum',
      name: 'Jejunum',
      description:
        'The upper middle part of the small intestine, mostly in the left upper abdomen (right side of the screen). It has tall folds and absorbs many nutrients.',
      anchor: [0.3, 0.1, 0.35],
      tier: 0,
      side: 'right',
      match: ['jejun', 'jejenum'],
    },
    {
      id: 'ileum',
      name: 'Ileum',
      description:
        'The long final part of the small intestine. It absorbs bile salts, vitamin B12 and remaining nutrients, and ends at the ileocaecal valve.',
      anchor: [-0.25, -0.3, 0.35],
      tier: 0,
      side: 'left',
      match: ['ileum'],
    },
    {
      id: 'ileocaecal_valve',
      name: 'Ileocaecal valve',
      description:
        'A muscular valve where the ileum joins the caecum. It lets chyme pass into the large intestine and helps stop bacteria from flowing back.',
      anchor: [-0.48, -0.5, 0.3],
      tier: 1,
      side: 'left',
    },
    {
      id: 'plicae_circulares',
      name: 'Circular folds',
      description:
        'Permanent spiral folds of the lining, tallest in the jejunum. They slow the flow of chyme and greatly increase the surface for absorption.',
      anchor: [0.08, -0.05, 0.45],
      tier: 1,
      side: 'right',
    },
    {
      id: 'villi',
      name: 'Villi',
      description:
        'Tiny finger-like projections covering the inner surface, visible only under a microscope. Each villus holds blood and lymph vessels that carry absorbed nutrients away.',
      anchor: [0.45, -0.18, 0.35],
      tier: 2,
      side: 'right',
    },
  ],
  esophagus: [
    {
      id: 'cervical_part',
      name: 'Cervical part',
      description:
        'The short upper part in the neck, behind the trachea. It begins at the lower edge of the larynx.',
      anchor: [0.02, 0.75, 0.15],
      tier: 0,
      side: 'right',
    },
    {
      id: 'thoracic_part',
      name: 'Thoracic part',
      description:
        'The longest part, passing through the chest behind the heart and in front of the spine. Waves of muscle contraction push food down toward the stomach.',
      anchor: [0.04, 0.15, 0.2],
      tier: 0,
      side: 'right',
    },
    {
      id: 'abdominal_part',
      name: 'Abdominal part',
      description:
        'The very short last part after the esophagus passes through the diaphragm. It joins the stomach at the cardia.',
      anchor: [0.0, -0.52, 0.2],
      tier: 0,
      side: 'left',
    },
    {
      id: 'upper_sphincter',
      name: 'Upper esophageal sphincter',
      description:
        'A ring of skeletal muscle at the top of the esophagus. It relaxes during swallowing and otherwise helps stop air from entering the digestive tract.',
      anchor: [-0.04, 0.92, 0.15],
      tier: 1,
      side: 'left',
    },
    {
      id: 'lower_sphincter',
      name: 'Lower esophageal sphincter',
      description:
        'A ring of smooth muscle where the esophagus meets the stomach. It opens to let food in and closes to stop acid from splashing back up.',
      anchor: [-0.04, -0.68, 0.2],
      tier: 1,
      side: 'left',
    },
    {
      id: 'muscularis_propria',
      name: 'Muscularis propria',
      description:
        'Two layers of muscle, one circular and one lengthwise. The upper esophagus uses skeletal muscle; the lower part uses smooth muscle.',
      anchor: [0.06, 0.0, 0.2],
      tier: 2,
      side: 'right',
    },
    {
      id: 'mucosa',
      name: 'Mucosa',
      description:
        'The inner lining of the esophagus. It has a thick protective layer of flat cells that resists friction from swallowed food.',
      anchor: [-0.06, -0.2, 0.2],
      tier: 2,
      side: 'left',
    },
  ],
  bladder: [
    {
      id: 'dome',
      name: 'Dome',
      description:
        'The rounded upper and middle part of the bladder. It is lined with stretchy transitional epithelium and folds when the bladder is empty.',
      anchor: [0.0, 0.22, 0.5],
      tier: 0,
      side: 'right',
      match: ['dome'],
    },
    {
      id: 'detrusor_muscle',
      name: 'Detrusor muscle',
      description:
        'The thick muscular wall of the bladder. It relaxes to store urine and contracts strongly to empty the bladder.',
      anchor: [0.3, 0.05, 0.45],
      tier: 0,
      side: 'right',
    },
    {
      id: 'trigone',
      name: 'Trigone',
      description:
        'A smooth triangular area at the base of the bladder between the two ureteric openings and the bladder neck. It stays smooth as the bladder stretches.',
      anchor: [-0.04, -0.32, 0.45],
      tier: 0,
      side: 'left',
      match: ['trigone'],
    },
    {
      id: 'bladder_neck',
      name: 'Bladder neck',
      description:
        'The lowest, funnel-shaped part of the bladder. It leads into the urethra and is held closed by the internal urethral sphincter.',
      anchor: [-0.02, -0.55, 0.3],
      tier: 0,
      side: 'left',
      match: ['bladder_neck'],
    },
    {
      id: 'apex',
      name: 'Apex',
      description:
        'The pointed front-top end of the bladder. In adults it is tied to the front abdominal wall by a fibrous cord, the urachus.',
      anchor: [0.0, 0.55, 0.25],
      tier: 1,
      side: 'left',
    },
    {
      id: 'ureteric_openings',
      name: 'Ureteric openings',
      description:
        'Two small slits in the trigone where the ureters deliver urine. Their angled path helps stop urine from flowing back to the kidneys.',
      anchor: [0.2, -0.34, 0.35],
      tier: 1,
      side: 'right',
      match: ['ureteral_orifice'],
    },
    {
      id: 'internal_sphincter',
      name: 'Internal urethral sphincter',
      description:
        'Smooth muscle around the bladder neck that stays closed at rest. It relaxes automatically when the bladder empties.',
      anchor: [-0.24, -0.55, 0.25],
      tier: 1,
      side: 'left',
      match: ['bladder_neck_smooth_muscle'],
    },
    {
      id: 'rugae',
      name: 'Rugae',
      description:
        'Folds in the bladder lining when it is empty. They flatten out as the bladder fills, allowing it to hold much more urine without a big rise in pressure.',
      anchor: [-0.3, 0.15, 0.45],
      tier: 2,
      side: 'left',
    },
  ],
  ureters: [
    {
      id: 'renal_pelvis',
      name: 'Renal pelvis',
      description:
        'The funnel at the upper end of the ureter. It collects urine from the kidney’s calyces and narrows into the ureter at the pelviureteric junction.',
      anchor: [0.3, 0.55, 0.2],
      tier: 0,
      side: 'right',
      match: ['renal_pelvis'],
    },
    {
      id: 'abdominal_part',
      name: 'Abdominal part',
      description:
        'The upper section of the ureter that runs down the back of the abdomen in front of the psoas muscle.',
      anchor: [0.34, 0.25, 0.25],
      tier: 0,
      side: 'right',
    },
    {
      id: 'pelvic_part',
      name: 'Pelvic part',
      description:
        'The lower section that curves through the pelvis toward the bladder. It is a common place for kidney stones to get stuck.',
      anchor: [0.34, -0.35, 0.2],
      tier: 0,
      side: 'right',
    },
    {
      id: 'major_calyces',
      name: 'Major calyces',
      description:
        'Chambers in the kidney that join the renal pelvis. They are shown with the upper ureter in this model.',
      anchor: [0.42, 0.68, 0.2],
      tier: 1,
      side: 'right',
      match: ['major_calyx'],
    },
    {
      id: 'minor_calyces',
      name: 'Minor calyces',
      description:
        'Small cups around the renal papillae that catch urine first. Several minor calyces join to form a major calyx.',
      anchor: [0.3, 0.78, 0.2],
      tier: 1,
      side: 'left',
      match: ['minor_calyx'],
    },
    {
      id: 'ureterovesical_junction',
      name: 'Ureterovesical junction',
      description:
        'The point where the ureter passes through the bladder wall. It acts as a one-way valve that stops urine from flowing back toward the kidney.',
      anchor: [0.18, -0.82, 0.15],
      tier: 1,
      side: 'right',
    },
    {
      id: 'intramural_part',
      name: 'Intramural part',
      description:
        'The short last segment that tunnels through the detrusor muscle of the bladder wall before opening into the trigone.',
      anchor: [0.24, -0.68, 0.2],
      tier: 2,
      side: 'right',
    },
    {
      id: 'smooth_muscle_wall',
      name: 'Smooth muscle wall',
      description:
        'The ureter wall has inner lengthwise and outer circular smooth muscle. Rhythmic contractions squeeze urine downward in spurts.',
      anchor: [0.44, -0.05, 0.25],
      tier: 2,
      side: 'right',
    },
  ],
}

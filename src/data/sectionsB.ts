import type { OrganSubregion } from '../types/anatomy'

/** Sections for the liver, kidneys, stomach, spleen and pancreas. */
export const SECTIONS_B: Record<string, OrganSubregion[]> = {
  liver: [
    {
      id: 'right_lobe',
      name: 'Right lobe',
      description:
        'The largest lobe, filling the right side of the upper abdomen (left side of the screen). It is divided into functional Couinaud segments V–VIII that surgeons can remove separately.',
      anchor: [-0.38, 0.12, 0.4],
      tier: 0,
      side: 'left',
      match: ['right_posteroinferior_segment', 'right_posterosuperior_segment', 'right_anterosuperior_segment', 'right_anteroinferior_segment'],
    },
    {
      id: 'left_lobe',
      name: 'Left lobe',
      description:
        'The smaller, flatter lobe that stretches across the midline toward the stomach. It is separated from the right lobe on the front surface by the falciform ligament.',
      anchor: [0.38, 0.05, 0.42],
      tier: 0,
      side: 'right',
      match: ['left_anterolateral_segment', 'left_posterolateral_segment', 'left_superiomedial_segment', 'left_inferomedial_segment'],
    },
    {
      id: 'caudate_lobe',
      name: 'Caudate lobe',
      description:
        'A small lobe on the back of the liver, wrapped around the inferior vena cava. It has its own blood supply and drains directly into the vena cava.',
      anchor: [0.08, 0.3, 0.1],
      tier: 1,
      side: 'right',
      match: ['caudate_lobe'],
    },
    {
      id: 'quadrate_lobe',
      name: 'Quadrate lobe',
      description:
        'A small, square lobe on the underside of the liver between the gallbladder and the falciform ligament. Functionally it works as part of the left lobe.',
      anchor: [0.08, -0.32, 0.35],
      tier: 1,
      side: 'right',
      match: ['quadrate_lobe'],
    },
    {
      id: 'falciform_ligament',
      name: 'Falciform ligament',
      description:
        'A sheet of connective tissue that attaches the liver to the front abdominal wall and marks the boundary between the left and right lobes.',
      anchor: [0.12, 0.35, 0.5],
      tier: 1,
      side: 'left',
      match: ['falciform_ligament', 'round_ligament'],
    },
    {
      id: 'portal_vein',
      name: 'Portal vein',
      description:
        'A large vein that delivers nutrient-rich blood from the intestines and spleen to the liver. It provides about three quarters of the liver’s blood supply.',
      anchor: [-0.08, -0.15, 0.25],
      tier: 2,
      side: 'left',
    },
    {
      id: 'hepatic_artery',
      name: 'Hepatic artery',
      description:
        'A branch of the celiac trunk that brings oxygen-rich blood to the liver. It supplies the bile ducts and about one quarter of the liver’s blood flow.',
      anchor: [-0.2, -0.35, 0.3],
      tier: 2,
      side: 'left',
    },
    {
      id: 'hepatic_veins',
      name: 'Hepatic veins',
      description:
        'Veins that drain blood from the liver into the inferior vena cava just below the diaphragm. They carry blood away after the liver has processed it.',
      anchor: [0.05, 0.45, 0.05],
      tier: 2,
      side: 'right',
    },
    {
      id: 'bile_ducts',
      name: 'Bile ducts',
      description:
        'Small tubes that collect bile made by liver cells and carry it toward the gallbladder and the small intestine.',
      anchor: [0.18, -0.42, 0.35],
      tier: 2,
      side: 'right',
    },
  ],
  kidneys: [
    {
      id: 'renal_cortex',
      name: 'Renal cortex',
      description:
        'The outer layer of the kidney. It holds the glomeruli, where blood plasma is first filtered, and most of the tubules that adjust the filtrate.',
      anchor: [0.6, 0.35, 0.35],
      tier: 0,
      side: 'right',
      match: ['cortex_of_kidney', 'renal_column'],
    },
    {
      id: 'renal_medulla',
      name: 'Renal medulla',
      description:
        'The inner part of the kidney, arranged as fan-shaped renal pyramids. Its tubules concentrate urine by reclaiming water and salts.',
      anchor: [0.58, 0.12, 0.3],
      tier: 0,
      side: 'left',
      match: ['renal_pyramid'],
    },
    {
      id: 'renal_pelvis',
      name: 'Renal pelvis',
      description:
        'A funnel-shaped pouch at the inner side of the kidney. It collects urine from the calyces and narrows into the ureter.',
      anchor: [0.32, 0.05, 0.2],
      tier: 0,
      side: 'left',
    },
    {
      id: 'renal_pyramids',
      name: 'Renal pyramids',
      description:
        'Cone-shaped bundles of tubules in the renal medulla. Their tips point inward toward the calyces, and their stripes are collecting ducts.',
      anchor: [0.58, -0.12, 0.3],
      tier: 1,
      side: 'right',
      match: ['renal_pyramid'],
    },
    {
      id: 'renal_papilla',
      name: 'Renal papilla',
      description:
        'The tip of each renal pyramid. Urine drips from tiny openings in the papilla into a minor calyx.',
      anchor: [0.5, -0.27, 0.3],
      tier: 1,
      side: 'right',
      match: ['renal_papilla'],
    },
    {
      id: 'minor_calyces',
      name: 'Minor calyces',
      description:
        'Small cup-shaped chambers that surround each renal papilla and catch urine as it leaves the kidney tissue.',
      anchor: [0.46, -0.06, 0.3],
      tier: 1,
      side: 'right',
    },
    {
      id: 'major_calyces',
      name: 'Major calyces',
      description:
        'Two or three larger chambers formed when several minor calyces join. They empty urine into the renal pelvis.',
      anchor: [0.43, 0.14, 0.25],
      tier: 1,
      side: 'left',
    },
    {
      id: 'renal_artery',
      name: 'Renal artery',
      description:
        'A large branch of the aorta that brings oxygen-rich blood to the kidney. It splits into smaller arteries inside the renal sinus.',
      anchor: [0.22, 0.2, 0.2],
      tier: 1,
      side: 'left',
    },
    {
      id: 'renal_vein',
      name: 'Renal vein',
      description:
        'A large vein that carries filtered blood away from the kidney and drains into the inferior vena cava.',
      anchor: [0.22, -0.08, 0.22],
      tier: 1,
      side: 'left',
    },
    {
      id: 'nephron',
      name: 'Nephron',
      description:
        'The microscopic filtering unit of the kidney; each kidney has about a million. It consists of a glomerulus and a long tubule that fine-tunes urine.',
      anchor: [0.72, -0.1, 0.3],
      tier: 2,
      side: 'right',
    },
    {
      id: 'renal_capsule',
      name: 'Renal capsule',
      description:
        'A tough, smooth fibrous cover around the outside of the kidney. It protects the delicate tissue inside and keeps the kidney’s shape.',
      anchor: [-0.6, 0.32, 0.3],
      tier: 2,
      side: 'left',
      match: ['kidney_capsule'],
    },
  ],
  stomach: [
    {
      id: 'cardia',
      name: 'Cardia',
      description:
        'The small zone where the esophagus enters the stomach. Glands here make mucus that helps protect the junction from acid.',
      anchor: [-0.16, 0.38, 0.35],
      tier: 0,
      side: 'left',
    },
    {
      id: 'fundus',
      name: 'Fundus',
      description:
        'The dome-shaped upper part of the stomach that rises above the cardia. It often holds swallowed air and relaxes to store food.',
      anchor: [0.36, 0.42, 0.35],
      tier: 0,
      side: 'right',
    },
    {
      id: 'body',
      name: 'Body (corpus)',
      description:
        'The large central part of the stomach. Its glands make acid, pepsin and intrinsic factor, and its muscular wall churns food into chyme.',
      anchor: [0.2, 0.05, 0.45],
      tier: 0,
      side: 'right',
    },
    {
      id: 'pyloric_antrum',
      name: 'Pyloric antrum',
      description:
        'The wider lower part of the stomach before the pylorus. Strong contractions here grind food and pump small amounts of chyme onward.',
      anchor: [-0.22, -0.28, 0.42],
      tier: 0,
      side: 'left',
    },
    {
      id: 'pylorus',
      name: 'Pylorus',
      description:
        'The narrow outlet of the stomach. It controls how quickly chyme passes into the first part of the small intestine, the duodenum.',
      anchor: [-0.46, -0.28, 0.35],
      tier: 0,
      side: 'left',
    },
    {
      id: 'pyloric_sphincter',
      name: 'Pyloric sphincter',
      description:
        'A ring of thick smooth muscle around the pylorus. It stops large food particles from leaving too early and limits bile from flowing back up.',
      anchor: [-0.58, -0.18, 0.3],
      tier: 1,
      side: 'left',
    },
    {
      id: 'lesser_curvature',
      name: 'Lesser curvature',
      description:
        'The shorter, concave inner border of the stomach. It faces the liver and carries the left and right gastric blood vessels.',
      anchor: [-0.08, 0.14, 0.45],
      tier: 1,
      side: 'left',
    },
    {
      id: 'greater_curvature',
      name: 'Greater curvature',
      description:
        'The long, convex outer border of the stomach. The omentum hangs from it, and the gastroepiploic vessels run along it.',
      anchor: [0.42, -0.22, 0.4],
      tier: 1,
      side: 'right',
    },
    {
      id: 'rugae',
      name: 'Rugae (gastric folds)',
      description:
        'Thick folds of the inner stomach lining. They flatten as the stomach fills, letting it stretch without a large rise in pressure.',
      anchor: [0.08, -0.1, 0.5],
      tier: 2,
      side: 'right',
    },
    {
      id: 'muscularis_externa',
      name: 'Muscular wall',
      description:
        'The muscularis externa has three layers that run in different directions. Together they twist and squeeze the stomach in powerful mixing waves.',
      anchor: [0.18, -0.42, 0.35],
      tier: 2,
      side: 'right',
    },
  ],
  spleen: [
    {
      id: 'diaphragmatic_surface',
      name: 'Diaphragmatic surface',
      description:
        'The smooth, convex outer surface of the spleen. It faces the diaphragm and the left side of the chest wall.',
      anchor: [0.1, 0.35, 0.4],
      tier: 0,
      side: 'right',
      match: ['diaphragmatic_surface'],
    },
    {
      id: 'visceral_surface',
      name: 'Visceral surface',
      description:
        'The inner surface of the spleen. It carries impressions from the stomach, left kidney and colon, which lie against it.',
      anchor: [-0.22, 0.0, 0.35],
      tier: 0,
      side: 'left',
      match: ['gastric_surface', 'renal_surface', 'colic_surface'],
    },
    {
      id: 'hilum',
      name: 'Splenic hilum',
      description:
        'The groove on the inner surface where the splenic artery, splenic vein and lymph vessels enter and leave the spleen.',
      anchor: [-0.4, 0.0, 0.25],
      tier: 0,
      side: 'left',
      match: ['hilum'],
    },
    {
      id: 'red_pulp',
      name: 'Red pulp',
      description:
        'A spongy tissue of blood-filled cords and sinuses. It filters the blood, destroys old red blood cells and stores platelets.',
      anchor: [0.25, -0.2, 0.4],
      tier: 1,
      side: 'right',
    },
    {
      id: 'white_pulp',
      name: 'White pulp',
      description:
        'Patches of immune tissue around small arteries in the spleen. It is packed with B and T lymphocytes that respond to blood-borne germs.',
      anchor: [-0.08, 0.25, 0.35],
      tier: 1,
      side: 'left',
    },
    {
      id: 'splenic_capsule',
      name: 'Splenic capsule',
      description:
        'A thin, tough outer coat of connective tissue and smooth muscle. It protects the soft spleen and can contract slightly to release stored blood.',
      anchor: [0.42, 0.1, 0.3],
      tier: 1,
      side: 'right',
    },
    {
      id: 'trabeculae',
      name: 'Trabeculae',
      description:
        'Fibrous strands that extend from the capsule into the spleen. They form a scaffold and carry small blood vessels through the tissue.',
      anchor: [-0.15, -0.28, 0.35],
      tier: 2,
      side: 'left',
    },
    {
      id: 'splenic_artery',
      name: 'Splenic artery',
      description:
        'A large, twisting branch of the celiac trunk. It carries oxygen-rich blood from the aorta to the spleen, pancreas and part of the stomach.',
      anchor: [-0.36, 0.3, 0.25],
      tier: 2,
      side: 'left',
    },
    {
      id: 'splenic_vein',
      name: 'Splenic vein',
      description:
        'A vein that drains blood from the spleen and joins the superior mesenteric vein to form the hepatic portal vein.',
      anchor: [-0.34, -0.3, 0.25],
      tier: 2,
      side: 'left',
    },
  ],
  pancreas: [
    {
      id: 'head',
      name: 'Head',
      description:
        'The broad right end of the pancreas, cradled in the C-shaped curve of the duodenum. It contains many of the gland’s enzyme-making acini.',
      anchor: [-0.6, -0.05, 0.25],
      tier: 0,
      side: 'left',
      match: ['head_of_pancreas'],
    },
    {
      id: 'neck',
      name: 'Neck',
      description:
        'The short, narrow part between the head and body. Important blood vessels pass behind it.',
      anchor: [-0.22, 0.15, 0.25],
      tier: 0,
      side: 'left',
      match: ['neck_of_pancreas'],
    },
    {
      id: 'body',
      name: 'Body',
      description:
        'The long central part that crosses the back of the abdomen behind the stomach. The main pancreatic duct runs through it.',
      anchor: [0.18, 0.2, 0.25],
      tier: 0,
      side: 'right',
      match: ['body_of_pancreas'],
    },
    {
      id: 'tail',
      name: 'Tail',
      description:
        'The narrow left end of the pancreas, reaching toward the spleen. It has a high share of islets, the hormone-making cell clusters.',
      anchor: [0.68, 0.25, 0.2],
      tier: 0,
      side: 'right',
      match: ['tail_of_pancreas'],
    },
    {
      id: 'uncinate_process',
      name: 'Uncinate process',
      description:
        'A hook-like extension of the head that reaches leftward behind the superior mesenteric vessels.',
      anchor: [-0.45, -0.35, 0.2],
      tier: 1,
      side: 'left',
      match: ['ucinate', 'uncinate'],
    },
    {
      id: 'main_pancreatic_duct',
      name: 'Main pancreatic duct',
      description:
        'A tube that runs the length of the pancreas and collects digestive juice from the acini. It joins the common bile duct at the duodenum.',
      anchor: [0.25, 0.08, 0.35],
      tier: 1,
      side: 'right',
    },
    {
      id: 'accessory_pancreatic_duct',
      name: 'Accessory pancreatic duct',
      description:
        'A smaller duct that drains the upper part of the head and opens into the duodenum separately from the main duct.',
      anchor: [-0.35, 0.05, 0.35],
      tier: 1,
      side: 'left',
    },
    {
      id: 'common_bile_duct',
      name: 'Common bile duct',
      description:
        'The bile duct from the liver and gallbladder that passes through the head of the pancreas to empty into the duodenum beside the pancreatic duct.',
      anchor: [-0.58, 0.25, 0.3],
      tier: 1,
      side: 'left',
    },
    {
      id: 'islets_of_langerhans',
      name: 'Islets of Langerhans',
      description:
        'Clusters of endocrine cells scattered through the pancreas. Beta cells make insulin, alpha cells make glucagon and delta cells make somatostatin.',
      anchor: [0.48, 0.02, 0.35],
      tier: 2,
      side: 'right',
    },
    {
      id: 'acinar_tissue',
      name: 'Acinar tissue',
      description:
        'The exocrine glands that make up most of the pancreas. Acinar cells produce digestive enzymes and release them into the pancreatic ducts.',
      anchor: [0.0, 0.32, 0.35],
      tier: 2,
      side: 'left',
    },
  ],
}

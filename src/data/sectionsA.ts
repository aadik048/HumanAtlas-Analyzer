import type { OrganSubregion } from '../types/anatomy'

/** Sections for the brain, heart and lungs. */
export const SECTIONS_A: Record<string, OrganSubregion[]> = {
  brain: [
    {
      id: 'cerebrum',
      name: 'Cerebrum',
      description:
        'The largest part of the brain. Its wrinkled outer layer, the cerebral cortex, handles conscious thought, memory, language, the senses and voluntary movement.',
      anchor: [-0.38, 0.3, 0.3],
      tier: 0,
      side: 'left',
      match: ['_gyrus', '_cortex', 'insula', 'frontal_pole', 'temporal_pole', 'occipital_pole', 'planum_', 'operculum', 'paracentral_lobule', 'precuneus', 'cuneus', 'supramarginal', 'angular_gyrus', 'olfactory_bulb', 'olfactory_tract', 'olfactory_nucleus', 'olfactory_gyrus', 'piriform', 'claustrum', 'septal_nuclei', 'basal_forebrain', 'white_matter_of_forebrain', 'anterior_commissure', 'fornix'],
    },
    {
      id: 'cerebellum',
      name: 'Cerebellum',
      description:
        'The “little brain” at the back and base of the brain. It compares intended movement with sensory feedback to coordinate posture, balance and smooth, learned movement.',
      anchor: [-0.22, -0.4, -0.2],
      tier: 0,
      side: 'left',
      match: ['cerebell'],
    },
    {
      id: 'brainstem',
      name: 'Brainstem',
      description:
        'The stalk that connects the brain to the spinal cord. It carries all signals between them and controls automatic functions such as breathing, heart rate and wakefulness.',
      anchor: [-0.1, -0.42, 0.25],
      tier: 0,
      side: 'left',
      match: ['pons', 'medulla', 'midbrain', 'colliculus', 'substantia_nigra', 'red_nucleus', 'cerebral_peduncle', 'pretectal', 'cerebral_aqueduct', 'brainstem'],
    },
    {
      id: 'thalamus',
      name: 'Thalamus',
      description:
        'A paired relay station deep in the centre of the brain. Nearly every sensory signal (except smell) passes through the thalamus on its way to the cortex.',
      anchor: [0.12, 0.06, 0.25],
      tier: 0,
      side: 'right',
      match: ['thalamus', 'ventral_posterior_lateral_nucleus', 'ventral_posterior_medial_nucleus'],
      exclude: ['hypothalamus'],
    },
    {
      id: 'hypothalamus',
      name: 'Hypothalamus',
      description:
        'A small region below the thalamus that keeps the body in balance. It controls body temperature, hunger, thirst, sleep and the release of hormones through the pituitary gland.',
      anchor: [-0.1, -0.1, 0.3],
      tier: 0,
      side: 'left',
      match: ['hypothalamus', 'hth', 'mammillary_region'],
    },
    {
      id: 'pituitary_gland',
      name: 'Pituitary gland',
      description:
        'A pea-sized master gland that hangs below the hypothalamus. It releases hormones that control growth, metabolism, stress responses and the other endocrine glands.',
      anchor: [0.06, -0.2, 0.35],
      tier: 0,
      side: 'right',
    },
    {
      id: 'frontal_lobe',
      name: 'Frontal lobe',
      description:
        'The front part of the cerebrum. It plans actions, controls voluntary movement, produces speech and guides judgement, personality and social behaviour.',
      anchor: [-0.2, 0.38, 0.5],
      tier: 1,
      side: 'left',
      match: ['superior_frontal_gyrus', 'middle_frontal_gyrus', 'inferior_frontal_gyrus', 'gyrus_rectus', 'orbital_gyrus', 'frontal_pole', 'frontal_operculum', 'primary_motor_cortex', 'paracentral_lobule_rostral', 'frontomarginal_gyrus'],
    },
    {
      id: 'parietal_lobe',
      name: 'Parietal lobe',
      description:
        'The upper-back part of the cerebrum, behind the frontal lobe. It processes touch, pressure, pain and body position, and helps with spatial awareness and attention.',
      anchor: [0.18, 0.45, 0.3],
      tier: 1,
      side: 'right',
      match: ['postcentral_gyrus', 'supraparietal_lobule', 'supramarginal_gyrus', 'angular_gyrus', 'precuneus', 'paracentral_lobule_caudal', 'parietal_operculum'],
    },
    {
      id: 'temporal_lobe',
      name: 'Temporal lobe',
      description:
        'The side part of the cerebrum near the ear. It holds the primary hearing area, helps with language and memory, and contains the hippocampus and amygdala deep inside.',
      anchor: [0.4, -0.16, 0.25],
      tier: 1,
      side: 'right',
      match: ['superior_temporal_gyrus', 'middle_temporal_gyrus', 'inferior_temporal_gyrus', 'temporal_pole', 'transverse_temporal_gyrus', 'planum_temporale', 'planum_polare', 'fusiform_gyrus_temporal', 'perirhinal_gyrus', 'parahippocampal_gyrus', 'gyrus_ambiens'],
    },
    {
      id: 'occipital_lobe',
      name: 'Occipital lobe',
      description:
        'The back part of the cerebrum. It receives and interprets visual signals from the eyes, handling colour, shape, motion and object recognition.',
      anchor: [0.28, 0.1, -0.3],
      tier: 1,
      side: 'right',
      match: ['occipital_pole', 'cuneus', 'lingual_gyrus', 'lateral_occipitotemporal_fusiform_gyrus_occipital', 'inferior_occipital_gyrus', 'superior_occipital_gyrus'],
    },
    {
      id: 'corpus_callosum',
      name: 'Corpus callosum',
      description:
        'A thick arch of nerve fibres that links the left and right cerebral hemispheres, letting them share information many times a second.',
      anchor: [0.0, 0.2, 0.25],
      tier: 1,
      side: 'left',
      match: ['corpus_callosum'],
    },
    {
      id: 'basal_ganglia',
      name: 'Basal ganglia',
      description:
        'A group of deep grey-matter nuclei, including the caudate, putamen and globus pallidus. They help start, select and smooth out movement and support habit learning.',
      anchor: [-0.18, -0.02, 0.3],
      tier: 1,
      side: 'left',
      match: ['caudate', 'putamen', 'globus_pallidus', 'nucleus_accumbens', 'subthalamic_nucleus'],
    },
    {
      id: 'hippocampus',
      name: 'Hippocampus',
      description:
        'A curved structure deep in the temporal lobe. It is essential for forming new long-term memories and for building a mental map of places.',
      anchor: [-0.3, -0.25, 0.15],
      tier: 1,
      side: 'left',
      match: ['hippocampus', 'hippocampal', 'fornix'],
      exclude: ['parahippocampal', 'amygdalohippocampal'],
    },
    {
      id: 'amygdala',
      name: 'Amygdala',
      description:
        'An almond-shaped cluster of nuclei near the hippocampus. It attaches emotional meaning to events, especially fear and threat, and helps trigger the stress response.',
      anchor: [0.3, -0.3, 0.2],
      tier: 1,
      side: 'right',
      match: ['amygdal', 'basolateral_nucleus', 'basomedial_nucleus', 'central_nuclear_group', 'anterior_cortical_nucleus', 'posterior_cortical_nucleus', 'Allen_lateral_nucleus', 'Allen_medial_nucleus'],
    },
    {
      id: 'midbrain',
      name: 'Midbrain',
      description:
        'The upper part of the brainstem. It coordinates reflexes such as turning the eyes and head toward a sound, controls pupil size and contains reward-related dopamine pathways.',
      anchor: [0.04, -0.2, 0.25],
      tier: 1,
      side: 'right',
      match: ['midbrain', 'superior_colliculus', 'inferior_colliculus', 'substantia_nigra', 'red_nucleus', 'cerebral_peduncle', 'pretectal', 'cerebral_aqueduct', 'zona_incerta'],
    },
    {
      id: 'pons',
      name: 'Pons',
      description:
        'The middle part of the brainstem, bulging in front of the cerebellum. It relays signals between the cerebrum, cerebellum and spinal cord and helps control breathing rhythm.',
      anchor: [-0.02, -0.31, 0.3],
      tier: 1,
      side: 'left',
      match: ['basilar_part_of_pons', 'pontine_tegmentum', 'middle_cerebellar_peduncle'],
    },
    {
      id: 'medulla_oblongata',
      name: 'Medulla oblongata',
      description:
        'The lowest part of the brainstem, joining the spinal cord. It runs vital automatic reflexes for breathing, heart rate, blood pressure and swallowing.',
      anchor: [0.06, -0.46, 0.25],
      tier: 1,
      side: 'right',
      match: ['medulla_oblongata', 'inferior_olive', 'inferior_cerebellar_peduncle', 'central_canal_of_medulla', 'midline_nuclear_complex'],
    },
    {
      id: 'insula',
      name: 'Insula',
      description:
        'A hidden lobe folded deep inside the lateral sulcus. It takes part in taste, pain, body awareness, emotion and the sense of self.',
      anchor: [0.16, 0.0, 0.42],
      tier: 2,
      side: 'right',
      match: ['insular_gyri', 'limen_insula', 'insular_cortex'],
    },
    {
      id: 'lateral_ventricles',
      name: 'Lateral ventricles',
      description:
        'The two largest fluid-filled spaces in the brain, one in each hemisphere. They make cerebrospinal fluid and circulate it around the brain and spinal cord.',
      anchor: [0.18, 0.26, 0.12],
      tier: 2,
      side: 'right',
      match: ['lateral_ventricle'],
    },
    {
      id: 'third_ventricle',
      name: 'Third ventricle',
      description:
        'A narrow slit-like cavity between the two halves of the thalamus. It receives cerebrospinal fluid from the lateral ventricles and channels it toward the fourth ventricle.',
      anchor: [-0.04, 0.05, 0.12],
      tier: 2,
      side: 'left',
      match: ['third_ventricle'],
    },
    {
      id: 'fourth_ventricle',
      name: 'Fourth ventricle',
      description:
        'A diamond-shaped cavity between the brainstem and cerebellum. Cerebrospinal fluid flows through it before entering the space around the brain and spinal cord.',
      anchor: [0.16, -0.38, 0.05],
      tier: 2,
      side: 'right',
      match: ['fourth_ventricle'],
    },
  ],
  heart: [
    {
      id: 'right_atrium',
      name: 'Right atrium',
      description:
        'The upper right chamber. It collects oxygen-poor blood from the body through the venae cavae and sends it down into the right ventricle.',
      anchor: [-0.3, 0.28, 0.4],
      tier: 0,
      side: 'left',
      match: ['right_cardiac_atrium'],
    },
    {
      id: 'right_ventricle',
      name: 'Right ventricle',
      description:
        'The lower right chamber. It pumps oxygen-poor blood through the pulmonary valve into the pulmonary artery and on to the lungs.',
      anchor: [-0.2, -0.28, 0.45],
      tier: 0,
      side: 'left',
      match: ['right_ventricle'],
    },
    {
      id: 'left_atrium',
      name: 'Left atrium',
      description:
        'The upper left chamber. It receives oxygen-rich blood from the lungs through the pulmonary veins and pushes it into the left ventricle.',
      anchor: [0.3, 0.28, 0.25],
      tier: 0,
      side: 'right',
      match: ['left_cardiac_atrium'],
    },
    {
      id: 'left_ventricle',
      name: 'Left ventricle',
      description:
        'The lower left chamber and the strongest pump in the heart. It drives oxygen-rich blood through the aortic valve into the aorta and the whole body.',
      anchor: [0.35, -0.26, 0.4],
      tier: 0,
      side: 'right',
      match: ['left_ventricle'],
    },
    {
      id: 'interventricular_septum',
      name: 'Interventricular septum',
      description:
        'The thick muscular wall that separates the right and left ventricles. It stops oxygen-poor and oxygen-rich blood from mixing.',
      anchor: [0.04, -0.05, 0.4],
      tier: 0,
      side: 'right',
      match: ['interventricular_septum'],
    },
    {
      id: 'aorta',
      name: 'Aorta',
      description:
        'The body’s largest artery. It leaves the left ventricle, arches over the heart and carries oxygen-rich blood to every organ.',
      anchor: [0.05, 0.52, 0.15],
      tier: 0,
      side: 'left',
    },
    {
      id: 'pulmonary_artery',
      name: 'Pulmonary artery',
      description:
        'The large artery that leaves the right ventricle and splits into left and right branches. It is unusual because it carries oxygen-poor blood to the lungs.',
      anchor: [0.28, 0.42, 0.4],
      tier: 0,
      side: 'right',
    },
    {
      id: 'tricuspid_valve',
      name: 'Tricuspid valve',
      description:
        'The valve between the right atrium and right ventricle. Its three flaps open to let blood flow down and snap shut to stop it flowing back.',
      anchor: [-0.14, 0.02, 0.45],
      tier: 1,
      side: 'left',
      match: ['tricuspid_valve'],
    },
    {
      id: 'mitral_valve',
      name: 'Mitral valve',
      description:
        'The valve between the left atrium and left ventricle. Its two flaps close with a loud snap and stop oxygen-rich blood from leaking back into the atrium.',
      anchor: [0.2, 0.0, 0.42],
      tier: 1,
      side: 'right',
      match: ['mitral_valve'],
    },
    {
      id: 'aortic_valve',
      name: 'Aortic valve',
      description:
        'The three-flap valve at the exit of the left ventricle. It opens as the ventricle squeezes and closes after each beat to keep blood moving forward.',
      anchor: [0.08, 0.18, 0.38],
      tier: 1,
      side: 'left',
      match: ['aortic_valve'],
    },
    {
      id: 'pulmonary_valve',
      name: 'Pulmonary valve',
      description:
        'The three-flap valve at the exit of the right ventricle. It opens into the pulmonary artery and closes to stop blood returning to the ventricle.',
      anchor: [0.3, 0.2, 0.42],
      tier: 1,
      side: 'right',
      match: ['pulmonary_valve'],
    },
    {
      id: 'superior_vena_cava',
      name: 'Superior vena cava',
      description:
        'A large vein that returns oxygen-poor blood from the head, neck and arms to the right atrium.',
      anchor: [-0.42, 0.45, 0.2],
      tier: 1,
      side: 'left',
    },
    {
      id: 'inferior_vena_cava',
      name: 'Inferior vena cava',
      description:
        'The largest vein in the body. It returns oxygen-poor blood from the abdomen, pelvis and legs to the right atrium.',
      anchor: [-0.38, -0.42, 0.2],
      tier: 1,
      side: 'left',
    },
    {
      id: 'coronary_arteries',
      name: 'Coronary arteries',
      description:
        'The arteries that branch from the base of the aorta and run over the surface of the heart. They supply the heart muscle itself with oxygen.',
      anchor: [-0.02, 0.12, 0.55],
      tier: 1,
      side: 'right',
    },
    {
      id: 'sa_node',
      name: 'Sinoatrial (SA) node',
      description:
        'The heart’s natural pacemaker, in the wall of the right atrium. It sets the rhythm by sending out regular electrical impulses.',
      anchor: [-0.4, 0.32, 0.3],
      tier: 2,
      side: 'left',
    },
    {
      id: 'av_node',
      name: 'Atrioventricular (AV) node',
      description:
        'A relay station between the atria and ventricles. It briefly delays each electrical signal so the atria can empty before the ventricles squeeze.',
      anchor: [-0.04, -0.08, 0.4],
      tier: 2,
      side: 'right',
    },
    {
      id: 'purkinje_fibres',
      name: 'Purkinje fibres',
      description:
        'Fast electrical fibres that spread through the ventricle walls. They carry the impulse from the AV node so the ventricles contract from the bottom up.',
      anchor: [0.1, -0.3, 0.4],
      tier: 2,
      side: 'left',
    },
  ],
  lungs: [
    {
      id: 'right_superior_lobe',
      name: 'Right superior lobe',
      description:
        'The top lobe of the right lung (on the left side of the screen). It is supplied by the apical, posterior and anterior segmental bronchi.',
      anchor: [-0.35, 0.42, 0.35],
      tier: 0,
      side: 'left',
      match: ['right_apical_bronchopulmonary_segment', 'right_posterior_bronchopulmonary_segment', 'right_anterior_bronchopulmonary_segment'],
    },
    {
      id: 'right_middle_lobe',
      name: 'Right middle lobe',
      description:
        'The wedge-shaped middle lobe of the right lung, present only on the right side. It lies beside the heart and has lateral and medial segments.',
      anchor: [-0.38, -0.08, 0.4],
      tier: 0,
      side: 'left',
      match: ['right_lateral_bronchopulmonary_segment', 'right_medial_bronchopulmonary_segment'],
    },
    {
      id: 'right_inferior_lobe',
      name: 'Right inferior lobe',
      description:
        'The bottom lobe of the right lung. It rests on the diaphragm and has five segments, including the superior and four basal segments.',
      anchor: [-0.32, -0.5, 0.25],
      tier: 0,
      side: 'left',
      match: ['right_superior_bronchopulmonary_segment', 'right_anterior_basal', 'right_lateral_basal', 'right_medial_basal', 'right_posterior_basal'],
    },
    {
      id: 'left_superior_lobe',
      name: 'Left superior lobe',
      description:
        'The top lobe of the left lung (on the right side of the screen). It includes the lingula and has a notch that makes room for the heart.',
      anchor: [0.35, 0.42, 0.35],
      tier: 0,
      side: 'right',
      match: ['left_apical_bronchopulmonary_segment', 'left_posterior_bronchopulmonary_segment', 'left_anterior_bronchopulmonary_segment', 'left_lingula_superior_bronchopulmonary_segment', 'left_lingula_inferior_bronchopulmonary_segment'],
    },
    {
      id: 'left_inferior_lobe',
      name: 'Left inferior lobe',
      description:
        'The bottom lobe of the left lung. Like the right lower lobe it has a superior segment and four basal segments.',
      anchor: [0.34, -0.45, 0.25],
      tier: 0,
      side: 'right',
      match: ['left_superior_bronchopulmonary_segment', 'left_anterior_basal', 'left_lateral_basal', 'left_medial_basal', 'left_posetrior_basal', 'left_posterior_basal'],
    },
    {
      id: 'lingula',
      name: 'Lingula',
      description:
        'A small tongue-like projection of the left superior lobe. It sits in front of the heart and is the left-sided counterpart of the right middle lobe.',
      anchor: [0.28, -0.18, 0.45],
      tier: 1,
      side: 'right',
      match: ['lingula'],
    },
    {
      id: 'hilum',
      name: 'Hilum (lung root)',
      description:
        'The gateway on the inner side of each lung where the main bronchus, blood vessels, lymph vessels and nerves enter and leave.',
      anchor: [0.12, 0.02, 0.15],
      tier: 1,
      side: 'right',
      match: ['hilum_'],
    },
    {
      id: 'bronchial_tree',
      name: 'Bronchial tree',
      description:
        'The branching airways inside the lung. The bronchi divide again and again into bronchioles, ending in millions of tiny air sacs.',
      anchor: [-0.1, 0.06, 0.2],
      tier: 1,
      side: 'left',
      match: ['bronchus', 'bronchi'],
    },
    {
      id: 'pleura',
      name: 'Pleura',
      description:
        'A thin, slippery membrane that wraps each lung and lines the chest wall. A little fluid between its layers lets the lungs glide as they breathe.',
      anchor: [-0.48, 0.05, 0.0],
      tier: 1,
      side: 'left',
    },
    {
      id: 'cardiac_notch',
      name: 'Cardiac notch',
      description:
        'The curved indentation on the front edge of the left lung. It leaves space for the heart to sit slightly to the left of the chest’s centre.',
      anchor: [0.18, -0.08, 0.42],
      tier: 2,
      side: 'right',
    },
    {
      id: 'alveoli',
      name: 'Alveoli',
      description:
        'Microscopic air sacs at the ends of the airways, about 300 million in both lungs. Oxygen and carbon dioxide pass between the air and blood through their thin walls.',
      anchor: [0.46, -0.02, 0.25],
      tier: 2,
      side: 'right',
    },
  ],
}

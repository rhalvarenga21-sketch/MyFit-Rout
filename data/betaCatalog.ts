import { ExperienceLevel } from '../types';
import { EXERCISE_LIBRARY } from './exercises';
import { PRESET_WORKOUTS } from './workouts';

/**
 * Curadoria da beta.
 *
 * O catálogo bruto continua preservado para histórico/futuro, mas a
 * experiência beta só enxerga rotas Full Body -> Upper/Lower -> PPL e
 * exercícios essenciais com vídeo coerente. Bro Split, HIIT, avançados,
 * duplicados e variantes redundantes ficam arquivados fora da biblioteca.
 */
export const BETA_PRESET_IDS = [
  'fb-home-1',
  'fb-home-2',
  'fb-home-3',
  'fb-gym-1',
  'fb-gym-2',
  'fb-gym-3',
  'ul-gym-upper',
  'ul-gym-lower',
  'ul-gym-upper-b',
  'ul-gym-lower-b',
  'ul-home-upper',
  'ul-home-lower',
  'ul-home-upper-b',
  'ul-home-lower-b',
  'ppl-gym-push',
  'ppl-gym-pull',
  'ppl-gym-legs',
  'ppl-home-push',
  'ppl-home-pull',
  'ppl-home-legs',
] as const;

export const BETA_EXERCISE_IDS = [
  // Pernas / glúteos / panturrilha
  'Extensión de piernas — Bilateral',
  'Sentadilla — Peso corporal',
  'Prensa de piernas — Postura estándar',
  'Zancada — Walking',
  'Zancada inversa — Peso corporal',
  'Curl femoral sentado — Bilateral',
  'Curl femoral tumbado — Bilateral',
  'Hip thrust (empuje de cadera) — Mancuerna',
  'Puente de glúteos — En el suelo (bilateral)',
  'Abducción de cadera — Máquina',
  'Aducción de cadera — Máquina',
  'Elevación de gemelos de pie — Mancuernas',
  'Elevación de gemelos sentado — Máquina',
  // Peito / empurrar
  'chest_chest_push_up_incline_hands_elevated_bodyweight_home_gym_beginner',
  'chest_chest_push_up_wide_bodyweight_home_gym_beginner',
  'chest_upper_chest_incline_press_dumbbells_dumbbell_gym_beginner',
  'chest_chest_chest_fly_flat_bench_dumbbell_home_gym_beginner',
  'chest_chest_pec_deck_machine_machine_gym_beginner',
  'chest_chest_band_chest_press_standing_band_home_beginner',
  // Costas / puxar
  'back_lats_lat_pulldown_wide_grip_machine_cable_gym_beginner',
  'back_mid_back_seated_cable_row_wide_grip_cable_gym_intermediate',
  'back_upper_back_one_arm_row_bench_supported_dumbbell_home_gym_beginner',
  'back_upper_back_reverse_pec_deck_machine_machine_gym_beginner',
  // Ombros
  'shoulders_delts_overhead_press_seated_dumbbells_dumbbell_gym_beginner',
  'shoulders_side_delts_lateral_raise_cable_cable_gym_intermediate',
  // Braços acessórios
  'arms_biceps_dumbbell_curl_standing_dumbbell_home_gym_beginner',
  'arms_biceps_hammer_curl_neutral_grip_dumbbell_home_gym_beginner',
  'arms_biceps_ez_bar_curl_ez_bar_barbell_gym_beginner',
  'arms_biceps_concentration_curl_seated_dumbbell_home_gym_beginner',
  'arms_triceps_triceps_pushdown_rope_cable_gym_beginner',
  'arms_triceps_triceps_pushdown_straight_bar_cable_gym_beginner',
  'arms_triceps_overhead_triceps_extension_dumbbell_dumbbell_home_gym_beginner',
  // Core / condicionamento leve
  'core_core_plank_forearm_bodyweight_home_gym_beginner',
  'core_obliques_side_plank_standard_bodyweight_home_gym_beginner',
  'core_abs_crunch_basic_bodyweight_home_beginner',
  'Elíptica — Estándar',
  'Bicicleta Estática — Spinning',
] as const;

export const BETA_PRESET_ID_SET = new Set<string>(BETA_PRESET_IDS);
export const BETA_EXERCISE_ID_SET = new Set<string>(BETA_EXERCISE_IDS);

export const BETA_PRESETS = PRESET_WORKOUTS.filter((preset) =>
  BETA_PRESET_ID_SET.has(preset.id),
);

export const BETA_EXERCISES = EXERCISE_LIBRARY.filter((exercise) =>
  BETA_EXERCISE_ID_SET.has(exercise.id),
);

export const ARCHIVED_PRESETS = PRESET_WORKOUTS.filter(
  (preset) => !BETA_PRESET_ID_SET.has(preset.id),
);

export const ARCHIVED_EXERCISES = EXERCISE_LIBRARY.filter(
  (exercise) => !BETA_EXERCISE_ID_SET.has(exercise.id),
);

export type ArchivedVideoReason =
  | 'ADVANCED_TOO_EARLY'
  | 'BARBELL_PROGRESSION_ARCHIVED'
  | 'DUPLICATE_VIDEO_OR_EXERCISE'
  | 'HIIT_OR_IMPACT_TOO_EARLY'
  | 'REDUNDANT_VARIANT_OUTSIDE_ESSENTIAL_ROUTE'
  | 'NO_VIDEO_YET';

const DUPLICATE_VIDEO_EXERCISE_IDS = new Set([
  'chest_chest_bench_press_close_grip_barbell_gym_advanced',
  'arms_triceps_close_grip_bench_press_barbell_barbell_gym_advanced',
  'back_lats_chin_up_underhand_bodyweight_gym_advanced',
  'arms_biceps_chin_up_underhand_bodyweight_gym_advanced',
]);

const IMPACT_OR_HIIT_IDS = new Set([
  'Jumping Jacks — Peso corporal',
  'Burpees — Estándar',
  'Rodillas Arriba — Peso corporal',
  'Saltar la cuerda — Básico',
  'Remo (Máquina) — Intervalos',
  'Escaladora — Estándar',
  'Cinta de correr — Ritmo Constante',
]);

export const archivedVideoReason = (exerciseId: string): ArchivedVideoReason | null => {
  if (BETA_EXERCISE_ID_SET.has(exerciseId)) return null;
  const exercise = EXERCISE_LIBRARY.find((item) => item.id === exerciseId);
  if (!exercise) return 'REDUNDANT_VARIANT_OUTSIDE_ESSENTIAL_ROUTE';
  if (!exercise.videoUrl) return 'NO_VIDEO_YET';
  if (DUPLICATE_VIDEO_EXERCISE_IDS.has(exercise.id)) return 'DUPLICATE_VIDEO_OR_EXERCISE';
  if (IMPACT_OR_HIIT_IDS.has(exercise.id)) return 'HIIT_OR_IMPACT_TOO_EARLY';
  if (exercise.difficulty === ExperienceLevel.ADVANCED) return 'ADVANCED_TOO_EARLY';
  if (/barbell|barra/i.test(exercise.equipment)) return 'BARBELL_PROGRESSION_ARCHIVED';
  return 'REDUNDANT_VARIANT_OUTSIDE_ESSENTIAL_ROUTE';
};

export const ARCHIVED_VIDEO_EXERCISES = ARCHIVED_EXERCISES.filter(
  (exercise) => exercise.videoUrl,
).map((exercise) => ({
  exercise,
  reason: archivedVideoReason(exercise.id)!,
}));

/**
 * Alternativas determinísticas para aparelho ocupado/desconforto.
 * Todas apontam para exercícios da allowlist beta com vídeo.
 */
export const BETA_EXERCISE_ALTERNATIVES: Record<string, string[]> = {
  'Prensa de piernas — Postura estándar': [
    'Sentadilla — Peso corporal',
    'Zancada inversa — Peso corporal',
  ],
  'Sentadilla — Peso corporal': [
    'Prensa de piernas — Postura estándar',
    'Zancada inversa — Peso corporal',
  ],
  'Extensión de piernas — Bilateral': ['Sentadilla — Peso corporal'],
  'Curl femoral sentado — Bilateral': ['Curl femoral tumbado — Bilateral'],
  'Curl femoral tumbado — Bilateral': ['Curl femoral sentado — Bilateral'],
  'Hip thrust (empuje de cadera) — Mancuerna': [
    'Puente de glúteos — En el suelo (bilateral)',
  ],
  'chest_chest_pec_deck_machine_machine_gym_beginner': [
    'chest_upper_chest_incline_press_dumbbells_dumbbell_gym_beginner',
    'chest_chest_push_up_incline_hands_elevated_bodyweight_home_gym_beginner',
  ],
  'chest_upper_chest_incline_press_dumbbells_dumbbell_gym_beginner': [
    'chest_chest_pec_deck_machine_machine_gym_beginner',
    'chest_chest_push_up_wide_bodyweight_home_gym_beginner',
  ],
  'back_lats_lat_pulldown_wide_grip_machine_cable_gym_beginner': [
    'back_upper_back_one_arm_row_bench_supported_dumbbell_home_gym_beginner',
  ],
  'back_mid_back_seated_cable_row_wide_grip_cable_gym_intermediate': [
    'back_upper_back_one_arm_row_bench_supported_dumbbell_home_gym_beginner',
  ],
  'shoulders_delts_overhead_press_seated_dumbbells_dumbbell_gym_beginner': [
    'chest_chest_push_up_incline_hands_elevated_bodyweight_home_gym_beginner',
  ],
  'Zancada — Walking': ['Zancada inversa — Peso corporal'],
  'Zancada inversa — Peso corporal': ['Sentadilla — Peso corporal'],
};

/**
 * Lacunas prioritárias: exercícios úteis para a rota, mas ainda sem vídeo
 * padronizado. Ficam fora da biblioteca visível até produção/licença.
 */
export const BETA_VIDEO_GAP_EXERCISE_IDS = [
  'preset_m1_goblet_squat',
  'Peso muerto rumano — Mancuernas',
  'back_mid_back_seated_cable_row_neutral_grip_cable_gym_beginner',
  'back_lats_lat_pulldown_neutral_grip_machine_cable_gym_beginner',
  'back_upper_back_face_pull_rope_to_forehead_cable_gym_beginner',
  'shoulders_side_delts_lateral_raise_dumbbells_dumbbell_home_gym_beginner',
  'shoulders_delts_machine_shoulder_press_machine_machine_gym_beginner',
  'core_core_stability_dead_bug_basic_bodyweight_home_beginner',
  'core_core_stability_bird_dog_basic_bodyweight_home_beginner',
  'Zancada estática — Peso corporal',
  'Subida al banco (step-up) — Box/bench',
  'back_back_resistance_band_row_standing_seated_band_home_beginner',
  'preset_w1_cat_cow',
  'preset_w2_glute_bridge',
  'preset_c1_child_s_pose',
] as const;

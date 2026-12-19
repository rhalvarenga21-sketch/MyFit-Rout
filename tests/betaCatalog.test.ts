import { describe, expect, it } from 'vitest';
import { EXERCISE_LIBRARY } from '../data/exercises';
import { PRESET_WORKOUTS } from '../data/workouts';
import {
  ARCHIVED_PRESETS,
  ARCHIVED_VIDEO_EXERCISES,
  BETA_EXERCISES,
  BETA_EXERCISE_ALTERNATIVES,
  BETA_EXERCISE_ID_SET,
  BETA_PRESETS,
  BETA_PRESET_ID_SET,
  BETA_VIDEO_GAP_EXERCISE_IDS,
  archivedVideoReason,
} from '../data/betaCatalog';

const exerciseById = new Map(EXERCISE_LIBRARY.map((exercise) => [exercise.id, exercise]));
const presetExerciseIds = (preset: (typeof PRESET_WORKOUTS)[number]) => [
  ...preset.warmupIds,
  ...preset.mainBlockIds,
  ...preset.accessoryIds,
  ...preset.cooldownIds,
];

describe('beta exercise/video curation', () => {
  it('keeps only the approved Full Body -> Upper/Lower -> PPL presets visible', () => {
    expect(BETA_PRESETS).toHaveLength(20);
    expect(ARCHIVED_PRESETS).toHaveLength(46);
    expect(BETA_PRESETS.every((preset) => BETA_PRESET_ID_SET.has(preset.id))).toBe(true);
    expect(BETA_PRESETS.some((preset) => preset.id.startsWith('bs-'))).toBe(false);
    expect(BETA_PRESETS.some((preset) => preset.id.startsWith('hiit-'))).toBe(false);
  });

  it('beta presets only reference existing allowlisted exercises with their own video', () => {
    for (const preset of BETA_PRESETS) {
      const ids = presetExerciseIds(preset);
      expect(new Set(ids).size, `${preset.id} has duplicate exercises`).toBe(ids.length);
      for (const id of ids) {
        const exercise = exerciseById.get(id);
        expect(exercise, `${preset.id} references missing ${id}`).toBeDefined();
        expect(BETA_EXERCISE_ID_SET.has(id), `${preset.id} references archived ${id}`).toBe(true);
        expect(exercise?.videoUrl, `${id} has no beta video`).toBeTruthy();
        expect(archivedVideoReason(id)).toBeNull();
      }
    }
  });

  it('visible beta library is the essential allowlist and every item has video', () => {
    expect(BETA_EXERCISES).toHaveLength(37);
    expect(BETA_EXERCISES.every((exercise) => exercise.videoUrl)).toBe(true);
    expect(new Set(BETA_EXERCISES.map((exercise) => exercise.videoUrl)).size).toBe(
      BETA_EXERCISES.length,
    );
  });

  it('archives incoherent videos with an explicit reason', () => {
    expect(ARCHIVED_VIDEO_EXERCISES).toHaveLength(55);
    expect(
      ARCHIVED_VIDEO_EXERCISES.every(
        ({ exercise, reason }) => !BETA_EXERCISE_ID_SET.has(exercise.id) && Boolean(reason),
      ),
    ).toBe(true);
  });

  it('busy-equipment/discomfort alternatives stay inside the beta allowlist', () => {
    for (const [exerciseId, alternatives] of Object.entries(BETA_EXERCISE_ALTERNATIVES)) {
      expect(BETA_EXERCISE_ID_SET.has(exerciseId)).toBe(true);
      expect(alternatives.length).toBeGreaterThan(0);
      alternatives.forEach((alternativeId) => {
        expect(BETA_EXERCISE_ID_SET.has(alternativeId)).toBe(true);
        expect(exerciseById.get(alternativeId)?.videoUrl).toBeTruthy();
      });
    }
  });

  it('video gaps are explicit, exist in the raw catalogue and stay hidden', () => {
    expect(BETA_VIDEO_GAP_EXERCISE_IDS).toHaveLength(15);
    for (const id of BETA_VIDEO_GAP_EXERCISE_IDS) {
      expect(exerciseById.has(id), `missing gap exercise ${id}`).toBe(true);
      expect(BETA_EXERCISE_ID_SET.has(id)).toBe(false);
      expect(exerciseById.get(id)?.videoUrl).toBeFalsy();
      expect(archivedVideoReason(id)).toBe('NO_VIDEO_YET');
    }
  });
});

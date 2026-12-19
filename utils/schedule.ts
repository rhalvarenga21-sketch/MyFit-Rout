import {
  BodyAreaTag,
  DayPlan,
  ExperienceLevel,
  FitnessGoal,
  PresetWorkout,
  UserProfile,
  WorkoutCategory,
} from '../types';
import { PRESET_WORKOUTS } from '../data/workouts';

type TrainingEnvironment = 'GYM' | 'HOME';

interface WorkoutSlot {
  categories: WorkoutCategory[];
  tags: BodyAreaTag[];
}

const LEVEL_RANK: Record<ExperienceLevel, number> = {
  [ExperienceLevel.BEGINNER]: 0,
  [ExperienceLevel.INTERMEDIATE]: 1,
  [ExperienceLevel.ADVANCED]: 2,
};

const clampDays = (days: number) => Math.min(7, Math.max(1, Math.round(days || 3)));

const slotsFor = (
  goal: FitnessGoal,
  totalDays: number,
  environment: TrainingEnvironment,
  level: ExperienceLevel,
): WorkoutSlot[] => {
  const fullBody: WorkoutSlot = {
    categories: [WorkoutCategory.FULL_BODY, WorkoutCategory.CARDIO],
    tags: [BodyAreaTag.LEGS, BodyAreaTag.CHEST, BodyAreaTag.BACK, BodyAreaTag.CORE],
  };
  const upper: WorkoutSlot = {
    categories: [WorkoutCategory.UPPER],
    tags: [BodyAreaTag.CHEST, BodyAreaTag.BACK, BodyAreaTag.SHOULDERS],
  };
  const lower: WorkoutSlot = {
    categories: [WorkoutCategory.LOWER],
    tags: [BodyAreaTag.LEGS, BodyAreaTag.GLUTES],
  };
  const chest: WorkoutSlot = { categories: [WorkoutCategory.UPPER], tags: [BodyAreaTag.CHEST] };
  const back: WorkoutSlot = { categories: [WorkoutCategory.UPPER], tags: [BodyAreaTag.BACK] };
  const shoulders: WorkoutSlot = { categories: [WorkoutCategory.UPPER], tags: [BodyAreaTag.SHOULDERS] };
  const arms: WorkoutSlot = {
    categories: [WorkoutCategory.UPPER],
    tags: [BodyAreaTag.BICEPS, BodyAreaTag.TRICEPS],
  };
  const core: WorkoutSlot = { categories: [WorkoutCategory.UPPER, WorkoutCategory.FULL_BODY], tags: [BodyAreaTag.CORE] };
  const cardio: WorkoutSlot = {
    categories: [WorkoutCategory.FULL_BODY, WorkoutCategory.CARDIO],
    tags: [BodyAreaTag.CARDIO],
  };

  if (totalDays === 1) return [fullBody];
  if (totalDays === 2) {
    if (environment === 'HOME' && level === ExperienceLevel.BEGINNER) {
      return [fullBody, fullBody];
    }
    return goal === FitnessGoal.LOSE || goal === FitnessGoal.HEALTH
      ? [fullBody, lower]
      : [upper, lower];
  }
  if (totalDays === 3) {
    if (environment === 'HOME' && level === ExperienceLevel.BEGINNER) {
      return [fullBody, fullBody, cardio];
    }
    return goal === FitnessGoal.LOSE || goal === FitnessGoal.HEALTH
      ? [fullBody, lower, upper]
      : [chest, back, lower];
  }

  const strengthWeek = [chest, back, lower, shoulders, arms, core, cardio];
  const healthWeek = [fullBody, lower, upper, cardio, chest, back, core];
  return (goal === FitnessGoal.LOSE || goal === FitnessGoal.HEALTH ? healthWeek : strengthWeek)
    .slice(0, totalDays);
};

const scorePreset = (
  preset: PresetWorkout,
  slot: WorkoutSlot,
  level: ExperienceLevel,
  usedIds: Set<string>,
  preferredDurationMinutes?: number,
) => {
  let score = 0;
  if (slot.categories.includes(preset.primaryCategory)) score += 40;
  score += slot.tags.filter((tag) => preset.tags.includes(tag)).length * 18;
  // Broad upper/full-body presets are better defaults than a single-muscle
  // session when the slot asks for several areas.
  if (slot.tags.length > 1) score += Math.min(preset.tags.length, 4) * 3;
  score -= Math.abs(LEVEL_RANK[level] - LEVEL_RANK[preset.difficulty]) * 25;
  const targetDuration = preferredDurationMinutes || (level === ExperienceLevel.BEGINNER ? 45 : level === ExperienceLevel.INTERMEDIATE ? 55 : 60);
  score -= Math.abs(targetDuration - preset.duration) / 5;
  if (usedIds.has(preset.id)) score -= 100;
  return score;
};

export const recommendPresetIds = (
  profile: Pick<UserProfile, 'goal' | 'level' | 'trainingEnvironment' | 'trainingDays' | 'preferredDurationMinutes'>,
  totalDays = profile.trainingDays?.length || 3,
): string[] => {
  const days = clampDays(totalDays);
  const environment: TrainingEnvironment = profile.trainingEnvironment || 'GYM';
  const level = profile.level || ExperienceLevel.BEGINNER;
  const eligible = PRESET_WORKOUTS.filter(
    (preset) =>
      preset.environment === environment &&
      LEVEL_RANK[preset.difficulty] <= LEVEL_RANK[level],
  );
  // The catalogue currently has eligible presets for every environment/level.
  // Keep this fallback defensive, but never return an invented ID.
  const pool = eligible.length > 0 ? eligible : PRESET_WORKOUTS;
  const usedIds = new Set<string>();

  return slotsFor(profile.goal || FitnessGoal.HEALTH, days, environment, level).map((slot) => {
    const [best] = [...pool].sort((a, b) => {
      const byScore = scorePreset(b, slot, level, usedIds, profile.preferredDurationMinutes) - scorePreset(a, slot, level, usedIds, profile.preferredDurationMinutes);
      return byScore || a.id.localeCompare(b.id);
    });
    usedIds.add(best.id);
    return best.id;
  });
};

export const recommendPresetForGoal = (
  profile: UserProfile,
  workoutIndex: number,
  totalDays = profile.trainingDays?.length || 3,
): string => {
  const ids = recommendPresetIds(profile, totalDays);
  return ids[Math.abs(workoutIndex) % ids.length];
};

export const buildScheduleFromDays = (
  profile: UserProfile,
  selectedDays: string[],
): Record<string, DayPlan> => {
  const days = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
  const uniqueSelectedDays = [...new Set(selectedDays)].filter((day) => days.includes(day));
  const presetIds = recommendPresetIds(profile, uniqueSelectedDays.length || 3);
  const schedule: Record<string, DayPlan> = {};
  let workoutCounter = 0;

  days.forEach((day) => {
    if (uniqueSelectedDays.includes(day)) {
      schedule[day] = {
        type: 'WORKOUT',
        workoutSource: 'PRESET',
        presetWorkoutId: presetIds[workoutCounter],
      };
      workoutCounter += 1;
    } else {
      schedule[day] = { type: 'REST' };
    }
  });

  return schedule;
};

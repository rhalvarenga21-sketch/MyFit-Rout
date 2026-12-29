import { DayPlan, ExperienceLevel, UserProfile } from '../types';
import { BETA_PRESET_ID_SET } from '../data/betaCatalog';

type TrainingEnvironment = 'GYM' | 'HOME';

export const WEEK_DAYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
export const BEGINNER_DEFAULT_TRAINING_DAYS = ['mon', 'wed', 'fri'] as const;
export const BEGINNER_MAX_TRAINING_DAYS = 5;

const validWeekDays = (selectedDays: string[] = []): string[] =>
  WEEK_DAYS.filter((day) => selectedDays.includes(day));

/**
 * Beginner guardrail: respect chosen days, but never build a seven-day
 * beginner week. Legacy/default seven-day profiles return to Mon/Wed/Fri;
 * six chosen days keep the most spaced five so at least two rest days remain.
 */
export const resolveBeginnerTrainingDays = (
  profile: Pick<UserProfile, 'level'>,
  selectedDays: string[] = [],
): string[] => {
  const chosen = validWeekDays(selectedDays);
  const isBeginner = (profile.level || ExperienceLevel.BEGINNER) === ExperienceLevel.BEGINNER;
  if (!isBeginner) return chosen.length ? chosen : [...BEGINNER_DEFAULT_TRAINING_DAYS];
  if (chosen.length === 0 || chosen.length === WEEK_DAYS.length) {
    return [...BEGINNER_DEFAULT_TRAINING_DAYS];
  }
  if (chosen.length <= BEGINNER_MAX_TRAINING_DAYS) return chosen;

  let best = chosen.slice(0, BEGINNER_MAX_TRAINING_DAYS);
  let bestScore = -1;
  for (let omit = 0; omit < chosen.length; omit += 1) {
    const candidate = chosen.filter((_, index) => index !== omit);
    const indexes = candidate.map((day) => WEEK_DAYS.indexOf(day as typeof WEEK_DAYS[number]));
    const gaps = indexes.map((index, i) => {
      const next = indexes[(i + 1) % indexes.length];
      return (next - index + WEEK_DAYS.length) % WEEK_DAYS.length || WEEK_DAYS.length;
    });
    const score = Math.min(...gaps) * 100 + gaps.reduce((sum, gap) => sum + Math.min(gap, 2), 0) * 10;
    if (score > bestScore) {
      best = candidate;
      bestScore = score;
    }
  }
  return best;
};

export const scheduleWorkoutDays = (
  schedule: Record<string, DayPlan> = {},
): string[] => WEEK_DAYS.filter((day) => schedule[day]?.type === 'WORKOUT');

const clampDays = (days: number) => Math.min(7, Math.max(1, Math.round(days || 3)));

/**
 * Rota beta aprovada:
 * - 2-3 dias: Full Body A/B/C
 * - 4 dias: Upper/Lower A/B
 * - 5+ dias: PPL apenas para intermediário/voltando; iniciante fica em
 *   Upper/Lower + Full Body para não pular etapas.
 * Bro Split e HIIT arquivados nunca entram na recomendação.
 */
export const recommendPresetIds = (
  profile: Pick<
    UserProfile,
    'goal' | 'level' | 'trainingEnvironment' | 'trainingDays' | 'preferredDurationMinutes'
  >,
  totalDays = profile.trainingDays?.length || 3,
): string[] => {
  const days = clampDays(totalDays);
  const environment: TrainingEnvironment = profile.trainingEnvironment || 'GYM';
  const env = environment === 'GYM' ? 'gym' : 'home';
  const isBeginner = (profile.level || ExperienceLevel.BEGINNER) === ExperienceLevel.BEGINNER;

  const fullBody = [`fb-${env}-1`, `fb-${env}-2`, `fb-${env}-3`];
  const upperLower = [
    `ul-${env}-upper`,
    `ul-${env}-lower`,
    `ul-${env}-upper-b`,
    `ul-${env}-lower-b`,
  ];
  const pushPullLegs = [`ppl-${env}-push`, `ppl-${env}-pull`, `ppl-${env}-legs`];

  let route: string[];
  if (days <= 3) {
    route = fullBody.slice(0, days);
  } else if (days === 4) {
    route = upperLower;
  } else if (isBeginner) {
    route = [...upperLower, ...fullBody].slice(0, days);
  } else if (days === 5) {
    route = [...pushPullLegs, upperLower[0], upperLower[1]];
  } else if (days === 6) {
    route = [...pushPullLegs, upperLower[0], upperLower[1], fullBody[0]];
  } else {
    route = [...pushPullLegs, ...upperLower];
  }

  // Defesa final: nunca devolver preset arquivado ou ID inventado.
  return route.filter((id) => BETA_PRESET_ID_SET.has(id)).slice(0, days);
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
  const days = [...WEEK_DAYS];
  const uniqueSelectedDays = resolveBeginnerTrainingDays(profile, selectedDays);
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

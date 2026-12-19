import { DayPlan, ExperienceLevel, UserProfile } from '../types';
import { BETA_PRESET_ID_SET } from '../data/betaCatalog';

type TrainingEnvironment = 'GYM' | 'HOME';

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

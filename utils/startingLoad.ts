import { Exercise, ExperienceLevel } from '../types';

export type StartingLoadKind = 'bodyweight' | 'band' | 'dumbbell' | 'machine' | 'barbell' | 'other';

export interface StartingLoad {
  weightKg: number;
  kind: StartingLoadKind;
  addedLoadOptional: boolean;
}

const normalize = (value = '') => value.toLowerCase();

/**
 * Safe first-session load. Bodyweight work starts at 0 kg added load;
 * external-load work starts light and remains editable by the member.
 */
export const getStartingLoad = (
  exercise: Pick<Exercise, 'equipment' | 'name'>,
  level: ExperienceLevel = ExperienceLevel.BEGINNER,
): StartingLoad => {
  const equipment = normalize(exercise.equipment);
  const name = normalize(exercise.name?.EN || '');
  const isBeginner = level === ExperienceLevel.BEGINNER;
  const isAdvanced = level === ExperienceLevel.ADVANCED;

  if (
    equipment.includes('bodyweight') ||
    equipment === 'none' ||
    equipment === 'mat' ||
    equipment === 'wheel' ||
    name.includes('glute bridge') ||
    name.includes('push-up') ||
    name.includes('push up') ||
    name.includes('plank')
  ) {
    return { weightKg: 0, kind: 'bodyweight', addedLoadOptional: true };
  }
  if (equipment.includes('band') && !equipment.includes('cable') && !equipment.includes('machine')) {
    return { weightKg: 0, kind: 'band', addedLoadOptional: true };
  }
  if (equipment.includes('dumbbell')) {
    return { weightKg: isBeginner ? 2.5 : isAdvanced ? 7.5 : 5, kind: 'dumbbell', addedLoadOptional: false };
  }
  if (equipment.includes('barbell') || equipment.includes('trap bar') || equipment === 'bar') {
    return { weightKg: isBeginner ? 10 : isAdvanced ? 30 : 20, kind: 'barbell', addedLoadOptional: false };
  }
  if (equipment.includes('machine') || equipment.includes('cable')) {
    return { weightKg: isBeginner ? 10 : isAdvanced ? 20 : 15, kind: 'machine', addedLoadOptional: false };
  }
  return { weightKg: 0, kind: 'other', addedLoadOptional: true };
};

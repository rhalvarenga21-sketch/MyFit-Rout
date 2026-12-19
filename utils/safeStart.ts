import { DayPlan, PresetWorkout, UserProfile } from '../types';
import { PRESET_WORKOUTS } from '../data/workouts';
import { buildScheduleFromDays, recommendPresetForGoal } from './schedule';

export interface SmartStartResult {
  preset: PresetWorkout;
  isRestDay: boolean;
  autoAssigned: boolean;
}

export const safeStartTodayRoutine = (profile: UserProfile): SmartStartResult => {
  const dayNames = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'];
  const todayKey = dayNames[new Date().getDay()];
  const schedule = profile.customSchedule && Object.keys(profile.customSchedule).length > 0
    ? profile.customSchedule
    : buildScheduleFromDays(profile, profile.trainingDays || []);
  const dayPlan = schedule[todayKey] as DayPlan | undefined;
  const recommendedId = recommendPresetForGoal(profile, 0);
  const recommendedPreset = PRESET_WORKOUTS.find((preset) => preset.id === recommendedId)
    || PRESET_WORKOUTS[0];

  if (!dayPlan || dayPlan.type === 'REST') {
    return { preset: recommendedPreset, isRestDay: true, autoAssigned: false };
  }

  const scheduledPreset = dayPlan.presetWorkoutId
    ? PRESET_WORKOUTS.find((preset) => preset.id === dayPlan.presetWorkoutId)
    : undefined;

  return scheduledPreset
    ? { preset: scheduledPreset, isRestDay: false, autoAssigned: false }
    : { preset: recommendedPreset, isRestDay: false, autoAssigned: true };
};

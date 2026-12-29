import { describe, expect, it } from 'vitest';
import { PRESET_WORKOUTS } from '../data/workouts';
import { BETA_PRESET_ID_SET } from '../data/betaCatalog';
import { ExperienceLevel, FitnessGoal, UserProfile } from '../types';
import { buildScheduleFromDays, recommendPresetIds, resolveBeginnerTrainingDays, scheduleWorkoutDays } from '../utils/schedule';

const profile = (overrides: Partial<UserProfile> = {}): UserProfile => ({
  goal: FitnessGoal.HEALTH,
  level: ExperienceLevel.BEGINNER,
  trainingEnvironment: 'GYM',
  trainingDays: ['mon', 'wed', 'fri'],
  ...overrides,
} as UserProfile);

const presetById = new Map(PRESET_WORKOUTS.map((preset) => [preset.id, preset]));
const levelRank = {
  [ExperienceLevel.BEGINNER]: 0,
  [ExperienceLevel.INTERMEDIATE]: 1,
  [ExperienceLevel.ADVANCED]: 2,
};

describe('beta workout route', () => {
  it('only generates existing presets for every environment, level, goal and frequency', () => {
    for (const trainingEnvironment of ['GYM', 'HOME'] as const) {
      for (const level of Object.values(ExperienceLevel)) {
        for (const goal of Object.values(FitnessGoal)) {
          for (let days = 1; days <= 7; days += 1) {
            const ids = recommendPresetIds(
              profile({ trainingEnvironment, level, goal }),
              days,
            );

            expect(ids).toHaveLength(days);
            expect(new Set(ids).size).toBe(days);
            ids.forEach((id) => {
              const preset = presetById.get(id);
              expect(preset, `missing preset ${id}`).toBeDefined();
              expect(preset?.environment).toBe(trainingEnvironment);
              expect(BETA_PRESET_ID_SET.has(id)).toBe(true);
              expect(id.startsWith('bs-')).toBe(false);
              expect(id.startsWith('hiit-')).toBe(false);
              expect(levelRank[preset!.difficulty]).toBeLessThanOrEqual(levelRank[level]);
            });
          }
        }
      }
    }
  });

  it('gives a beginner at the gym a Full Body A/B/C route, not Bro Split', () => {
    expect(recommendPresetIds(profile({ goal: FitnessGoal.STRENGTHEN }), 3)).toEqual([
      'fb-gym-1',
      'fb-gym-2',
      'fb-gym-3',
    ]);
  });

  it('gives a beginner at home full-body sessions for two days', () => {
    expect(recommendPresetIds(profile({ trainingEnvironment: 'HOME' }), 2)).toEqual([
      'fb-home-1',
      'fb-home-2',
    ]);
  });

  it('builds a schedule with valid IDs and rest days', () => {
    const schedule = buildScheduleFromDays(profile(), ['mon', 'wed', 'fri']);

    expect(schedule.mon.type).toBe('WORKOUT');
    expect(schedule.tue).toEqual({ type: 'REST' });
    expect(schedule.wed.type).toBe('WORKOUT');
    expect(schedule.fri.type).toBe('WORKOUT');
    Object.values(schedule)
      .filter((day) => day.type === 'WORKOUT')
      .forEach((day) => expect(BETA_PRESET_ID_SET.has(day.presetWorkoutId!)).toBe(true));
  });
});


describe('beginner weekly guardrail', () => {
  it('respects chosen beginner days and keeps rest days clear', () => {
    const schedule = buildScheduleFromDays(profile(), ['fri', 'mon', 'wed']);
    expect(scheduleWorkoutDays(schedule)).toEqual(['mon', 'wed', 'fri']);
    expect(schedule.tue).toEqual({ type: 'REST' });
    expect(schedule.sat).toEqual({ type: 'REST' });
    expect(schedule.sun).toEqual({ type: 'REST' });
  });

  it('repairs a legacy seven-day beginner plan to Mon/Wed/Fri', () => {
    const allDays = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'];
    expect(resolveBeginnerTrainingDays(profile(), allDays)).toEqual(['mon', 'wed', 'fri']);
    expect(scheduleWorkoutDays(buildScheduleFromDays(profile(), allDays))).toEqual(['mon', 'wed', 'fri']);
  });

  it('keeps at least two rest days when a beginner chooses six days', () => {
    const days = resolveBeginnerTrainingDays(profile(), ['mon', 'tue', 'wed', 'thu', 'fri', 'sat']);
    expect(days).toHaveLength(5);
    expect(days).not.toContain('sun');
  });
});

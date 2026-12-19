import { describe, expect, it } from 'vitest';
import { PRESET_WORKOUTS } from '../data/workouts';
import { ExperienceLevel, FitnessGoal, UserProfile } from '../types';
import { buildScheduleFromDays, recommendPresetIds } from '../utils/schedule';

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
              expect(levelRank[preset!.difficulty]).toBeLessThanOrEqual(levelRank[level]);
            });
          }
        }
      }
    }
  });

  it('gives a beginner at the gym a balanced three-day strength route', () => {
    expect(recommendPresetIds(profile({ goal: FitnessGoal.STRENGTHEN }), 3)).toEqual([
      'bs-beg-gym-chest',
      'bs-beg-gym-back',
      'bs-beg-gym-legs',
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
      .forEach((day) => expect(presetById.has(day.presetWorkoutId!)).toBe(true));
  });
});

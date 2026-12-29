import { describe, expect, it } from 'vitest';
import { ExperienceLevel, Language } from '../types';
import { getStartingLoad } from '../utils/startingLoad';

const exercise = (equipment: string, en = 'Exercise') => ({
  equipment,
  name: { [Language.EN]: en, [Language.PT]: en, [Language.ES]: en },
});

describe('safe starting load', () => {
  it('starts glute bridge as bodyweight with no added load', () => {
    expect(getStartingLoad(exercise('Bodyweight', 'Glute Bridge (Floor (bilateral))'))).toEqual({
      weightKg: 0,
      kind: 'bodyweight',
      addedLoadOptional: true,
    });
  });

  it('starts beginner external load light instead of a generic 20 kg', () => {
    expect(getStartingLoad(exercise('Dumbbell'), ExperienceLevel.BEGINNER).weightKg).toBe(2.5);
    expect(getStartingLoad(exercise('Machine'), ExperienceLevel.BEGINNER).weightKg).toBe(10);
    expect(getStartingLoad(exercise('Cable'), ExperienceLevel.BEGINNER).weightKg).toBe(10);
  });
});

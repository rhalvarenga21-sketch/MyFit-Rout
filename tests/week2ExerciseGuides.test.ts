import { describe, expect, it } from 'vitest';
import { BETA_EXERCISE_IDS, BETA_VIDEO_GAP_EXERCISE_IDS } from '../data/betaCatalog';
import { WEEK2_EXERCISE_GUIDES } from '../data/week2ExerciseGuides';
import { Language } from '../types';

describe('WEEK2U image and instruction guides', () => {
  it('covers all 37 beta exercises and 15 priority gaps', () => {
    const ids = [...BETA_EXERCISE_IDS, ...BETA_VIDEO_GAP_EXERCISE_IDS];
    expect(ids).toHaveLength(52);
    expect(Object.keys(WEEK2_EXERCISE_GUIDES)).toHaveLength(52);
    ids.forEach((id) => expect(WEEK2_EXERCISE_GUIDES[id]).toBeTruthy());
  });

  it('provides structured PT/EN/ES instructions for every exercise', () => {
    Object.values(WEEK2_EXERCISE_GUIDES).forEach((guide) => {
      [Language.PT, Language.EN, Language.ES].forEach((lang) => {
        expect(guide.frames[lang]).toHaveLength(4);
        expect(guide.steps[lang]).toHaveLength(4);
        expect(guide.cue[lang]).toBeTruthy();
        expect(guide.mistake[lang]).toBeTruthy();
      });
      expect(guide.promptStatus).toBe('prompt-ready-week2-branding');
    });
  });

  it('only releases branded image sequences marked for technique review', () => {
    const withImages = Object.values(WEEK2_EXERCISE_GUIDES).filter((guide) => guide.image);
    expect(withImages.map((guide) => guide.slug).sort()).toEqual([
      'agachamento-peso-corporal',
      'leg-press',
    ]);
    withImages.forEach((guide) => {
      expect(guide.status).toBe('image-review');
      expect(guide.image).toMatch(/^data:image\/webp;base64,/);
    });
  });
});

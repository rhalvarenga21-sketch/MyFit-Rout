import { describe, expect, it } from 'vitest';
import { BETA_EXERCISE_IDS, BETA_VIDEO_GAP_EXERCISE_IDS } from '../data/betaCatalog';
import { WEEK2_EXERCISE_GUIDES } from '../data/week2ExerciseGuides';
import { WEEK2_APPROVED_IMAGE_SLUGS } from '../data/week2ExerciseImages';
import { Language } from '../types';

const APPROVED_SLUGS = [
      "adutora-maquina",
      "afundo-caminhando",
      "afundo-estatico",
      "afundo-reverso",
      "agachamento-goblet",
      "agachamento-peso-corporal",
      "bicicleta-ergometrica",
      "bird-dog",
      "cadeira-extensora",
      "crucifixo-banco-reto",
      "crucifixo-inverso-maquina",
      "dead-bug",
      "desenvolvimento-halteres-sentado",
      "desenvolvimento-maquina",
      "elevacao-lateral-cabo",
      "elevacao-lateral-halteres",
      "eliptico",
      "face-pull",
      "flexao-aberta",
      "flexao-inclinada",
      "gato-vaca",
      "leg-press",
      "panturrilha-em-pe-halteres",
      "ponte-gluteo-aquecimento",
      "postura-crianca",
      "prancha-antebraco",
      "prancha-lateral",
      "puxada-frente-aberta",
      "puxada-frente-neutra",
      "remada-baixa-aberta",
      "remada-baixa-neutra",
      "remada-unilateral-banco",
      "rosca-barra-ez",
      "rosca-concentrada",
      "rosca-direta-halteres",
      "rosca-martelo",
      "step-up-baixo",
      "supino-elastico-em-pe",
      "supino-inclinado-halteres",
      "terra-romeno-halteres",
      "triceps-barra-reta-polia",
      "triceps-corda-polia",
      "triceps-frances-halter",
      "voador-pec-deck",
];
const REVIEW_SLUGS = [
      "abdominal-curto-crunch",
      "abdutora-maquina",
      "cadeira-flexora-sentado",
      "hip-thrust-halter",
      "mesa-flexora",
      "panturrilha-sentado-maquina",
      "ponte-gluteo",
      "remada-elastico",
];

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
      expect(guide.promptStatus).toBe('week2-branding-qa-2026-12-29');
    });
  });

  it('releases exactly 44 approved WEEK2 image sequences by slug', () => {
    const approved = Object.values(WEEK2_EXERCISE_GUIDES).filter((guide) => guide.status === 'image-approved');
    expect(approved).toHaveLength(44);
    expect(approved.map((guide) => guide.slug).sort()).toEqual(APPROVED_SLUGS);
    expect([...WEEK2_APPROVED_IMAGE_SLUGS].sort()).toEqual(APPROVED_SLUGS);
    approved.forEach((guide) => expect(guide.imageSlug).toBe(guide.slug));
  });

  it('keeps the 8 review exercises on instructions without an approved image', () => {
    const review = Object.values(WEEK2_EXERCISE_GUIDES).filter((guide) => guide.status === 'instructions-review');
    expect(review).toHaveLength(8);
    expect(review.map((guide) => guide.slug).sort()).toEqual(REVIEW_SLUGS);
    review.forEach((guide) => expect(guide.imageSlug).toBeUndefined());
  });
});

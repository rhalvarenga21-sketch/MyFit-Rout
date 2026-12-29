import { describe, expect, it } from 'vitest';
import { buildWeek2ManagerDemoCsv, parseWeek2ManagerDemo, summarizeWeek2ManagerCohort, WEEK2_MANAGER_DEMO_MEMBERS } from '../utils/week2Manager';
describe('WEEK2 manager demo separation', () => {
  it('only opens manager demo with explicit manager view', () => {
    expect(parseWeek2ManagerDemo('?gym=tj-reid-fitness&cohort=jan-2027&source=qr')).toBeNull();
    expect(parseWeek2ManagerDemo('?view=manager&gym=TJ-Reid Fitness&cohort=Jan-2027'))
      .toEqual({ role:'manager_demo', gymSlug:'tj-reid-fitness', cohort:'jan-2027' });
    expect(parseWeek2ManagerDemo('?view=gestor')).toMatchObject({ role:'manager_demo' });
  });
  it('summarizes aggregate cohort before individual detail', () => {
    expect(summarizeWeek2ManagerCohort(WEEK2_MANAGER_DEMO_MEMBERS)).toMatchObject({
      total:6, activated:5, activationRate:83, week2Reached:5, week2Returned:4, week2ReturnRate:80, atRisk:2,
    });
  });
  it('exports fictional minimum CSV without emails', () => {
    const csv = buildWeek2ManagerDemoCsv({ role:'manager_demo', gymSlug:'tj-reid-fitness', cohort:'jan-2027' });
    expect(csv).toContain('Marina (fictícia)');
    expect(csv).not.toContain('@');
    expect(csv.split('\n')).toHaveLength(7);
  });
});

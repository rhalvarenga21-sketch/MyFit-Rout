import { describe, expect, it } from 'vitest';
import { WEEK2_PRIVACY_URL, buildWeek2ManagerCsv, captureWeek2Origin, parseWeek2Origin, sanitizeWeek2Slug, week2Journey } from '../utils/week2Pilot';
describe('WEEK2 pilot cohort', () => {
  it('parses and sanitizes gym/cohort/source', () => {
    expect(parseWeek2Origin('?gym=TJ-Reid Fitness&cohort=Jan-2027&source=QR', new Date('2027-01-01T00:00:00Z')))
      .toEqual({ gymSlug:'tj-reid-fitness', cohort:'jan-2027', source:'qr', joinedAt:'2027-01-01T00:00:00.000Z' });
  });
  it('rejects unsafe or empty slugs', () => {
    expect(sanitizeWeek2Slug('../../x')).toBeUndefined();
    expect(parseWeek2Origin('?gym=../../')).toBeNull();
    expect(parseWeek2Origin('')).toBeNull();
  });
  it('persists and reloads origin', () => {
    const store = new Map<string,string>();
    const storage = { getItem:(k:string)=>store.get(k)??null, setItem:(k:string,v:string)=>{store.set(k,v);} };
    captureWeek2Origin('?gym=arena-gym&cohort=jan-2027', storage);
    expect(captureWeek2Origin('', storage)?.gymSlug).toBe('arena-gym');
  });
  it('maps checkpoints and risk', () => {
    const start='2027-01-01T12:00:00Z';
    expect(week2Journey(start,[],new Date('2027-01-01T12:00:00Z'))).toMatchObject({day:1,checkpoint:'week1',risk:'not_activated'});
    expect(week2Journey(start,['2027-01-01'],new Date('2027-01-08T12:00:00Z')).checkpoint).toBe('week2');
    expect(week2Journey(start,['2027-01-01'],new Date('2027-01-20T12:00:00Z'))).toMatchObject({checkpoint:'day30',risk:'high'});
    expect(week2Journey(start,['2027-04-01'],new Date('2027-04-02T12:00:00Z')).checkpoint).toBe('continue');
  });
  it('points privacy links to the public data and retention policy', () => {
    expect(WEEK2_PRIVACY_URL).toBe('https://week2-swart.vercel.app/#privacidade');
  });
  it('escapes CSV cells', () => {
    expect(buildWeek2ManagerCsv([{gym_slug:'a',member_name:'Ana, "B"',risk:'low'}])).toContain('"Ana, ""B"""');
  });
});

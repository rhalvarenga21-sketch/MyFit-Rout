import { buildWeek2ManagerCsv, sanitizeWeek2Slug, type Week2Checkpoint, type Week2Risk } from './week2Pilot';

// WEEK2 role model (preview):
// - Member/student: only their own journey, workout and progress. No cohort,
//   no other members, no manager CSV in the member Home.
// - Manager/gym team: aggregate cohort first (activation, Week 2 return,
//   risk), with minimum operational detail only when needed to act.
// - Real manager access must come from a verified Supabase role/RLS policy
//   (gym_id + role=manager) before any real member data is shown. Until then
//   this is a clearly labelled assisted demo with fictional data only.
export type Week2AccessRole = 'member' | 'manager_demo' | 'manager';
export interface Week2ManagerDemoAccess { role: 'manager_demo'; gymSlug: string; cohort: string; }
export function parseWeek2ManagerDemo(search: string): Week2ManagerDemoAccess | null {
  const params = new URLSearchParams(search);
  const view = (params.get('view') || params.get('role') || '').toLowerCase();
  if (view !== 'manager' && view !== 'gestor') return null;
  return {
    role: 'manager_demo',
    gymSlug: sanitizeWeek2Slug(params.get('gym')) || 'demo-gym',
    cohort: sanitizeWeek2Slug(params.get('cohort')) || 'jan-2027',
  };
}
export interface Week2ManagerMember {
  memberId: string; displayName: string; journeyDay: number;
  checkpoint: Week2Checkpoint; workoutsCompleted: number;
  lastWorkoutDay: string | null; daysSinceLast: number | null; risk: Week2Risk;
  suggestedAction: 'welcome' | 'nudge' | 'celebrate' | 'none';
}
// Fictional, labelled demo cohort. Never replace with real members until
// Supabase role + RLS + DPA are confirmed.
export const WEEK2_MANAGER_DEMO_MEMBERS: Week2ManagerMember[] = [
  { memberId:'demo-001', displayName:'Marina (fictícia)', journeyDay:9, checkpoint:'week2', workoutsCompleted:3, lastWorkoutDay:'2027-01-08', daysSinceLast:1, risk:'low', suggestedAction:'celebrate' },
  { memberId:'demo-002', displayName:'João (fictício)', journeyDay:9, checkpoint:'week2', workoutsCompleted:1, lastWorkoutDay:'2027-01-02', daysSinceLast:7, risk:'high', suggestedAction:'nudge' },
  { memberId:'demo-003', displayName:'Ana (fictícia)', journeyDay:4, checkpoint:'week1', workoutsCompleted:0, lastWorkoutDay:null, daysSinceLast:null, risk:'not_activated', suggestedAction:'welcome' },
  { memberId:'demo-004', displayName:'Lucas (fictício)', journeyDay:16, checkpoint:'day30', workoutsCompleted:5, lastWorkoutDay:'2027-01-14', daysSinceLast:2, risk:'low', suggestedAction:'none' },
  { memberId:'demo-005', displayName:'Sofia (fictícia)', journeyDay:12, checkpoint:'week2', workoutsCompleted:2, lastWorkoutDay:'2027-01-07', daysSinceLast:5, risk:'medium', suggestedAction:'nudge' },
  { memberId:'demo-006', displayName:'Miguel (fictício)', journeyDay:28, checkpoint:'day30', workoutsCompleted:8, lastWorkoutDay:'2027-01-27', daysSinceLast:1, risk:'low', suggestedAction:'celebrate' },
];
export function summarizeWeek2ManagerCohort(members: Week2ManagerMember[]) {
  const total = members.length;
  const activated = members.filter(m => m.workoutsCompleted > 0).length;
  const week2Reached = members.filter(m => m.journeyDay >= 8).length;
  const week2Returned = members.filter(m => m.journeyDay >= 8 && m.workoutsCompleted >= 2).length;
  const atRisk = members.filter(m => m.risk === 'high' || m.risk === 'not_activated').length;
  const needsNudge = members.filter(m => m.suggestedAction === 'nudge' || m.suggestedAction === 'welcome').length;
  const pct = (n: number) => total ? Math.round((n / total) * 100) : 0;
  return { total, activated, activationRate: pct(activated), week2Reached, week2Returned,
    week2ReturnRate: week2Reached ? Math.round((week2Returned / week2Reached) * 100) : 0,
    atRisk, needsNudge, workouts: members.reduce((s,m)=>s+m.workoutsCompleted,0) };
}
export function buildWeek2ManagerDemoCsv(access: Week2ManagerDemoAccess, members = WEEK2_MANAGER_DEMO_MEMBERS): string {
  // Minimum operational fields only: no email, no health data, no notes.
  return buildWeek2ManagerCsv(members.map(m => ({
    gym_slug: access.gymSlug, cohort: access.cohort, member_id: m.memberId,
    member_name: m.displayName, email: '', joined_at: '', journey_day: m.journeyDay,
    checkpoint: m.checkpoint, workouts_completed: m.workoutsCompleted,
    last_workout_day: m.lastWorkoutDay || '', days_since_last: m.daysSinceLast ?? '', risk: m.risk,
  })));
}

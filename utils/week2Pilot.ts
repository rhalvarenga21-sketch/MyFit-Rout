export const WEEK2_LANDING_URL = 'https://week2-swart.vercel.app/';
export const WEEK2_PRIVACY_URL = 'https://week2-swart.vercel.app/#privacidade';
export interface Week2Origin { gymSlug?: string; cohort?: string; source?: string; joinedAt?: string; }
const SLUG = /^[a-z0-9][a-z0-9-]{1,63}$/;
export function sanitizeWeek2Slug(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  const slug = value.trim().toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '');
  return SLUG.test(slug) ? slug : undefined;
}
export function parseWeek2Origin(search: string, now = new Date()): Week2Origin | null {
  const params = new URLSearchParams(search);
  const gymSlug = sanitizeWeek2Slug(params.get('gym'));
  const cohort = sanitizeWeek2Slug(params.get('cohort'));
  const source = sanitizeWeek2Slug(params.get('source') || params.get('utm_source'));
  if (!gymSlug && !cohort) return null;
  return { gymSlug, cohort, source: source || 'qr', joinedAt: now.toISOString() };
}
export const WEEK2_ORIGIN_KEY = 'week2_origin';
export function captureWeek2Origin(search: string, storage: Pick<Storage,'getItem'|'setItem'> = localStorage): Week2Origin | null {
  const parsed = parseWeek2Origin(search);
  if (parsed) { try { storage.setItem(WEEK2_ORIGIN_KEY, JSON.stringify(parsed)); } catch {} return parsed; }
  try { const saved = storage.getItem(WEEK2_ORIGIN_KEY); return saved ? JSON.parse(saved) as Week2Origin : null; } catch { return null; }
}
export type Week2Checkpoint = 'week1'|'week2'|'day30'|'day90'|'continue';
export type Week2Risk = 'not_activated'|'low'|'medium'|'high';
export function week2Journey(startIso: string | undefined, completedDays: string[] = [], today = new Date()) {
  const start = startIso ? new Date(startIso) : today;
  const day = Math.max(1, Math.floor((today.getTime()-start.getTime())/86400000)+1);
  const checkpoint: Week2Checkpoint = day<=7?'week1':day<=14?'week2':day<=30?'day30':day<=90?'day90':'continue';
  const nextCheckpointDay = checkpoint==='week1'?8:checkpoint==='week2'?15:checkpoint==='day30'?31:checkpoint==='day90'?91:null;
  const sorted=[...completedDays].sort(); const last=sorted[sorted.length-1];
  const daysSinceLast = last ? Math.max(0, Math.floor((today.getTime()-new Date(`${last}T12:00:00`).getTime())/86400000)) : null;
  const risk: Week2Risk = completedDays.length===0?'not_activated':daysSinceLast!==null&&daysSinceLast>=7?'high':daysSinceLast!==null&&daysSinceLast>=4?'medium':'low';
  return { day, checkpoint, nextCheckpointDay, workoutsCompleted: completedDays.length, lastWorkoutDay: last||null, daysSinceLast, risk };
}
function csvCell(v: unknown): string { const s=String(v??''); return /[",\n]/.test(s)?`"${s.replace(/"/g,'""')}"`:s; }
export function buildWeek2ManagerCsv(rows: Array<Record<string,unknown>>): string {
  const h=['gym_slug','cohort','member_id','member_name','email','joined_at','journey_day','checkpoint','workouts_completed','last_workout_day','days_since_last','risk'];
  return [h.join(','),...rows.map(r=>h.map(k=>csvCell(r[k])).join(','))].join('\n');
}

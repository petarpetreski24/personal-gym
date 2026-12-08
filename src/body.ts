import type { BodyEntry } from './types.ts';
import { mondayOf, parseDate } from './engine.ts';

export const SITES = [
  { id: 'chest', label: 'Chest' },
  { id: 'waist', label: 'Waist' },
  { id: 'shoulders', label: 'Shoulders' },
  { id: 'armL', label: 'Left arm' },
  { id: 'armR', label: 'Right arm' },
  { id: 'thigh', label: 'Thigh' },
  { id: 'calf', label: 'Calf' },
] as const;

/** Gain wanted while building muscle, as % of body weight per week (novice to intermediate lifters). */
export const GAIN_TARGET = { min: 0.25, max: 0.5 };

const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const today = () => iso(new Date());

export interface WeekAvg { monday: string; avg: number; n: number; changePct?: number }

/** Average weight per calendar week (Monday to Sunday), oldest first, each with its change from the week before. */
export function weeklyWeights(entries: BodyEntry[]): WeekAvg[] {
  const by = new Map<string, number[]>();
  for (const e of entries) {
    if (e.weightKg == null) continue;
    const m = iso(mondayOf(parseDate(e.date)));
    by.set(m, [...(by.get(m) ?? []), e.weightKg]);
  }
  const weeks = [...by].sort(([a], [b]) => a.localeCompare(b)).map(([monday, w]) => ({ monday, avg: w.reduce((a, x) => a + x, 0) / w.length, n: w.length } as WeekAvg));
  weeks.forEach((w, i) => {
    const prev = weeks[i - 1];
    // only the week straight before counts, so a gap doesn't pass for one week's change
    if (prev && (parseDate(w.monday).getTime() - parseDate(prev.monday).getTime()) / 86400000 === 7) w.changePct = ((w.avg - prev.avg) / prev.avg) * 100;
  });
  return weeks;
}

/** Where the latest weekly change sits against the target. Needs a week with 2+ weigh-ins on each side to say anything. */
export function paceOf(weeks: WeekAvg[]) {
  const last = weeks[weeks.length - 1];
  const prev = weeks[weeks.length - 2];
  if (!last || last.changePct == null || !prev || last.n < 2 || prev.n < 2) return { status: 'Not enough data', text: 'Weigh in 2–3 times a week, at the same time of day, for two weeks in a row.' };
  const c = last.changePct;
  if (c < GAIN_TARGET.min) return { status: c < 0 ? 'Losing' : 'Below target', text: 'Eat a little more: about 250 kcal a day, then check again in 2–3 weeks.' };
  if (c > GAIN_TARGET.max) return { status: 'Above target', text: 'More fat than needed is likely at this rate; ease off about 150–250 kcal a day.' };
  return { status: 'On target', text: 'Keep eating as you are.' };
}

/** Change in a measurement from the first time it was taken to the latest, or undefined with fewer than two. */
export function siteChange(entries: BodyEntry[], site: string) {
  const rows = entries.filter((e) => e.cm?.[site] != null).sort((a, b) => a.date.localeCompare(b.date));
  if (rows.length < 2) return undefined;
  return { first: rows[0].cm![site], last: rows[rows.length - 1].cm![site] };
}

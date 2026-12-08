import { describe, expect, it } from 'vitest';
import { atGym, dayOfSession, doseFor, fixedExercise, navigableWeeks, reviewExercise, sessionFlags, weeklyReview, pickVariant, sessionName, stepLoad, targetFor, variantForWeek, weekNumber } from './engine.ts';
import { LIB } from './seed/library.ts';
import { DEFAULT_EQUIP, SLOTS, SLOT_BY_ID } from './seed/program.ts';
import { SEED_SESSIONS } from './seed/week1.ts';
import type { Session } from './types.ts';

const eq = DEFAULT_EQUIP;
const getEx = (id: string) => LIB[id] ?? { ...LIB['db-curl'], id, name: id };
const sessions = SEED_SESSIONS;
const t = (exId: string, slotId: string, s: Session[] = sessions) => targetFor(LIB[exId], SLOT_BY_ID[slotId], s, eq);

describe('rotation & weeks', () => {
  it('maps weeks to variants', () => {
    expect([1, 2, 3, 4, 0, -2].map(variantForWeek)).toEqual(['A', 'B', 'A', 'B', 'A', 'A']);
  });
  it('computes week numbers from block start', () => {
    expect(weekNumber(new Date(2026, 9, 26), '2026-10-26')).toBe(1);
    expect(weekNumber(new Date(2026, 10, 1), '2026-10-26')).toBe(1);
    expect(weekNumber(new Date(2026, 10, 2), '2026-10-26')).toBe(2);
    expect(weekNumber(new Date(2026, 9, 25), '2026-10-26')).toBe(0);
  });
  it('uses Nordic curls only once the anchor is found, at their own dose', () => {
    const slot = SLOT_BY_ID['L3'];
    expect(pickVariant(slot, 2, eq, getEx).exerciseId).toBe('seated-leg-curl');
    expect(pickVariant(slot, 2, { ...eq, found: ['nordic anchor'] }, getEx).exerciseId).toBe('nordic-curl');
    expect(pickVariant(slot, 3, { ...eq, found: ['nordic anchor'] }, getEx).exerciseId).toBe('seated-leg-curl');
    expect([doseFor(slot, 'nordic-curl').sets, doseFor(slot, 'nordic-curl').repMax]).toEqual([2, 6]);
    expect(doseFor(slot, 'seated-leg-curl').sets).toBe(3);
  });
});

describe('the plan from 30 Nov', () => {
  const on = (slotId: string, week: number) => pickVariant(SLOT_BY_ID[slotId], week, eq, getEx).exerciseId;
  const planned = SLOTS.flatMap((s) => [s.exerciseId, ...Object.values(s.variants ?? {}), ...(s.alternates ?? [])].filter(Boolean) as string[]);
  it('trains triceps overhead on Monday and Saturday, and alternates the rope pushdown and the machine on Friday', () => {
    expect(['A4b', 'C4b'].map((s) => SLOT_BY_ID[s].exerciseId)).toEqual(['two-hand-oh-db-ext', 'two-hand-oh-db-ext']);
    expect([7, 8, 9, 10].map((w) => on('B5b', w))).toEqual(['rope-pushdown', 'triceps-extension-machine', 'rope-pushdown', 'triceps-extension-machine']);
    for (const id of ['overhead-cable-triceps-ext', 'v-bar-pushdown']) expect(planned).not.toContain(id);
  });
  it('uses only library exercises, with no cable laterals, flyes or curls', () => {
    for (const id of planned) expect(LIB[id], id).toBeDefined();
    for (const id of ['single-arm-cable-lateral', 'seated-cable-fly', 'cable-curl']) expect(planned).not.toContain(id);
  });
  it('gives biceps four sets on Monday and Friday, and hammer curls on Upper C', () => {
    expect(['A5', 'B5a', 'C4a'].map((s) => [SLOT_BY_ID[s].exerciseId, SLOT_BY_ID[s].sets])).toEqual([['ez-bar-curl', 4], ['preacher-curl', 4], ['hammer-curl', 3]]);
  });
  it('uses the spider curl until the preacher machine is found', () => {
    expect(fixedExercise(SLOT_BY_ID['B5a'], eq, getEx)).toBe('spider-curl');
    expect(fixedExercise(SLOT_BY_ID['B5a'], { ...eq, found: ['preacher curl machine'] }, getEx)).toBe('preacher-curl');
    expect(fixedExercise(SLOT_BY_ID['A5'], eq, getEx)).toBe('ez-bar-curl');
  });
  it('gives pulldowns and seated rows 6–10 reps, and lower-body lifts three sets', () => {
    expect(['A2', 'A3'].map((s) => [SLOT_BY_ID[s].repMin, SLOT_BY_ID[s].repMax])).toEqual([[6, 10], [6, 10]]);
    expect(SLOTS.filter((s) => s.lowerBody).map((s) => s.sets)).toEqual([3, 3, 3, 3, 3]);
  });
});

describe('week 1 sessions', () => {
  it('match the volume Hevy reports', () => {
    const volume = (s: Session) => s.exercises.flatMap((e) => e.sets).reduce((a, x) => a + (x.weightKg ?? 0) * (x.reps ?? 0), 0);
    expect(sessions.map(volume)).toEqual([5041, 6082, 3915]);
  });
});

describe('session days', () => {
  const asHevy = (s: Session, title: string): Session => ({ ...s, dayId: undefined, title });
  it('tells the day from the exercises when the title is a Hevy default', () => {
    expect(sessions.map((s) => dayOfSession(asHevy(s, 'Evening workout')))).toEqual(['upperA', 'lower', 'upperB']);
  });
  it('prefers a title that names the day', () => {
    expect(dayOfSession(asHevy(sessions[0], 'Lower'))).toBe('lower');
  });
  it('makes no guess before the block, or on a tie', () => {
    expect(dayOfSession({ ...asHevy(sessions[0], 'Push'), weekNumber: 0 })).toBeUndefined();
    const tied = { ...asHevy(sessions[0], 'Mixed'), exercises: [...sessions[0].exercises.filter((e) => e.exerciseId === 'bench-press-barbell'), ...sessions[1].exercises.filter((e) => e.exerciseId === 'rdl-barbell')] };
    expect(dayOfSession(tied)).toBeUndefined();
  });
  it('names a session without emoji', () => {
    expect(sessionName(asHevy(sessions[0], 'Evening workout 🏋️'))).toBe('Upper A');
    expect(sessionName({ ...asHevy(sessions[0], 'Evening workout 🏋️'), exercises: [] })).toBe('Evening workout');
  });
});

describe('week switchers', () => {
  const at = (weekNumber: number) => ({ ...sessions[0], weekNumber });
  it('can always go back to earlier block weeks, even with no data', () => {
    expect(navigableWeeks([], 2)).toEqual([1, 2]);
    expect(navigableWeeks([], 4, 2)).toEqual([1, 2, 3, 4, 5, 6]);
  });
  it('adds pre-block weeks only when they have data, and never a future week without asking', () => {
    expect(navigableWeeks([at(-3), at(9)], 2)).toEqual([-3, 1, 2]);
  });
});

describe('week 2 targets from seed', () => {
  it('bench', () => {
    const x = t('bench-press-barbell', 'A1');
    expect(x.weightKg).toBe(52.5); expect(x.repGoals).toEqual([9, 9, 9]); expect(x.flags).toContain('pyramid');
  });
  it('lat pulldown', () => { const x = t('lat-pulldown', 'A2'); expect([x.weightKg, x.repGoals]).toEqual([50, [9, 9, 9, 9]]); });
  it('seated row ignores the extra session', () => { const x = t('seated-cable-row-v', 'A3'); expect([x.weightKg, x.repGoals]).toEqual([52, [9, 10, 10]]); });
  it('ohp', () => { const x = t('overhead-press-barbell', 'B1'); expect([x.weightKg, x.repGoals]).toEqual([30, [9, 9, 9]]); });
  it('incline db press keeps 20', () => { expect(t('incline-db-press', 'B2').weightKg).toBe(20); });
  it('rdl', () => { const x = t('rdl-barbell', 'L1'); expect([x.weightKg, x.repGoals]).toEqual([53, [9, 9, 9]]); });
  it('a capped load stays at the cap and flags going over it', () => {
    const x = targetFor(LIB['leg-press-horizontal'], { ...SLOT_BY_ID['L2'], lockedLoadKg: 85 }, sessions, eq);
    expect(x.weightKg).toBe(85); expect(x.flags).toContain('overCap');
  });
  it('leg press progresses normally now the cap is lifted', () => {
    expect(SLOT_BY_ID['L2'].lockedLoadKg).toBeUndefined();
    expect(t('leg-press-horizontal', 'L2').weightKg).toBe(95);
  });
  it('seated leg curl', () => { const x = t('seated-leg-curl', 'L3'); expect(x.weightKg).toBe(50); expect(x.flags).toContain('pyramid'); });
  it('overhead cable triceps', () => { expect(t('overhead-cable-triceps-ext', 'A4b').weightKg).toBe(20); });
  it('calf raise needs load', () => { const x = t('standing-calf-raise', 'L4'); expect(x.weightKg).toBeNull(); expect(x.reason).toBe('Add load'); });
  it('B variants calibrate', () => {
    expect(t('incline-db-curl', 'B5a').flags).toContain('calibrate');
    expect(t('ez-skull-crusher-behind-head', 'A4b').flags).toContain('calibrate');
  });
});

describe('progression rules', () => {
  const mk = (sets: [number, number][], rpe?: number): Session => ({
    id: Math.random().toString(), title: 'x', weekNumber: 1, source: 'app', startedAt: new Date(2026, 9, 1 + Math.floor(Math.random() * 20)).toISOString(), endedAt: new Date().toISOString(),
    exercises: [{ exerciseId: 'bench-press-barbell', slotId: 'A1', sets: sets.map(([w, r], i) => ({ index: i, type: 'working', weightKg: w, reps: r, rpe })) }],
  });
  it('adds weight after hitting the top on all sets', () => {
    const x = t('bench-press-barbell', 'A1', [mk([[50, 10], [50, 10], [50, 10]])]);
    expect([x.weightKg, x.repGoals]).toEqual([52.5, [6, 6, 6]]);
  });
  it('lower body needs RPE ≤ 7 or two sessions at the top', () => {
    const slot = SLOT_BY_ID['L1'];
    const rdl = (reps: number, rpe?: number): Session => ({ ...mk([]), exercises: [{ exerciseId: 'rdl-barbell', slotId: 'L1', sets: [0, 1, 2].map((i) => ({ index: i, type: 'working' as const, weightKg: 50, reps, rpe })) }] });
    expect(targetFor(LIB['rdl-barbell'], slot, [rdl(10, 9)], eq).weightKg).toBe(50);
    expect(targetFor(LIB['rdl-barbell'], slot, [rdl(10, 7)], eq).weightKg).toBe(52.5);
  });
  it('too light jumps two steps', () => {
    expect(t('bench-press-barbell', 'A1', [mk([[40, 13], [40, 13], [40, 14]])]).weightKg).toBe(45);
  });
  it('cuts 10% after two sessions below range', () => {
    const a = mk([[60, 5], [60, 5], [60, 5]]); a.startedAt = new Date(2026, 9, 1).toISOString();
    const b = mk([[60, 4], [60, 5], [60, 5]]); b.startedAt = new Date(2026, 9, 8).toISOString();
    expect(t('bench-press-barbell', 'A1', [a, b]).weightKg).toBe(52.5);
  });
  it('dumbbell steps follow the available list', () => {
    expect(stepLoad(10, LIB['db-curl'], eq)).toBe(12);
  });
});

describe('capped load review', () => {
  it('holding the cap is on track, not a regression from an earlier heavier pyramid', () => {
    const s = (w: number, r: number) => ({ index: 0, type: 'working' as const, weightKg: w, reps: r });
    const slot = { ...SLOT_BY_ID['L2'], lockedLoadKg: 85 };
    expect(reviewExercise([s(85, 10), s(85, 10), s(85, 10)], [s(75, 10), s(85, 12), s(95, 8)], LIB['leg-press-horizontal'], slot).status).toBe('On track');
    expect(reviewExercise([s(95, 8)], undefined, LIB['leg-press-horizontal'], slot).status).toBe('Over cap');
  });
});

describe('sessions not counted', () => {
  const other = { ...SEED_SESSIONS[0], id: 'other', startedAt: new Date(2026, 10, 9, 18).toISOString(), endedAt: new Date(2026, 10, 9, 19).toISOString(), weekNumber: 3, notCounted: 'another gym',
    exercises: [{ exerciseId: 'lat-pulldown', sets: [{ index: 0, type: 'working' as const, weightKg: 70, reps: 12 }] }] };
  it('stay out of targets and reviews but keep their flag', () => {
    expect(targetFor(LIB['lat-pulldown'], SLOT_BY_ID['A2'], [...sessions, other], eq).weightKg).toBe(t('lat-pulldown', 'A2').weightKg);
    expect(weeklyReview([...sessions, other], 3, eq, getEx)).toEqual([]);
    expect(sessionFlags(other, getEx)).toContain('Not counted for targets: another gym');
  });
});

describe('machines at different gyms', () => {
  const at = (id: string, day: number, gym: string | undefined, w: number, reps: number[]): Session => ({
    id, title: 'Upper A', weekNumber: 5, source: 'hevy_import', startedAt: new Date(2026, 10, day, 18).toISOString(), endedAt: new Date(2026, 10, day, 19).toISOString(), gym,
    exercises: [{ exerciseId: 'lat-pulldown', sets: reps.map((r, i) => ({ index: i, type: 'working' as const, weightKg: w, reps: r })) }],
  });
  const main = at('m', 16, undefined, 50, [8, 8, 8]);
  const other = at('o', 22, 'Other gym', 56, [8, 8, 8]);
  it('suggest from the same gym only', () => {
    expect(targetFor(LIB['lat-pulldown'], SLOT_BY_ID['A2'], atGym(LIB['lat-pulldown'], [main, other], ''), eq).weightKg).toBe(50);
    expect(targetFor(LIB['lat-pulldown'], SLOT_BY_ID['A2'], atGym(LIB['lat-pulldown'], [main, other], 'Other gym'), eq).weightKg).toBe(56);
  });
  it('review against the same gym only', () => {
    const review = weeklyReview([main, other], 5, eq, getEx).find((r) => r.sessionId === 'o')!;
    expect(review.review.status).toBe('New');
  });
  it('share free weights between gyms', () => {
    expect(atGym(LIB['bench-press-barbell'], [main, other], 'Other gym')).toHaveLength(2);
  });
});

describe('preacher curl', () => {
  it('is a machine, so another gym\'s weight does not set the main gym\'s starting point', () => {
    const preacher = LIB['preacher-curl'];
    const other: Session = { id: 'p', title: 'Upper B', weekNumber: 6, source: 'hevy_import', gym: 'Other gym', startedAt: new Date(2026, 11, 5, 16).toISOString(), endedAt: new Date(2026, 11, 5, 17).toISOString(),
      exercises: [{ exerciseId: 'preacher-curl', sets: [15, 17.5, 20].map((w, i) => ({ index: i, type: 'working' as const, weightKg: w, reps: 12 })) }] };
    expect(targetFor(preacher, SLOT_BY_ID['B5a'], atGym(preacher, [other], ''), eq).weightKg).toBeNull();
    expect(targetFor(preacher, SLOT_BY_ID['B5a'], atGym(preacher, [other], 'Other gym'), eq).weightKg).toBe(20);
  });
});

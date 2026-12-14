import fs from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseHevyText, pastedResult, replacedBy } from './hevyText.ts';
import { applySetFix } from './csv.ts';
import { dayOfSession, doseFor, fixedExercise, parseDate, pickVariant, targetFor, weekNumber } from './engine.ts';
import { LIB } from './seed/library.ts';
import { DEFAULT_EQUIP, SLOTS, SLOT_BY_ID } from './seed/program.ts';
import { COACH } from './seed/coach.ts';
import { SEED_SESSIONS } from './seed/week1.ts';
import { SET_FIXES } from './seed/weeks/reviews.ts';
import type { Session } from './types.ts';

// the text as copied from Hevy; the first workout's date was cut off
const PASTE = `Afternoon workout 💪
Duration
50m
Volume
5,041 kg
Records
1
0
0
Lat Pulldown (Cable)
SETS
WEIGHT & REPS
32kg x 10 reps
50kg x 8 reps
50kg x 8 reps
50kg x 8 reps
Bench Press (Barbell)
SETS
WEIGHT & REPS
50kg x 8 reps
52.5kg x 8 reps
52.5kg x 8 reps
Seated Cable Row - V Grip (Cable)
SETS
WEIGHT & REPS
52kg x 8 reps
52kg x 10 reps
52kg x 10 reps
Lateral Raise (Dumbbell)
SETS
WEIGHT & REPS
5kg x 15 reps
Best Volume
5kg x 15 reps
5kg x 15 reps
Overhead Triceps Extension (Cable)
SETS
WEIGHT & REPS
25kg x 8 reps
25kg x 8 reps
20kg x 10 reps

petarpetreski24
Oct 28, 2026, 7:12 PM
Evening workout 🏋️
Duration
1h 8m
Volume
6,082 kg
Records
3
0
0
Leg Press Horizontal (Machine)
SETS
WEIGHT & REPS
75kg x 10 reps
85kg x 12 reps
95kg x 8 reps
Romanian Deadlift (Barbell)
SETS
WEIGHT & REPS
53kg x 8 reps
53kg x 8 reps
53kg x 8 reps
Seated Leg Curl (Machine)
SETS
WEIGHT & REPS
40kg x 10 reps
50kg x 10 reps
55kg x 6 reps
Lateral Raise (Cable)
SETS
WEIGHT & REPS
5kg x 10 reps
5kg x 10 reps
5kg x 10 reps
Standing Calf Raise
SETS
REPS
15 reps
20 reps
20 reps
Triceps Pushdown
SETS
WEIGHT & REPS
20kg x 15 reps
Best Weight
Best Volume
Best 1 Rep Max
20kg x 15 reps
20kg x 15 reps

petarpetreski24
Yesterday at 6:03 PM
Evening workout 🏋️
Duration
59m
Volume
3,915 kg
Records
1
0
0
Incline Bench Press (Dumbbell)
SETS
WEIGHT & REPS
12.5kg x 10 reps
20kg x 8 reps
20kg x 6 reps
20kg x 8 reps
Overhead Press (Barbell)
SETS
WEIGHT & REPS
30kg x 8 reps
30kg x 8 reps
30kg x 8 reps
Seated Cable Row - V Grip (Cable)
SETS
WEIGHT & REPS
45kg x 10 reps
52kg x 10 reps
52kg x 10 reps
Butterfly (Pec Deck)
SETS
WEIGHT & REPS
35kg x 8 reps
35kg x 8 reps
35kg x 8 reps
Bicep Curl (Dumbbell)
SETS
WEIGHT & REPS
10kg x 10 reps
10kg x 11 reps
Best Volume
10kg x 9 reps
`;
const NOW = new Date(2026, 10, 2, 12, 0);
const parsed = parseHevyText(PASTE, NOW);
const plain = (s: Session) => s.exercises.map((e) => [e.exerciseId, e.sets.map((x) => [x.type, x.weightKg, x.reps])]);

describe('Hevy text', () => {
  it('reads every workout without warnings', () => {
    expect(parsed.map((w) => w.minutes)).toEqual([50, 68, 59]);
    expect(parsed.flatMap((w) => w.warnings)).toEqual([]);
  });
  it('reads dates, leaving a missing one blank', () => {
    expect(parsed.map((w) => w.start)).toEqual(['', '2026-10-28T19:12', '2026-11-01T18:03']);
  });
  it('gives the same sets and warm-ups as week 1', () => {
    const { sessions } = pastedResult(parsed, '2026-10-26');
    // week 1's seed was written before Hevy's plain "Triceps Pushdown" became the V-bar and the pec deck joined the library
    const renamed: Record<string, string> = { 'rope-pushdown': 'v-bar-pushdown', 'legacy-butterfly-pec-deck': 'pec-deck' };
    const now = (s: Session) => plain(s).map(([id, sets]) => [renamed[id as string] ?? id, sets]);
    // set types aside: the warm-up guess follows today's plan, so it can change when set counts change
    const loads = (rows: unknown[]) => JSON.stringify(rows).replace(/"(warmup|working)",/g, '');
    expect(loads(sessions.map(plain))).toBe(loads(SEED_SESSIONS.map(now)));
    expect(parsed.map((w) => w.warmups)).toEqual([['Lat Pulldown (Cable) 32×10'], [], ['Incline Bench Press (Dumbbell) 12.5×10']]);
  });
  it('tells the program days and maps every exercise, the pec deck included', () => {
    const res = pastedResult(parsed.map((w) => ({ ...w, start: w.start || '2026-10-26T15:00' })), '2026-10-26');
    expect(res.sessions.map(dayOfSession)).toEqual(['upperA', 'lower', 'upperB']);
    expect(res.legacy).toEqual([]);
    expect(res.sessions[1].id).toBe('hevy:2026-10-28T19:12');
  });
  it('warns about what it could not read, and finds nothing in other text', () => {
    const [w] = parseHevyText('Run\nDuration\n20m\nVolume\n100 kg\nTreadmill\nSETS\nTIME\n20min\nCurl\nSETS\nWEIGHT & REPS\n10kg x 5 reps', NOW);
    expect(w.warnings).toContain('Not read: 20min');
    expect(w.warnings.some((x) => x.includes('Hevy says 100'))).toBe(true);
    expect(parseHevyText('hello\nworld', NOW)).toEqual([]);
  });
});

describe('week 2 text', () => {
  const week2 = parseHevyText(fs.readFileSync(new URL('./seed/weeks/2026-11-02.txt', import.meta.url), 'utf8'), NOW);
  const ex = (w: number, id: string) => week2[w].exercises.find((e) => e.exerciseId === id)!;
  it('reads all three workouts and matches Hevy\'s volume', () => {
    expect(week2.map((w) => w.start)).toEqual(['2026-11-02T17:57', '2026-11-04T18:21', '2026-11-07T17:55']);
    expect(week2.flatMap((w) => w.warnings)).toEqual([]);
  });
  it('keeps a note under an exercise as its note, not its name', () => {
    expect(ex(0, 'single-arm-oh-db-ext').note).toBe('On my left arm, the joint hurts');
    expect(ex(0, 'machine-lateral-raise').sets).toHaveLength(3);
    expect(week2.flatMap((w) => w.legacy)).toEqual([]);
  });
  it('counts a lighter extra set on a compound as a warm-up, but not on an isolation', () => {
    // the guess follows today's plan: with three incline sets planned, 15 × 10 before three 20s is a warm-up
    expect(week2.map((w) => w.warmups)).toEqual([['Lat Pulldown (Cable) 25×12'], ['Leg Press Horizontal (Machine) 65×12'], ['Incline Bench Press (Dumbbell) 15×10']]);
    expect(ex(1, 'leg-press-calf-press').sets.map((s) => s.type)).toEqual(['working', 'working']);
  });
});

describe('week 3 text', () => {
  const week3 = parseHevyText(fs.readFileSync(new URL('./seed/weeks/2026-11-09.txt', import.meta.url), 'utf8'), NOW);
  it('reads all three workouts and matches Hevy\'s volume', () => {
    expect(week3.map((w) => w.start)).toEqual(['2026-11-09T17:40', '2026-11-11T17:59', '2026-11-13T18:15']);
    expect(week3.flatMap((w) => w.warnings)).toEqual([]);
    expect(week3.flatMap((w) => w.legacy)).toEqual([]);
  });
  it('reads plain "Triceps Pushdown" as the V-bar', () => {
    expect(week3[2].exercises.map((e) => e.exerciseId)).toContain('v-bar-pushdown');
  });
});

describe('replacing on paste', () => {
  const upperA = SEED_SESSIONS[0];
  const pasted = pastedResult([{ ...parsed[0], start: '2026-10-26T15:00' }], '2026-10-26').sessions;
  it('replaces the same program day on the same date', () => {
    expect(replacedBy([upperA, SEED_SESSIONS[1]], pasted).map((s) => s.id)).toEqual([upperA.id]);
  });
  it('keeps sessions edited here, and one with the same id', () => {
    expect(replacedBy([{ ...upperA, edited: true }], pasted)).toEqual([]);
    expect(replacedBy([{ ...upperA, id: pasted[0].id }], pasted)).toEqual([]);
  });
});

describe('set fixes', () => {
  const text = fs.readFileSync(new URL('./seed/weeks/2026-11-30.txt', import.meta.url), 'utf8');
  const lower = () => pastedResult(parseHevyText(text, NOW), '2026-10-26').sessions.find((s) => s.id === 'hevy:2026-12-02T17:39')!;
  const fix = SET_FIXES[0];
  it("marks the leg extension's accidental first set as a warm-up, so the target starts from 45.5 kg", () => {
    const before = lower();
    const fixed = applySetFix(before, fix);
    expect(fixed.exercises.find((e) => e.exerciseId === 'leg-extension')!.sets.map((s) => s.type)).toEqual(['warmup', 'working', 'working']);
    const ex = (s: Session) => targetFor(LIB['leg-extension'], SLOT_BY_ID['L3b'], [s], DEFAULT_EQUIP);
    expect([ex(before).weightKg, ex(fixed).weightKg, ex(fixed).repGoals]).toEqual([55.5, 45.5, [14, 14, 14]]);
  });
  it('changes nothing when the set is not the one described, or is already right', () => {
    const s = lower();
    expect(applySetFix(s, { ...fix, weightKg: 50 })).toBe(s);
    const fixed = applySetFix(s, fix);
    expect(applySetFix(fixed, fix)).toBe(fixed);
  });
});

describe('week 6 text', () => {
  const week6 = parseHevyText(fs.readFileSync(new URL('./seed/weeks/2026-11-30.txt', import.meta.url), 'utf8'), NOW);
  it('reads all three workouts and matches Hevy\'s volume', () => {
    expect(week6.map((w) => w.start)).toEqual(['2026-11-30T17:06', '2026-12-02T17:39', '2026-12-05T16:33']);
    expect(week6.flatMap((w) => w.warnings)).toEqual([]);
    expect(week6.flatMap((w) => w.legacy)).toEqual([]);
  });
  it('keeps a ramped isolation as working sets and notes under an exercise as notes', () => {
    const ext = week6[1].exercises.find((e) => e.exerciseId === 'leg-extension')!;
    expect(ext.sets.map((s) => s.type)).toEqual(['working', 'working', 'working']);
    expect(ext.note).toBe('The first rep had additional weight i didnt see');
    expect(week6.map((w) => w.warmups)).toEqual([[], [], []]);
  });
});

describe('week 7 text', () => {
  const week7 = parseHevyText(fs.readFileSync(new URL('./seed/weeks/2026-12-07.txt', import.meta.url), 'utf8'), NOW);
  it('reads all three workouts and matches Hevy\'s volume', () => {
    expect(week7.map((w) => w.start)).toEqual(['2026-12-07T19:00', '2026-12-09T17:17', '2026-12-11T17:33']);
    expect(week7.flatMap((w) => w.warnings)).toEqual([]);
    expect(week7.flatMap((w) => w.legacy)).toEqual([]);
  });
});

describe('coached week', () => {
  it('gives each exercise as many sets as its slot, for exercises the plan has that week', () => {
    for (const { from, targets } of COACH) {
      const week = weekNumber(parseDate(from), '2026-10-26');
      const equip = { ...DEFAULT_EQUIP, found: ['preacher curl machine'] };
      const planned = new Map(SLOTS.map((slot) => {
        const id = slot.exerciseId ? fixedExercise(slot, equip, (i) => LIB[i]) : pickVariant(slot, week, equip, (i) => LIB[i]).exerciseId;
        return [id, doseFor(slot, id).sets];
      }));
      for (const [id, t] of Object.entries(targets)) expect([id, t.reps.length]).toEqual([id, planned.get(id)]);
    }
  });
});

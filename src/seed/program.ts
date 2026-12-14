import type { Day, Muscle, Slot } from '../types.ts';

export const DAYS: Day[] = [
  { id: 'upperA', name: 'Upper A', order: 1, optional: false },
  { id: 'lower', name: 'Lower', order: 2, optional: false },
  { id: 'upperB', name: 'Upper B', order: 3, optional: false },
  { id: 'upperC', name: 'Upper C', order: 4, optional: true },
];
export const DAY_INFO: Record<string, { when: string; mins: number }> = {
  upperA: { when: 'Mon', mins: 65 },
  lower: { when: 'Wed (Tue on 4-day weeks)', mins: 65 },
  upperB: { when: 'Fri (Thu on 4-day weeks)', mins: 65 },
  upperC: { when: 'Sat (optional)', mins: 45 },
};

/** Sessions before this date followed an earlier version of the plan, so they aren't judged against this one. */
export const PLAN_FROM = new Date(2026, 10, 30);

type V = [string, string];
let n = 0;
function f(id: string, dayId: Slot['dayId'], label: string, ex: string, sets: number, repMin: number, repMax: number, rpe: [number, number], o: Partial<Slot> = {}): Slot {
  return { id, dayId, order: ++n, label, kind: 'fixed', exerciseId: ex, sets, repMin, repMax, rpeTarget: rpe, ...o };
}
function r(id: string, dayId: Slot['dayId'], label: string, v: V, sets: number, repMin: number, repMax: number, rpe: [number, number], o: Partial<Slot> = {}): Slot {
  return { id, dayId, order: ++n, label, kind: 'rotating', variants: { A: v[0], B: v[1] }, sets, repMin, repMax, rpeTarget: rpe, ...o };
}

/*
 * From 30 Nov 2026, for muscle growth everywhere. Upper body trains twice a week; legs once, at three sets per
 * exercise, with leg extensions added because leg press barely grows the rectus femoris. The lower day also
 * carries side and rear delts, and the leg extension and curl are supersetted to keep it near an hour.
 * - Lat pulldown and seated rows: 6–10 reps; add weight once every set reaches 10.
 * - Side delts: dumbbells on Upper A, the machine on the lower day.
 * - Triceps: the two-hand dumbbell overhead extension on Monday and Saturday (stretched long head), and on Friday
 *   the rope pushdown and the extension machine alternating weekly (elbows by the sides), so both movements
 *   train every week. No cable overhead extension, no V-bar.
 * - Biceps twice a week at four sets each: EZ bar on Monday; preacher curl on Friday, with the spider curl
 *   (dumbbells, same arm-forward position) until the main gym's preacher machine is ticked in Settings.
 *   Cable curls are out. Upper C adds hammer curls.
 * - Chest fly: pec deck only.
 * - Lat pulldown and incline press get a 4th set, so back and chest reach about 10 hard sets a week without Upper C.
 * Since week 8: incline press opens Upper B (after the overhead press it dropped about three reps a set) and has
 * three sets; calves are supersetted with the leg press to shorten the lower day.
 * Alternates count for the slot when done instead, and each keeps its own progress.
 */
export const SLOTS: Slot[] = [
  f('A1', 'upperA', 'Horizontal press', 'bench-press-barbell', 3, 6, 10, [8, 9]),
  f('A2', 'upperA', 'Vertical pull', 'lat-pulldown', 4, 6, 10, [8, 9]),
  f('A3', 'upperA', 'Seated row', 'seated-cable-row-v', 3, 6, 10, [8, 9], { alternates: ['seated-cable-row-wide', 'seated-row-machine'] }),
  f('A4a', 'upperA', 'Side delts', 'db-lateral-raise', 3, 12, 20, [9, 10], { superset: 'A4', alternates: ['machine-lateral-raise'] }),
  f('A4b', 'upperA', 'Triceps, overhead', 'two-hand-oh-db-ext', 3, 10, 15, [9, 10], { superset: 'A4', alternates: ['triceps-extension-machine'] }),
  f('A5', 'upperA', 'Biceps', 'ez-bar-curl', 4, 8, 12, [9, 10]),

  f('L1', 'lower', 'Hip hinge', 'rdl-barbell', 3, 6, 10, [7, 8], { lowerBody: true }),
  f('L2', 'lower', 'Leg press', 'leg-press-horizontal', 3, 8, 12, [8, 9], { superset: 'L2', lowerBody: true }),
  f('L4', 'lower', 'Calves', 'standing-calf-raise', 3, 10, 15, [9, 10], { superset: 'L2', lowerBody: true, alternates: ['leg-press-calf-press'] }),
  r('L3', 'lower', 'Hamstring curl', ['seated-leg-curl', 'nordic-curl'], 3, 8, 12, [8, 9], { superset: 'L3', lowerBody: true, doses: { 'nordic-curl': { sets: 2, repMin: 3, repMax: 6 } } }),
  f('L3b', 'lower', 'Quads (extension)', 'leg-extension', 3, 10, 15, [9, 10], { superset: 'L3', lowerBody: true }),
  f('L5a', 'lower', 'Side delts (machine)', 'machine-lateral-raise', 3, 12, 20, [9, 10], { superset: 'L5', alternates: ['db-lateral-raise'] }),
  f('L5b', 'lower', 'Rear delts', 'reverse-pec-deck', 3, 12, 20, [9, 10], { superset: 'L5', alternates: ['rope-face-pull'] }),

  f('B2', 'upperB', 'Incline press', 'incline-db-press', 3, 8, 12, [8, 9]),
  f('B1', 'upperB', 'Vertical press', 'overhead-press-barbell', 3, 6, 10, [8, 9]),
  f('B3', 'upperB', 'Supported row', 'one-arm-db-row', 3, 8, 12, [8, 9]),
  f('B4', 'upperB', 'Chest fly', 'pec-deck', 3, 10, 15, [9, 10]),
  f('B5a', 'upperB', 'Biceps', 'preacher-curl', 4, 8, 12, [9, 10], { superset: 'B5', alternates: ['spider-curl'] }),
  r('B5b', 'upperB', 'Triceps', ['rope-pushdown', 'triceps-extension-machine'], 4, 10, 15, [9, 10], { superset: 'B5' }), // rope on odd weeks, machine on even; 4 sets to match the preacher curl it pairs with

  f('C1', 'upperC', 'Chest press', 'chest-press-machine', 3, 8, 12, [8, 9]),
  f('C2', 'upperC', 'Pull-up', 'assisted-pull-up', 3, 6, 10, [8, 9]),
  f('C3', 'upperC', 'Side delts', 'db-lateral-raise', 3, 12, 20, [9, 10], { alternates: ['machine-lateral-raise'] }),
  f('C4a', 'upperC', 'Biceps, extra', 'hammer-curl', 3, 8, 12, [9, 10], { superset: 'C4' }),
  f('C4b', 'upperC', 'Triceps, extra', 'two-hand-oh-db-ext', 3, 10, 15, [9, 10], { superset: 'C4' }),
];

export const SLOT_BY_ID: Record<string, Slot> = Object.fromEntries(SLOTS.map((s) => [s.id, s]));
export const PLANNED_IDS = new Set(SLOTS.flatMap((s) => [...(s.exerciseId ? [s.exerciseId] : Object.values(s.variants!)), ...(s.alternates ?? [])]));

export const MUSCLE_TARGETS: { muscle: Muscle; label: string; min: number; max?: number; note?: string }[] = [
  { muscle: 'chest', label: 'Chest', min: 10 },
  { muscle: 'lats_upper_back', label: 'Lats / upper back', min: 10 },
  { muscle: 'side_delts', label: 'Side delts', min: 6, max: 12 },
  { muscle: 'rear_delts', label: 'Rear delts', min: 4 },
  { muscle: 'triceps', label: 'Triceps', min: 10, max: 16 },
  { muscle: 'biceps', label: 'Biceps', min: 10, max: 16 },
  { muscle: 'quads', label: 'Quads', min: 6 },
  { muscle: 'hamstrings', label: 'Hamstrings', min: 6 },
  { muscle: 'glutes', label: 'Glutes', min: 4 },
  { muscle: 'calves', label: 'Calves', min: 3 },
];

export const DEFAULT_EQUIP = {
  dumbbells: [2, 4, 5, 6, 7, 7.5, 8, 9, 10, 12, 12.5, 14, 15, 16, 17.5, 20, 22.5, 25, 27.5, 30, 32.5, 35],
  cableStep: 2.5,
  barStep: 2.5,
  unavailable: [] as string[],
  found: [] as string[],
};
export const DEFAULT_BLOCK_START = '2026-10-26';

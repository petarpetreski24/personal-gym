/** Hand-set targets for one week at the main gym, replacing the automatic suggestion. from = that week's Monday. */
export interface CoachTarget { weightKg: number; reps: number[]; why: string }
export const COACH: { from: string; targets: Record<string, CoachTarget> }[] = [{
  from: '2026-12-14',
  targets: {
    'bench-press-barbell': { weightKg: 57.5, reps: [8, 7, 7], why: '55 × 10/10/8 says you are ready now. Fewer reps at the new weight is expected. If the first set is under 6, go back to 55.' },
    'lat-pulldown': { weightKg: 50, reps: [10, 10, 10, 10], why: 'All four sets at 50. If all reach 10 cleanly, go one pin up next time.' },
    'seated-cable-row-v': { weightKg: 40, reps: [9, 9, 8], why: '35 was a cautious restart. Warm up with 35 × 8; if that leaves 3+ reps in the tank, do all three sets at 40.' },
    'db-lateral-raise': { weightKg: 6, reps: [14, 13, 12], why: '20/20/20 at 5 kg, so move up. 6 kg is 20% heavier, so fewer reps is normal. Lower over 2 s.' },
    'two-hand-oh-db-ext': { weightKg: 15, reps: [13, 13, 12], why: 'A rep or two more. Deep stretch behind the head. If the left elbow complains, use the machine today.' },
    'ez-bar-curl': { weightKg: 19, reps: [11, 11, 10, 10], why: 'Stay at 19 until you get 12s. Do the 4th set: last time you stopped at 3.' },
    'rdl-barbell': { weightKg: 60, reps: [8, 8, 8], why: 'Two sets hit 10 at 57.5. Keep 2–3 reps in reserve and the back flat.' },
    'leg-press-horizontal': { weightKg: 113, reps: [10, 10, 10], why: '108 × 13 had room left: one pin up, all sets at the same weight.' },
    'standing-calf-raise': { weightKg: 30, reps: [14, 13, 13], why: 'All three at 30, not starting at 25. Knees straight, 1 s pause at the bottom.' },
    'seated-leg-curl': { weightKg: 54, reps: [9, 9, 9], why: '49 × 13 on every set is past the range: one pin up.' },
    'leg-extension': { weightKg: 50.5, reps: [12, 12, 12], why: '45.5 × 15 on every set: about 5 kg up. If the stack only offers 55.5, do 10 there.' },
    'machine-lateral-raise': { weightKg: 46, reps: [13, 12, 12], why: '41 × 18 is past needing this weight; 46 gave you 10 on 26 Nov. Do all three sets (last time was two).' },
    'reverse-pec-deck': { weightKg: 18, reps: [20, 20, 20], why: 'Get 20 on all three, then go one pin up next week.' },
    'incline-db-press': { weightKg: 22.5, reps: [9, 9, 8], why: 'Now first. Fresh you did 8/9/9; after the overhead press only 6/6/6. Warm up with 15 × 10.' },
    'overhead-press-barbell': { weightKg: 35, reps: [8, 8, 8], why: 'Now second, so a rep less than last time is fine.' },
    'one-arm-db-row': { weightKg: 17.5, reps: [10, 10, 10], why: 'Left arm first, then match it on the right.' },
    'pec-deck': { weightKg: 38.5, reps: [12, 11, 11], why: 'Same weight, more reps. Pause 1 s in the stretch.' },
    'preacher-curl': { weightKg: 22.5, reps: [11, 11, 10, 10], why: 'No 20 kg ramp: all four sets at 22.5, full stretch at the bottom, no bouncing.' },
    'triceps-extension-machine': { weightKg: 25, reps: [12, 12, 11, 11], why: 'Your 25 × 10/8 in November came after other triceps work; you are stronger now.' },
  },
}];

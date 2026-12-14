/** Sessions kept in history but kept out of targets and reviews, by id, with the reason. */
export const NOT_COUNTED: Record<string, string> = {
  'hevy:2026-11-09T17:40': 'another gym, crowded',
};

/** A set whose type was wrong in the text Hevy shares, matched by session, exercise, position and weight. */
export interface SetFix { sessionId: string; exerciseId: string; setIndex: number; weightKg: number; type: 'warmup' | 'working'; why: string }
export const SET_FIXES: SetFix[] = [
  // the leg extension stack had extra weight on the first set by mistake; it stays in history but sets no target
  { sessionId: 'hevy:2026-12-02T17:39', exerciseId: 'leg-extension', setIndex: 0, weightKg: 55.5, type: 'warmup', why: 'extra weight on the stack by mistake' },
];

/** Sessions at a gym other than the main one, by id. Set once, so a later change in History sticks. */
export const GYMS: Record<string, string> = {
  'hevy:2026-11-22T18:00': 'Other gym',
  'hevy:2026-12-05T16:33': 'Other gym',
  'hevy:2026-12-07T19:00': 'Other gym',
};

/** Optional kit seen in a main-gym session, ticked once; unticking it in Settings sticks. */
export const FOUND = ['preacher curl machine'];

/** Exercise notes shipped with the app. Each becomes the exercise's note once, if it has none (or still has the exact text it replaces). */
export const NOTES: { key: string; exerciseId: string; text: string; replaces?: string }[] = [{
  key: 'left-elbow-2026-11',
  exerciseId: 'overhead-cable-triceps-ext',
  text: 'Left elbow hurt on 2 Nov (single-arm DB extension). Go light: about 15 kg, straight wrists, pain-free reps only. If it hurts during the set or the next day, do rope pushdowns that day instead.',
}, {
  key: 'left-elbow-skull-2026-11',
  exerciseId: 'ez-skull-crusher-behind-head',
  text: 'First time, and it loads the elbow. Start with the empty EZ bar or 5 kg on it, lower slowly behind the head, pain-free reps only. If the left elbow hurts, do rope pushdowns that day instead.',
}, {
  key: 'two-hand-oh-2026-12',
  exerciseId: 'two-hand-oh-db-ext',
  text: 'New from 30 Nov. Two hands on one dumbbell, seated with back support. The single-arm version hurt the left elbow on 2 Nov, so start light (about 10–12.5 kg), lower slowly and keep every rep pain-free. If the elbow hurts, use the cable overhead extension that day.',
}, {
  key: 'two-hand-oh-2026-12b',
  exerciseId: 'two-hand-oh-db-ext',
  replaces: "New from 30 Nov. Two hands on one dumbbell, seated with back support. The single-arm version hurt the left elbow on 2 Nov, so start light (about 10–12.5 kg), lower slowly and keep every rep pain-free. If the elbow hurts, use the cable overhead extension that day.",
  text: 'Two hands on one dumbbell, seated with back support. The single-arm version hurt the left elbow on 2 Nov, so start light (about 10–12.5 kg), lower slowly and keep every rep pain-free. If the elbow hurts, use the triceps extension machine that day. No cable triceps work in the plan.',
}, {
  key: 'spider-curl-2026-12',
  exerciseId: 'spider-curl',
  text: 'Friday biceps until the preacher machine at your main gym is ticked in Settings. Start around 7.5 kg (your incline curl weight) for 10 reps.',
}, {
  key: 'hammer-curl-2026-12',
  exerciseId: 'hammer-curl',
  text: 'Saturday biceps and forearms. First time: start around 10 kg (your standing curl weight) and pick a weight you can do about 10 reps with.',
}];

/** Week reviews shipped with the app, keyed by the week's Monday. Each becomes that week's remark if it has none. */
export const REVIEWS: { from: string; text: string }[] = [{
  from: '2026-12-07',
  text: `Your best week so far. Bench 55 × 10/10/8 (was 7/7/7). RDL 57.5 × 10. Leg press 108 × 13. Leg curl 49 × 13 and leg extension 45.5 × 15 on every set. DB row 17.5 × 10 (was 15). Rope pushdown 30 × 15. Monday 7 Dec was at another gym.

Watch:
- Incline press fell to 6/6/6 after the overhead press, so it now goes first on Friday.
- Lower took 92 min. Superset calf raises with the leg press, and time rests: 2–3 min heavy, 60–90 s elsewhere.
- You do 3 sets where the plan says 4 on the curls and the pulldown; the 4th is what still needs doing.
- Warm-up sets (rope 17.5, preacher 20) are fine, but then keep one working weight.`,
}, {
  from: '2026-11-30',
  text: `First week on the new program. Bench 55 × 7 on every set. RDL up to 57.5 × 8 on every set. Leg press 103 × 11 and seated leg curl 49 × 11, both straight sets. Reverse fly 18 × 15 on every set (was 10). Lateral raise machine 41 × 13/16/16. Saturday 5 Dec was at another gym: incline DB 22.5 × 8/9/9 then 20 × 6, OHP 35 × 7/8/7, DB row 15 × 12 on every set, pec deck 35/40/40 × 12. Machine and cable weights from that gym are tracked separately.

Watch:
- Seated row dropped from 52 kg to 30–35 kg × 10 on the V-grip. Treat 30–35 kg as the new starting weight and build from there.
- Leg extension: the first set carried extra weight you didn't see (55.5 × 10), then 45.5 × 13 twice. Working weight is 45.5 kg.
- Still ramping the weight up across sets (lat pulldown 44/47/50, leg extension, pec deck, preacher curl). Use one weight for every set.
- No direct biceps work at your main gym: the EZ curl was skipped on Monday, and Saturday used the preacher machine at the other gym.
- Calf raise at 25 kg with straight knees (30 kg last time) — keep the straight-knee form and rebuild the weight.
- Monday took 67 min, Lower 63, Saturday 75.`,
}, {
  from: '2026-11-23',
  text: `Short week: two sessions (lower 27 min, upper 29 min). Leg press up to 103 × 10, leg curl 49 × 10/10, calf machine 30 × 15. Incline DB best 22.5 × 8, OHP 35 × 6/6/4, DB row 15 × 10, cable curl and rope pushdown 22.5 × 15.

Watch:
- No Upper A this week, so chest, back and biceps got few hard sets (chest 3, back 1, biceps 2.5).
- Lateral raise machine: 46 kg reached only 10 reps. Start from 41 kg × 12.
- 28 Nov: the sets listed add up to 2,425 kg against Hevy's 2,575 kg, so a set may be missing (perhaps a second DB row set). The 22.5 × 8 incline set comes from the best-weight record.`,
}, {
  from: '2026-11-16',
  text: `Two gyms this week. Bench 52.5 × 10/10 (up from 9/8/8), then 55 × 8 on Sunday. RDL 55 × 9 on every set. Incline DB 20 × 11/10/11, DB row 12.5 × 12, OHP up to 35 × 6, lateral raise 5 kg × 17 then 6 kg × 12. Sunday 22 Nov was at the other gym; its machine and cable weights are tracked separately.

Watch:
- Most lifts were ramped up across sets (bench, rows, pulldown, pec deck, pushdown, calves, leg press). After warm-ups, use one working weight for every set so progress compares.
- Seated leg curl dropped to 45 kg × 12/10/9 from 50 × 11.
- Reverse fly machine at 18 kg stopped at 10 reps, below its 12–20 range; use about 15 kg.
- The sets listed for 16, 20 and 22 Nov add up to less than Hevy's totals (5,179 vs 5,789; 2,550 vs 3,481; 4,698 vs 5,138 kg), so some sets may be missing.`,
}, {
  from: '2026-11-09',
  text: `Strong week. OHP 30 × 10 on every set, so it moves up to 32.5 kg. Incline DB 20 × 10/9/10. RDL up to 55 kg × 8. Leg curl 50 × 11 on every set. Cable lateral raise and face pull hit 20 reps, so both go up a step. DB row 12.5 × 8/8/10. First tries: V-bar pushdown 22.5 × 15, EZ curl 19 × 10.

Not counted: Monday 9 Nov was at another, crowded gym (incline barbell instead of bench, different machines). It stays in history and in the hard sets, but targets come from your usual gym.

Watch:
- Skull crushers are new on Monday and load the elbow. Start light and keep the left elbow pain-free; if it hurts, do rope pushdowns that day.
- Log calf raises in Hevy as Standing Calf Raise (Dumbbell) or (Machine) so the weight is saved. This week's 20 kg sets were added by hand.
- Isolations were pyramided again (fly 5 → 7.5, EZ curl 16.5 → 19, V-bar 17.5 → 22.5). Go straight to the working weight; a lighter first set counts as a working set.
- Lower took 77 min and Monday 82, against 55 and 50 planned.`,
}, {
  from: '2026-11-02',
  text: `Good week. Bench 52.5 × 9/8/8 (up from 8/8). Lat pulldown up to 52 kg × 8. Incline DB 20 × 9/8/9 and OHP 30 × 9 on every set, both a rep up. RDL 53 × 10 on every set. Leg press held 85 kg with straight sets, as planned.

Watch:
- Left elbow hurt on the single-arm overhead DB extension. Monday's overhead cable extension: start at 15–20 kg, straight wrists, pain-free reps only. If it hurts during the set or is still sore the next day, do rope pushdowns that day instead, and get it checked if it keeps coming back.
- Benches taken: the dumbbell lateral raise works standing, no bench needed. If you use the machine, its setup is under Exercises.
- Left side weaker on the DB row: normal for a right-hander (the dominant arm is about 10% stronger on average). Start each set with the left arm and match its reps on the right.
- Seated leg curl was skipped, so hamstrings got 4.5 of 6 hard sets.
- Go straight to the working weight on isolations: calf press 45 → 65, cable fly 14 → 18 and rope 10 → 12.5 count as pyramids.
- Upper A took 73 min against a planned 50. Lower took 59, down from 68.`,
}];

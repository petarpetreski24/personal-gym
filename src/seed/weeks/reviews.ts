/** Sessions kept in history but kept out of targets and reviews, by id, with the reason. */
export const NOT_COUNTED: Record<string, string> = {
  'hevy:2026-11-09T17:40': 'another gym, crowded',
};

/** Exercise notes shipped with the app. Each becomes the exercise's note once, if it has none. */
export const NOTES: { key: string; exerciseId: string; text: string }[] = [{
  key: 'left-elbow-2026-11',
  exerciseId: 'overhead-cable-triceps-ext',
  text: 'Left elbow hurt on 2 Nov (single-arm DB extension). Go light: about 15 kg, straight wrists, pain-free reps only. If it hurts during the set or the next day, do rope pushdowns that day instead.',
}, {
  key: 'left-elbow-skull-2026-11',
  exerciseId: 'ez-skull-crusher-behind-head',
  text: 'First time, and it loads the elbow. Start with the empty EZ bar or 5 kg on it, lower slowly behind the head, pain-free reps only. If the left elbow hurts, do rope pushdowns that day instead.',
}];

/** Week reviews shipped with the app, keyed by the week's Monday. Each becomes that week's remark if it has none. */
export const REVIEWS: { from: string; text: string }[] = [{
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

# Gym Tracker

Minimal mobile PWA to look over my Upper A / Lower / Upper B program, choose the rotating exercises each week, and review history. Workouts are logged in Hevy; each week I import the Hevy CSV export here. No backend: data lives on the device (Settings → Export JSON to back up).

- **Program** – opens on this week, with earlier weeks one tap back. Each split shows suggested and previous weight, reps, RPE and rest per exercise. Rotating exercises are assigned: week A and week B alternate, with the pairings chosen in `src/seed/program.ts`. Also a rotation calendar (next 8 weeks) and rotation history (what was actually done each week).
- **History** – this week plus earlier weeks with imported data (never future weeks): sessions, auto review with next target, week remarks, hard sets per muscle, "Copy week summary".
- **Exercises** – library with how-to, notes, PRs and e1RM chart.

**Stack:** React 19, TypeScript, Vite, `vite-plugin-pwa` (installable, works offline), Dexie (IndexedDB) for storage, Recharts for charts, Vitest for tests. Every push to `main` builds the app and deploys it to GitHub Pages (`.github/workflows/deploy.yml`).

```bash
npm install
npm run dev      # local dev server
npm test         # progression / rotation tests
npm run build    # static site in dist/
```

## Weekly routine

Quickest: copy the week's workouts as text from Hevy → open the app → History → **Paste from Hevy**, check the dates, add them. The text doesn't mark warm-ups, so opening sets at 70% or less of the exercise's heaviest count as warm-ups; the preview lists them.

Training at another gym: add it in Settings → Gyms, then tap the session's gym in History. Machine and cable weights are only compared within the same gym; barbells and dumbbells are shared. With one gym the picker stays hidden.

Or: Hevy → Settings → Export workout data (CSV) → open the app → History → **Import Hevy CSV**. Always import the full export. A session is identified by its start time, so re-importing brings in renames and edits made in Hevy. Sets you corrected in the app are kept, and sessions no longer in the export are removed only after you confirm.

## Deploy (GitHub Pages)

Push to `main`; `.github/workflows/deploy.yml` tests, builds and publishes. Repo → Settings → Pages → Source: GitHub Actions. Any static host works (build `npm run build`, publish `dist`).

Known issues in the old export (fix in History by tapping a set): 2 Oct 2026 calf raise "13 kg" (should be 130), 29 Jul 2026 machine shoulder press weight/reps swapped.

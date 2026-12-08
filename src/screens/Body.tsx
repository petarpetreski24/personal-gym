import { useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db.ts';
import { GAIN_TARGET, SITES, paceOf, siteChange, today, weeklyWeights } from '../body.ts';
import { fmtDay, fmtNum, parseNum } from '../util.ts';
import { parseDate } from '../engine.ts';
import type { BodyEntry } from '../types.ts';

const signed = (n: number, digits = 1) => `${n > 0 ? '+' : ''}${n.toFixed(digits)}`;

export default function Body() {
  const entries = useLiveQuery(() => db.body.toArray());
  const [date, setDate] = useState(today());
  const [weight, setWeight] = useState('');
  const [cm, setCm] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');
  if (!entries) return null;

  const weeks = weeklyWeights(entries);
  const pace = paceOf(weeks);
  const latest = weeks[weeks.length - 1];

  const save = async () => {
    const w = parseNum(weight);
    const sizes: Record<string, number> = {};
    for (const [k, v] of Object.entries(cm)) { const n = parseNum(v); if (n != null && n > 0) sizes[k] = n; }
    if (!date || (w == null && !Object.keys(sizes).length)) { setMsg('Enter a weight or at least one measurement.'); return; }
    // one entry per day: fill in what was entered and keep what was already saved for that day
    const old = await db.body.get(date);
    const next: BodyEntry = { date, ...(old ?? {}), ...(w != null && w > 0 ? { weightKg: w } : {}), cm: { ...(old?.cm ?? {}), ...sizes } };
    if (!Object.keys(next.cm ?? {}).length) delete next.cm;
    await db.body.put(next);
    setWeight(''); setCm({}); setMsg('Saved.');
  };
  const remove = async (d: string) => { if (confirm(`Delete the ${fmtDay(parseDate(d))} entry?`)) await db.body.delete(d); };

  return (
    <>
      <div className="card">
        <h3>Weigh-in and measurements</h3>
        <label>Date<input type="date" value={date} max={today()} onChange={(e) => setDate(e.target.value)} /></label>
        <label>Weight (kg)<input inputMode="decimal" value={weight} placeholder="81.0" onChange={(e) => setWeight(e.target.value)} /></label>
        <details>
          <summary>Tape measurements (cm)</summary>
          {SITES.map((s) => (
            <label key={s.id}>{s.label}<input inputMode="decimal" value={cm[s.id] ?? ''} onChange={(e) => setCm({ ...cm, [s.id]: e.target.value })} /></label>
          ))}
          <p className="muted small">Same spot, same time, relaxed (arms: flexed or relaxed, but always the same way).</p>
        </details>
        <div className="row"><button className="btn" onClick={save}>Save</button></div>
        {msg && <p className="muted small">{msg}</p>}
      </div>

      <div className="card">
        <h3>Weight pace</h3>
        {!latest && <p className="muted small">No weigh-ins yet. Target: gain about {GAIN_TARGET.min}–{GAIN_TARGET.max}% of body weight a week while building.</p>}
        {latest && (
          <>
            <div className="between small"><span>This week's average</span><b>{fmtNum(latest.avg)} kg ({latest.n} {latest.n === 1 ? 'weigh-in' : 'weigh-ins'})</b></div>
            {latest.changePct != null && <div className="between small"><span>Change from last week</span><b>{signed(latest.changePct, 2)}%</b></div>}
            <div className="between small"><span>Target</span><span>{GAIN_TARGET.min}–{GAIN_TARGET.max}% a week{latest ? ` (${fmtNum(latest.avg * GAIN_TARGET.min / 100)}–${fmtNum(latest.avg * GAIN_TARGET.max / 100)} kg)` : ''}</span></div>
            <p><span className="chip">{pace.status}</span> <span className="small">{pace.text}</span></p>
            <h3>Weekly averages</h3>
            {[...weeks].reverse().map((w) => (
              <div key={w.monday} className="between small prow">
                <span className="muted">Week of {fmtDay(parseDate(w.monday))}</span>
                <span>{fmtNum(w.avg)} kg{w.changePct != null && ` · ${signed(w.changePct, 2)}%`}</span>
              </div>
            ))}
          </>
        )}
      </div>

      {SITES.some((s) => siteChange(entries, s.id)) && (
        <div className="card">
          <h3>Measurements</h3>
          {SITES.map((s) => {
            const c = siteChange(entries, s.id);
            return c && <div key={s.id} className="between small prow"><span className="muted">{s.label}</span><span>{fmtNum(c.first)} → {fmtNum(c.last)} cm ({signed(c.last - c.first)})</span></div>;
          })}
        </div>
      )}

      {entries.length > 0 && (
        <div className="card">
          <h3>Entries</h3>
          {[...entries].sort((a, b) => b.date.localeCompare(a.date)).map((e) => (
            <div key={e.date} className="between small prow">
              <span>{fmtDay(parseDate(e.date))}{e.weightKg != null && ` · ${fmtNum(e.weightKg)} kg`}{e.cm && ` · ${SITES.filter((s) => e.cm![s.id] != null).map((s) => `${s.label.toLowerCase()} ${e.cm![s.id]}`).join(', ')}`}</span>
              <button className="textbtn" aria-label={`Delete ${e.date}`} onClick={() => remove(e.date)}>Delete</button>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

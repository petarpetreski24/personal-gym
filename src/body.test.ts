import { describe, expect, it } from 'vitest';
import { paceOf, siteChange, weeklyWeights } from './body.ts';
import type { BodyEntry } from './types.ts';

const w = (date: string, weightKg: number): BodyEntry => ({ date, weightKg });

describe('weekly weights', () => {
  // 2026-12-07 is a Monday
  const entries = [w('2026-12-07', 81), w('2026-12-09', 81.2), w('2026-12-13', 80.8), w('2026-12-14', 81.4), w('2026-12-16', 81.6), w('2026-12-18', 81.8)];
  it('averages Monday to Sunday and gives each week its change from the one before', () => {
    const weeks = weeklyWeights(entries);
    expect(weeks.map((x) => [x.monday, x.n, Math.round(x.avg * 100) / 100])).toEqual([['2026-12-07', 3, 81], ['2026-12-14', 3, 81.6]]);
    expect(weeks[1].changePct).toBeCloseTo(0.74, 2);
    expect(weeks[0].changePct).toBeUndefined();
  });
  it('gives no change across a missing week', () => {
    const weeks = weeklyWeights([w('2026-12-07', 81), w('2026-12-21', 82)]);
    expect(weeks[1].changePct).toBeUndefined();
  });
  it('ignores entries that only hold measurements', () => {
    expect(weeklyWeights([{ date: '2026-12-07', cm: { armL: 35 } }])).toEqual([]);
  });
});

describe('pace', () => {
  const two = (a: number, b: number) => weeklyWeights([w('2026-12-07', a), w('2026-12-09', a), w('2026-12-14', b), w('2026-12-16', b)]);
  it('says too little data until each of two weeks has two weigh-ins', () => {
    expect(paceOf([]).status).toBe('Not enough data');
    expect(paceOf(weeklyWeights([w('2026-12-07', 81), w('2026-12-14', 81.3)])).status).toBe('Not enough data');
  });
  it('compares the latest weekly change with 0.25–0.5%', () => {
    expect(paceOf(two(81, 81.3)).status).toBe('On target'); // +0.37%
    expect(paceOf(two(81, 81.1)).status).toBe('Below target');
    expect(paceOf(two(81, 80.5)).status).toBe('Losing');
    expect(paceOf(two(81, 81.6)).status).toBe('Above target'); // +0.74%
  });
});

describe('measurements', () => {
  it('reports first and latest, only once there are two', () => {
    const e: BodyEntry[] = [{ date: '2026-12-09', cm: { armL: 35 } }, { date: '2027-01-09', cm: { armL: 36, waist: 80 } }];
    expect(siteChange(e, 'armL')).toEqual({ first: 35, last: 36 });
    expect(siteChange(e, 'waist')).toBeUndefined();
  });
});

import { addDays, dayKey } from './days';
import { describe, expect, it } from 'vitest';

import type { DayLog, Sore } from '@/types';
import { emptyDayLog } from '@/utils/day-log';
import {
  isLongRunning,
  logsSince,
  medianDaysToHeal,
  mostCommonZone,
  soreDays,
  soresActiveSince,
  soresStartedSince,
  strongestPattern,
  treatmentDays,
  triggerBaseRate,
  triggersBeforeSores,
  worstPainSince
} from './insights';

const sore = (overrides: Partial<Sore>): Sore => ({
  id: Math.random().toString(36).slice(2),
  user_id: 'u',
  view: 'front',
  x: 50,
  y: 50,
  zone: 'Tongue',
  created_at: '2026-09-01T12:00:00.000Z',
  healed_at: null,
  readings: [],
  ...overrides
});

const log = (
  day: string,
  triggers: string[] = [],
  treatments: string[] = []
): DayLog => ({
  ...emptyDayLog(day),
  triggers,
  treatments
});

describe('medianDaysToHeal', () => {
  it('uses healed sores only and takes the median', () => {
    const sores = [
      sore({
        created_at: '2026-09-01T12:00:00Z',
        healed_at: '2026-09-05T12:00:00Z'
      }), // 5
      sore({
        created_at: '2026-09-01T12:00:00Z',
        healed_at: '2026-09-11T12:00:00Z'
      }), // 11
      sore({
        created_at: '2026-09-01T12:00:00Z',
        healed_at: '2026-09-07T12:00:00Z'
      }), // 7
      sore({ created_at: '2026-09-01T12:00:00Z' })
    ];
    expect(medianDaysToHeal(sores)).toBe(7);
    expect(medianDaysToHeal([sore({})])).toBeNull();
  });
});

describe('worstPainSince', () => {
  it('ignores readings before the cutoff', () => {
    const s = sore({
      readings: [
        {
          id: '1',
          recorded_at: '2026-08-01T00:00:00Z',
          size: 3,
          pain: 9,
          note: null
        },
        {
          id: '2',
          recorded_at: '2026-09-02T00:00:00Z',
          size: 3,
          pain: 5,
          note: null
        }
      ]
    });
    expect(worstPainSince([s], new Date('2026-09-01T00:00:00Z'))).toBe(5);
    expect(worstPainSince([s], new Date('2026-10-01T00:00:00Z'))).toBeNull();
  });
});

describe('mostCommonZone', () => {
  it('counts sores per zone', () => {
    const sores = [
      sore({ zone: 'Tongue' }),
      sore({ zone: 'Left cheek' }),
      sore({ zone: 'Left cheek' })
    ];
    expect(mostCommonZone(sores)).toEqual({ zone: 'Left cheek', count: 2 });
    expect(mostCommonZone([])).toBeNull();
  });
});

describe('isLongRunning', () => {
  it('flags open sores past two weeks and never healed ones', () => {
    const now = new Date('2026-09-20T12:00:00Z');
    expect(
      isLongRunning(sore({ created_at: '2026-09-01T12:00:00Z' }), now)
    ).toBe(true);
    expect(
      isLongRunning(sore({ created_at: '2026-09-10T12:00:00Z' }), now)
    ).toBe(false);
    expect(
      isLongRunning(
        sore({
          created_at: '2026-08-01T12:00:00Z',
          healed_at: '2026-09-01T00:00:00Z'
        }),
        now
      )
    ).toBe(false);
  });
});

describe('triggersBeforeSores', () => {
  it('counts one start date, excluding the same day and day minus four', () => {
    const starts = ['01', '23'].map((h) =>
      sore({ created_at: `2026-09-10T${h}:00:00` })
    );
    const today = log('2026-09-10', ['Coffee']);
    expect(triggersBeforeSores(starts, [today]).soresWithLogs).toBe(0);
    expect(
      triggersBeforeSores(starts, [
        today,
        log('2026-09-06', ['Coffee']),
        log('2026-09-07', ['Stress'])
      ])
    ).toMatchObject({
      soresWithLogs: 1,
      tally: [{ label: 'Stress', count: 1 }]
    });
  });

  it('counts each trigger once per sore across the run-up window', () => {
    const sores = [
      sore({ created_at: '2026-09-10T12:00:00' }),
      sore({ created_at: '2026-09-20T12:00:00' }),
      sore({ created_at: '2026-09-25T12:00:00' })
    ];
    const logs = [
      log('2026-09-09', ['Stress', 'Coffee']),
      log('2026-09-10', ['Stress']),
      log('2026-09-18', ['Stress']),
      log('2026-09-30', ['Nuts'])
    ];
    const answered = logs.map((l) => ({
      ...l,
      food_answered: true,
      health_answered: true
    }));
    const { tally, soresWithLogs } = triggersBeforeSores(sores, answered, 3);
    expect(soresWithLogs).toBe(2);
    expect(tally).toEqual([
      { label: 'Stress', count: 2 },
      { label: 'Coffee', count: 1 }
    ]);
  });
});

describe('triggersBeforeSores (partial rows)', () => {
  it('counts a sore as logged only when its window has an answered row', () => {
    const sores = [
      sore({ created_at: '2026-09-10T12:00:00' }),
      sore({ created_at: '2026-09-20T12:00:00' }),
      sore({ created_at: '2026-09-25T12:00:00' })
    ];
    const logs = [
      // Sleep or treatments only: one question, or neither, answered.
      { ...log('2026-09-10'), sleep_hours: 7 },
      { ...log('2026-09-19'), food_answered: true },
      { ...log('2026-09-24'), food_answered: true, health_answered: true }
    ];
    expect(triggersBeforeSores(sores, logs, 3).soresWithLogs).toBe(1);
  });
});

describe('triggersBeforeSores (derived)', () => {
  it('tallies a derived Stress from a stress of 5', () => {
    const sores = [sore({ created_at: '2026-09-10T12:00:00' })];
    const logs = [{ ...log('2026-09-09'), stress: 5 }];
    expect(triggersBeforeSores(sores, logs, 3).tally).toEqual([
      { label: 'Stress', count: 1 }
    ]);
  });
});

describe('treatmentDays', () => {
  it('counts days per treatment, most used first', () => {
    const logs = [
      log('2026-09-01', [], ['Salt-water rinse']),
      log('2026-09-02', [], ['Salt-water rinse', 'Numbing gel'])
    ];
    expect(treatmentDays(logs)).toEqual([
      { label: 'Salt-water rinse', count: 2 },
      { label: 'Numbing gel', count: 1 }
    ]);
  });
});

describe('strongestPattern', () => {
  // Sores first marked at local noon on the given days.
  const at = (day: string) =>
    sore({ created_at: new Date(`${day}T12:00:00`).toISOString() });

  const starts = [4, 8, 12, 16, 20].map((n) =>
    at('2026-09-' + String(n).padStart(2, '0'))
  );
  const history = Array.from({ length: 40 }, (_, i) => {
    const day = new Date(2026, 8, i + 1, 12);
    return {
      ...log(dayKey(day), i < 16 ? ['Coffee'] : []),
      food_answered: true,
      health_answered: true
    };
  });

  it('compares full disjoint windows, with stable results for unordered history', () => {
    expect(strongestPattern(starts, [...history].reverse())).toEqual({
      kind: 'pattern',
      trigger: 'Coffee',
      count: 4,
      of: 5,
      comparison: { count: 0, of: 6 }
    });
  });
  it('uses a stable label to break equal gaps', () => {
    const tied = history.map((l) => ({
      ...l,
      triggers: l.triggers.length ? ['Coffee', 'Citrus'] : []
    }));
    expect(strongestPattern(starts, tied)).toMatchObject({
      kind: 'pattern',
      trigger: 'Citrus'
    });
  });
  it('requires coverage in both groups and does not count a repeated date twice', () => {
    for (const n of [1, 2, 4]) {
      expect(
        strongestPattern([...starts.slice(0, n), starts[0]], history).kind
      ).toBe('none');
    }
    expect(strongestPattern(starts, history.slice(1)).kind).toBe('none');
    expect(strongestPattern(starts, history.slice(0, 25)).kind).toBe('none');
    expect(strongestPattern(starts, [])).toEqual({
      kind: 'none',
      reason: 'no-logs'
    });
    expect(strongestPattern(starts, history, new Date(2026, 8, 2)).kind).toBe(
      'none'
    );
  });
  it('never promotes an everyday exposure or partial answers', () => {
    expect(
      strongestPattern(
        starts,
        history.map((l) => ({ ...l, triggers: ['Coffee'] }))
      ).kind
    ).toBe('none');
    expect(
      strongestPattern(
        starts,
        history.map((l) => ({ ...l, food_answered: false }))
      ).kind
    ).toBe('none');
  });
});

describe('soreDays', () => {
  it('keeps the largest sore and the worst pain per day, from the cutoff on', () => {
    const r = (id: string, day: string, size: number, pain: number) => ({
      id,
      recorded_at: new Date(`${day}T10:00:00`).toISOString(),
      size,
      pain,
      note: null
    });
    const a = sore({
      id: 'a',
      zone: 'Tongue',
      readings: [r('1', '2026-09-01', 2, 3), r('2', '2026-09-02', 3, 2)]
    });
    const b = sore({
      id: 'b',
      zone: 'Lip',
      readings: [r('3', '2026-09-02', 1, 7)]
    });
    const days = soreDays([a, b], null);
    expect(days.map((d) => [d.day, d.size, d.pain])).toEqual([
      ['2026-09-01', 2, 3],
      ['2026-09-02', 3, 7]
    ]);
    expect(days[1].sores.map((s) => s.id)).toEqual(['a', 'b']);
    expect(
      soreDays([a, b], new Date('2026-09-02T00:00:00')).map((d) => d.day)
    ).toEqual(['2026-09-02']);
  });
});

describe('triggerBaseRate', () => {
  const answered = (day: string, triggers: string[] = []): DayLog => ({
    ...log(day, triggers),
    food_answered: true,
    health_answered: true
  });

  it('counts logged days with the trigger over all logged days', () => {
    const logs = [
      answered('2026-09-01', ['Coffee']),
      answered('2026-09-02'),
      answered('2026-09-03', ['Coffee', 'Stress']),
      answered('2026-09-04')
    ];
    expect(triggerBaseRate('Coffee', logs, null)).toEqual({ count: 2, of: 4 });
  });

  it('skips unanswered days with no trigger, and days before the range', () => {
    const logs = [
      answered('2026-08-20', ['Coffee']),
      log('2026-09-02', [], ['Numbing gel']),
      log('2026-09-03', ['Coffee']),
      answered('2026-09-04')
    ];
    expect(triggerBaseRate('Coffee', logs, new Date(2026, 8, 1))).toEqual({
      count: 1,
      of: 2
    });
  });
});

describe('logsSince', () => {
  it('keeps logs on or after the day, all of them without one', () => {
    const logs = [log('2026-08-31'), log('2026-09-01'), log('2026-09-02')];
    expect(logsSince(logs, new Date(2026, 8, 1)).map((l) => l.day)).toEqual([
      '2026-09-01',
      '2026-09-02'
    ]);
    expect(logsSince(logs, null)).toHaveLength(3);
  });
});

describe('Insights calendar range', () => {
  it('includes all of the first date and excludes previously closed records', () => {
    const now = new Date(2026, 10, 12, 19);
    const cutoff = addDays(now, -29);
    expect(dayKey(cutoff)).toBe('2026-10-14');
    expect(cutoff.getHours()).toBe(0);
    const records = [
      sore({ id: 'old', healed_at: '2026-10-13T23:59:59' }),
      sore({ id: 'still open' }),
      sore({ id: 'healed today', healed_at: '2026-10-14T00:00:00' }),
      sore({ id: 'morning', created_at: '2026-10-14T01:00:00' }),
      sore({ id: 'evening', created_at: '2026-10-14T22:00:00' })
    ];
    expect(soresActiveSince(records, cutoff).map((s) => s.id)).toEqual([
      'still open',
      'healed today',
      'morning',
      'evening'
    ]);
    expect(soresStartedSince(records, cutoff)).toBe(2);
  });
});

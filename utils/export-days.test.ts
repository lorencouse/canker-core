import { expect, it } from 'vitest';
import { dailyCsv } from './export-days';
import { emptyDayLog } from './day-log';

it('exports days without sores, including skips, missing vs zero, sources and private notes', () => {
  const day = '2026-01-02';
  const file = dailyCsv(
    [
      {
        ...emptyDayLog(day),
        sleep_hours: 0,
        sleep_source: 'apple_health',
        note: '=你好,"ok"',
        food_answered: true,
        triggers: ['Coffee'],
        treatments: ['Salt-water rinse'],
        stress: 2
      }
    ],
    [
      { day, status: 'done' },
      { day: '2026-01-01', status: 'skipped' }
    ]
  );
  expect(file.split('\r\n')).toHaveLength(4);
  expect(file).toContain(
    '2026-01-01,skipped,,,,,,,,,\r\n2026-01-02,done,true,false,'
  );
  expect(file).toContain('Coffee');
  expect(file).toContain('Salt-water rinse');
  expect(file).toContain(`"'=你好,""ok""",0,,apple_health,2`);
  expect(dailyCsv([], []).trim().split('\n')).toHaveLength(1);
});

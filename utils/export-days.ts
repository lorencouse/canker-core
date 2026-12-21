import type { CheckIn, DayLog } from '@/types';
import { csvCell } from './csv';

/** Keep a skipped check-in even if the person answered no questions. */
export function dailyCsv(logs: DayLog[], checkIns: CheckIn[]) {
  const entries = new Map(logs.map((log) => [log.day, log]));
  const statuses = new Map(checkIns.map((check) => [check.day, check.status]));
  const days = new Set([...entries.keys(), ...statuses.keys()]);
  const rows = [
    [
      'day',
      'check_in',
      'food_answered',
      'health_answered',
      'triggers',
      'treatments',
      'note',
      'sleep_hours',
      'sleep_quality',
      'sleep_source',
      'stress'
    ],
    ...[...days].sort().map((day) => {
      const log = entries.get(day);
      return [
        day,
        statuses.get(day),
        log?.food_answered,
        log?.health_answered,
        log && JSON.stringify(log.triggers),
        log && JSON.stringify(log.treatments),
        log?.note,
        log?.sleep_hours,
        log?.sleep_quality,
        log?.sleep_source,
        log?.stress
      ];
    })
  ];
  return (
    rows
      .map((row) => row.map((v) => csvCell(String(v ?? ''))).join(','))
      .join('\r\n') + '\r\n'
  );
}

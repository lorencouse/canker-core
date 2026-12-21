import type { DayLog, Sore } from '@/types';
import { effectiveTriggers } from '@/utils/day-log';
import { isAnswered } from '@/utils/momentum';
import { dayNumberOf } from '@/utils/readings';
import { comparePeriods, MIN_SORES, WINDOW_DAYS } from './trigger-rule';
import { addDays, dayKey, shiftDay } from '@/utils/days';

/**
 * Summary arithmetic for the History screen.
 *
 * Everything here is descriptive — counts and medians over what was logged.
 * None of it is a diagnosis, and the copy that presents it says so. The
 * trigger tally in particular is a correlation over a handful of days and is
 * framed as "worth noticing", never "the cause".
 */

/** Sores that have lasted this long deserve a professional look. */
export const LONG_SORE_DAYS = 14;

export const isLongRunning = (sore: Sore, now: Date = new Date()) =>
  !sore.healed_at && dayNumberOf(sore, now) > LONG_SORE_DAYS;

const median = (values: number[]): number | null => {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
};

/** Median days from first mark to healed, over healed sores. */
export const medianDaysToHeal = (sores: Sore[]): number | null =>
  median(sores.filter((s) => s.healed_at).map((s) => dayNumberOf(s)));

/** Highest pain reading recorded on or after `since`. */
export function worstPainSince(sores: Sore[], since: Date): number | null {
  let worst: number | null = null;
  for (const s of sores)
    for (const r of s.readings)
      if (
        new Date(r.recorded_at) >= since &&
        (worst === null || r.pain > worst)
      )
        worst = r.pain;
  return worst;
}

/** The zone that has had the most sores, with its count. */
export function mostCommonZone(
  sores: Sore[]
): { zone: string; count: number } | null {
  const counts = new Map<string, number>();
  for (const s of sores) counts.set(s.zone, (counts.get(s.zone) ?? 0) + 1);
  let best: { zone: string; count: number } | null = null;
  counts.forEach((count, zone) => {
    if (!best || count > best.count) best = { zone, count };
  });
  return best;
}

/** Sores first marked on or after `since`. */
export const soresStartedSince = (sores: Sore[], since: Date) =>
  sores.filter((s) => new Date(s.created_at) >= since).length;

export type Tally = { label: string; count: number };

/**
 * Within-day ordering is unknown. Count each local start date once,
 * using only completed calendar days before it.
 */
export function triggersBeforeSores(
  sores: Sore[],
  logs: DayLog[],
  window = WINDOW_DAYS
): { tally: Tally[]; soresWithLogs: number } {
  const byDay = new Map(logs.map((l) => [l.day, l]));
  const counts = new Map<string, number>();
  let soresWithLogs = 0;

  const starts = new Set<string>();
  for (const s of sores) {
    const start = new Date(s.created_at);
    if (starts.has(dayKey(start))) continue;
    starts.add(dayKey(start));
    const seen = new Set<string>();
    let any = false;
    for (let i = 1; i <= window; i++) {
      const log = byDay.get(dayKey(addDays(start, -i)));
      if (!log) continue;
      const triggers = effectiveTriggers(log);
      // A row with only treatments says nothing about triggers, but one that
      // carries a trigger (a stressed check-in, a short night from Health)
      // does, or a trigger could be counted for more sores than the total.
      if (isAnswered(log) || triggers.length > 0) any = true;
      for (const t of triggers) seen.add(t);
    }
    if (any) soresWithLogs++;
    seen.forEach((t) => counts.set(t, (counts.get(t) ?? 0) + 1));
  }

  return { tally: sortTally(counts), soresWithLogs };
}

/** Days each treatment was logged, over all logs. */
export const treatmentDays = (logs: DayLog[]): Tally[] => {
  const counts = new Map<string, number>();
  for (const l of logs)
    for (const t of l.treatments) counts.set(t, (counts.get(t) ?? 0) + 1);
  return sortTally(counts);
};

const sortTally = (counts: Map<string, number>): Tally[] =>
  Array.from(counts, ([label, count]) => ({ label, count })).sort(
    (a, b) => b.count - a.count || a.label.localeCompare(b.label)
  );

export type Finding =
  | {
      kind: 'pattern';
      trigger: string;
      count: number;
      of: number;
      comparison: { count: number; of: number };
    }
  | { kind: 'none'; reason: 'no-logs' | 'too-few' | 'no-repeat' };

/** Compare like periods. No day can supply evidence for both groups or twice
 * within a group. Partial logs still appear in the descriptive tally. */
export function strongestPattern(
  sores: Sore[],
  logs: DayLog[],
  since: Date | null = null
): Finding {
  const from = since && dayKey(since);
  const days = new Map(
    logs
      .filter((l) => isAnswered(l) && (!from || l.day >= from))
      .map((l) => [l.day, effectiveTriggers(l)])
  );
  const starts = [
    ...new Set(sores.map((s) => dayKey(new Date(s.created_at))))
  ].sort();
  const excluded = new Set(starts);
  const used = new Set<string>();
  const before: Set<string>[] = [];
  const other: Set<string>[] = [];
  const period = (end: string) =>
    Array.from({ length: WINDOW_DAYS }, (_, i) => shiftDay(end, -i));
  const collect = (dates: string[], target: Set<string>[]) => {
    if (dates.some((d) => !days.has(d) || used.has(d))) return;
    dates.forEach((d) => used.add(d));
    target.push(new Set(dates.flatMap((d) => days.get(d)!)));
  };
  for (const start of starts) {
    const dates = period(shiftDay(start, -1));
    dates.forEach((d) => excluded.add(d));
    collect(dates, before);
  }
  if (!triggersBeforeSores(sores, logs).soresWithLogs)
    return { kind: 'none', reason: 'no-logs' };
  for (const end of [...days.keys()].sort()) {
    const dates = period(end);
    if (!dates.some((d) => excluded.has(d))) collect(dates, other);
  }
  if (before.length < MIN_SORES || other.length < MIN_SORES)
    return { kind: 'none', reason: 'too-few' };

  const hits = (sets: Set<string>[], trigger: string) =>
    sets.filter((s) => s.has(trigger)).length;
  let best: Finding = { kind: 'none', reason: 'no-repeat' };
  let gap = 0;
  for (const trigger of [...new Set(before.flatMap((s) => [...s]))].sort()) {
    const count = hits(before, trigger);
    const comparison = { count: hits(other, trigger), of: other.length };
    const { observed, expected, verdict } = comparePeriods(
      before.length,
      count,
      comparison.count / comparison.of
    );
    if (verdict === 'above' && observed - expected > gap) {
      gap = observed - expected;
      best = { kind: 'pattern', trigger, count, of: before.length, comparison };
    }
  }
  return best;
}

/**
 * The finding's base rate: on how many logged days `trigger` was logged at
 * all, on or after `since` (everything when null). "Coffee came before 2 of
 * 3 sores" means little if coffee is every day, and a lot if it is 4 days in
 * 28. A logged day is one that answers the trigger questions, or carries a
 * trigger anyway (a stressed check-in, a short night from Health).
 */
export function triggerBaseRate(
  trigger: string,
  logs: DayLog[],
  since: Date | null
): { count: number; of: number } {
  const from = since ? dayKey(since) : null;
  let count = 0;
  let of = 0;
  for (const l of logs) {
    if (from && l.day < from) continue;
    const triggers = effectiveTriggers(l);
    if (!isAnswered(l) && triggers.length === 0) continue;
    of++;
    if (triggers.includes(trigger)) count++;
  }
  return { count, of };
}

/** Logs on or after `since`; all of them when null. */
export const logsSince = (logs: DayLog[], since: Date | null): DayLog[] => {
  if (!since) return logs;
  const from = dayKey(since);
  return logs.filter((l) => l.day >= from);
};

/** Sores that were open at any point on or after `since`. */
export const soresActiveSince = (sores: Sore[], since: Date) =>
  sores.filter((s) => !s.healed_at || new Date(s.healed_at) >= since);

/** Median days to heal over sores that healed on or after `since`. */
export const medianDaysToHealSince = (sores: Sore[], since: Date) =>
  medianDaysToHeal(
    sores.filter((s) => s.healed_at && new Date(s.healed_at) >= since)
  );

export type SoreDay = {
  /** Local YYYY-MM-DD. */
  day: string;
  /** The largest sore measured that day, in mm. */
  size: number;
  /** The worst pain recorded that day. */
  pain: number;
  /** Every sore measured that day, largest first. */
  sores: { id: string; zone: string; size: number; pain: number }[];
};

/**
 * One entry per local day with a reading on or after `since`, oldest
 * first. A day's bar is its largest sore, coloured by its worst pain, and
 * the entry keeps every sore so the readout can name them all.
 */
export function soreDays(sores: Sore[], since: Date | null): SoreDay[] {
  const byDay = new Map<string, SoreDay>();
  const from = since ? dayKey(since) : null;
  for (const s of sores)
    for (const r of s.readings) {
      const day = dayKey(new Date(r.recorded_at));
      if (from && day < from) continue;
      const entry = byDay.get(day) ?? { day, size: 0, pain: 0, sores: [] };
      entry.sores.push({ id: s.id, zone: s.zone, size: r.size, pain: r.pain });
      entry.size = Math.max(entry.size, r.size);
      entry.pain = Math.max(entry.pain, r.pain);
      byDay.set(day, entry);
    }
  return Array.from(byDay.values())
    .map((d) => ({ ...d, sores: d.sores.sort((a, b) => b.size - a.size) }))
    .sort((a, b) => a.day.localeCompare(b.day));
}

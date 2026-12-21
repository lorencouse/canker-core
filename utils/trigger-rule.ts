/** Editorial thresholds shared by the public estimator and personal history. */
export const WINDOW_DAYS = 3;
export const MIN_SORES = 5;

export function comparePeriods(starts: number, hits: number, expected: number) {
  const observed = starts > 0 ? Math.min(hits, starts) / starts : 0;
  const verdict =
    starts < MIN_SORES
      ? 'too-few'
      : expected > 0.95
        ? 'saturated'
        : hits >= 2 && observed > expected + 0.15
          ? 'above'
          : 'at-or-below';
  return { observed, expected, verdict } as const;
}

'use client';

import { ChevronRight } from 'lucide-react';
import { triggerMeta } from './triggers';
import Kanko from '@/components/kanko/Kanko';
import InfoButton from '@/components/ui/info-button';
import type { Finding } from '@/utils/insights';
import type { DayLog, Sore } from '@/types';
import { dayKey } from '@/utils/days';

export default function FindingCard({
  finding,
  started,
  logs,
  recent
}: {
  finding: Finding;
  started: Sore[];
  logs: DayLog[];
  recent: boolean;
}) {
  const dates = new Set(started.map((s) => dayKey(new Date(s.created_at))));
  const sameDay = dates.size === 1 && started.length > 1;
  const trigger =
    dates.size === 1 && logs.find((l) => dates.has(l.day))?.triggers[0];
  const headline =
    finding.kind === 'pattern'
      ? triggerMeta(finding.trigger).phrase + ' showed up more often'
      : sameDay
        ? (started.length === 2 ? 'Two' : started.length) + ' sores, one day'
        : !started.length
          ? 'No new sores'
          : finding.reason === 'no-repeat'
            ? 'No clear pattern yet'
            : 'Looking for patterns';
  return (
    <>
      <section
        aria-labelledby="finding"
        className="relative isolate overflow-hidden rounded-worksheet bg-accent p-5"
      >
        <div
          aria-hidden
          className="absolute inset-0 -z-10 bg-[url('/images/meadow.webp')] bg-[length:100%_100%] dark:opacity-15"
        />
        <Kanko
          mood="magnify"
          size={176}
          priority
          transparent
          className="absolute bottom-4 right-2 -z-10 w-[42%] max-w-44"
        />
        <div className="min-h-48 w-3/5 max-w-md">
          <h2
            id="finding"
            className="font-display text-2xl font-extrabold leading-tight"
          >
            {headline}
          </h2>
          <p className="mt-2 text-sm font-semibold">
            {finding.kind === 'pattern'
              ? 'This doesn’t tell us what caused your sores.'
              : !started.length
                ? 'Your earlier entries are in All time.'
                : finding.reason === 'no-repeat'
                  ? 'No trigger stands out compared with other days.'
                  : finding.reason === 'no-logs'
                    ? (trigger
                        ? 'You logged ' +
                          triggerMeta(trigger).phrase.toLowerCase() +
                          ' that day. '
                        : '') + 'We need earlier entries to compare.'
                    : recent
                      ? 'Try All time to compare more days.'
                      : 'Keep logging food and health, even on days without a sore.'}
          </p>
          <InfoButton
            title="How we count"
            label="How we count"
            trigger={
              <>
                How we count <ChevronRight aria-hidden size={16} />
              </>
            }
            className="inline-flex h-11 w-auto text-sm font-extrabold text-foreground"
          >
            <p>
              We count sores that start on the same date together. We look at
              the three days before that date, leaving out the start day itself.
            </p>
            <p>
              The tally includes partial logs. For a comparison we need five
              complete three-day periods before sores and five other periods.
              Each day needs food and health answers and can only count once.
            </p>
            <p>
              We show a trigger if it appears before at least two starts and
              more than 15 percentage points more often than in the other
              periods. We show the largest gap first, breaking ties
              alphabetically. Comparisons need more than 30 days of history.
              Choose All time to see them.
            </p>
          </InfoButton>
        </div>
      </section>
      {finding.kind === 'pattern' && (
        <div className="grid grid-cols-2 gap-4 rounded-worksheet bg-card p-4 text-sm">
          {[finding, finding.comparison].map(({ count, of }, i) => (
            <div key={i}>
              {i ? 'Other periods' : 'Before sores'}
              <strong className="tabular block text-subhead">
                {count} of {of}
              </strong>
              <div className="mt-2 h-2 rounded-full bg-secondary">
                <div
                  className="h-full rounded-full bg-primary"
                  style={{ width: (count / of) * 100 + '%' }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

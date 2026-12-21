import React from 'react';
import Link from 'next/link';

import SourceCitation from '@/components/health/SourceCitation';
import InsightsBody from '@/components/insights/InsightsBody';
import Kanko from '@/components/kanko/Kanko';
import LargeTitle from '@/components/shell/LargeTitle';
import { Button } from '@/components/ui/button';
import type { CheckIn, DayLog, Sore } from '@/types';

/**
 * Insights: the finding first, then the figures, the chart, the triggers
 * and every sore (InsightsBody, which owns the range switch and so lays
 * out the title row).
 */
const InsightsLayout = ({
  sores,
  dayLogs,
  checks
}: {
  sores: Sore[];
  dayLogs: DayLog[];
  checks: CheckIn[];
}) => {
  return (
    <div className="fold-shell mx-auto max-w-6xl px-4 py-4 lg:px-6 lg:py-8">
      {sores.length === 0 ? (
        <>
          <LargeTitle className="mb-4 lg:mb-6">Insights</LargeTitle>
          <div className="surface-worksheet flex flex-col items-center px-4 py-8 text-center">
            <Kanko mood="curious" size={120} transparent />
            <h2 className="mt-2 text-balance text-subhead">
              Your patterns show up here
            </h2>
            <p className="prose-measure mt-1 max-w-sm text-pretty text-muted-foreground">
              Log how your sores change and what happened before they started.
            </p>
            {/* What a finding looks like, so the promise is concrete. */}
            <div
              aria-hidden="true"
              className="mt-5 w-full max-w-sm rounded-worksheet border-2 border-dashed border-border px-4 py-3.5 text-left"
            >
              <span className="rounded-full bg-accent px-2 py-0.5 text-xs font-extrabold text-accent-foreground">
                Example
              </span>
              <p className="mt-2 font-bold">Coffee showed up more often</p>
              <p className="text-sm text-muted-foreground">
                Before 4 of 5 starts, compared with 2 of 10 other periods. This
                doesn’t show cause.
              </p>
            </div>
            <div className="mt-6 grid w-full gap-3 sm:flex sm:w-auto sm:justify-center">
              <Button asChild size="touch">
                <Link href="/today?checkin=1">Check in today</Link>
              </Button>
              <Button asChild size="touch" variant="outline">
                <Link href="/my-sores?add">Mark a sore</Link>
              </Button>
            </div>
          </div>
        </>
      ) : (
        <InsightsBody sores={sores} dayLogs={dayLogs} checks={checks} />
      )}

      <p className="mt-6 text-center text-xs text-muted-foreground">
        A log, not medical advice. A sore that is not shrinking after two weeks
        is worth showing a doctor or dentist.{' '}
        <SourceCitation ids={['medlineplus', 'nhs']} />
      </p>
    </div>
  );
};

export default InsightsLayout;

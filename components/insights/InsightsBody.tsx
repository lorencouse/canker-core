'use client';

import { useEffect, useMemo, useState } from 'react';

import SoresTable from '@/components/charts/SoresTable';
import FindingCard from '@/components/insights/FindingCard';
import RecentWeek from './RecentWeek';
import LargeTitle from '@/components/shell/LargeTitle';
import InfoButton from '@/components/ui/info-button';
import SizeChart from '@/components/insights/SizeChart';
import StatTiles from '@/components/insights/StatTiles';
import TriggerTally from '@/components/insights/TriggerTally';
import { Button } from '@/components/ui/button';
import type { CheckIn, DayLog, Sore } from '@/types';
import { cn } from '@/utils/cn';
import { addDays } from '@/utils/days';
import {
  soreDays,
  soresActiveSince,
  strongestPattern,
  logsSince
} from '@/utils/insights';

type Range = '30d' | 'all';

/** Rows of "Every sore" shown before "Show all". */
const LIST_PREVIEW = 5;

export default function InsightsBody({
  sores,
  dayLogs,
  checks
}: {
  sores: Sore[];
  dayLogs: DayLog[];
  checks: CheckIn[];
}) {
  const [range, setRange] = useState<Range>('30d');
  const [showAll, setShowAll] = useState(false);
  const [today, setToday] = useState<Date | null>(null);
  useEffect(() => {
    const refresh = () => setToday(new Date());
    refresh();
    window.addEventListener('focus', refresh);
    return () => window.removeEventListener('focus', refresh);
  }, []);
  const since = useMemo(
    () => (today && range === '30d' ? addDays(today, -29) : null),
    [today, range]
  );
  const active = since ? soresActiveSince(sores, since) : sores;
  const started = since
    ? sores.filter((s) => new Date(s.created_at) >= since)
    : sores;
  const logs = logsSince(dayLogs, since);
  const finding = strongestPattern(started, logs, since);
  const days = useMemo(() => soreDays(sores, since), [sores, since]);

  const listed = showAll ? active : active.slice(0, LIST_PREVIEW);
  if (!today) return <LargeTitle>Insights</LargeTitle>;
  return (
    <div className="space-y-4">
      <LargeTitle
        accessory={
          <InfoButton title="Insights" className="size-11 bg-card text-primary">
            <p>
              The list includes every sore open during the selected dates.
              Before a sore counts only new starts. Tap a sore to view its full
              history.
            </p>
          </InfoButton>
        }
      >
        Insights
      </LargeTitle>
      <RangeSwitch
        value={range}
        onChange={(r) => {
          setRange(r);
          setShowAll(false);
        }}
      />
      <div className="fold-split space-y-4 fold:items-start fold:space-y-0 fold:gap-y-4 xl:space-y-6">
        <div className="grid min-w-0 gap-4 lg:grid-cols-2 fold:grid-cols-1">
          <div className="space-y-4">
            <FindingCard
              finding={finding}
              started={started}
              logs={logs}
              recent={!!since}
            />
          </div>
          <RecentWeek checks={checks} today={today} />
        </div>
        <section>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-subhead">Your sores</h2>
            <span className="tabular text-sm font-bold text-muted-foreground">
              {active.length} {since ? 'in 30 days' : 'all time'}
            </span>
          </div>
          {!!listed.length && (
            <div className="rounded-worksheet bg-card p-4">
              <SoresTable sores={listed} />
              {active.length > LIST_PREVIEW && (
                <Button
                  size="touch"
                  variant="ghost"
                  className="mt-2 w-full"
                  aria-expanded={showAll}
                  onClick={() => setShowAll((v) => !v)}
                >
                  {showAll ? 'Show fewer' : 'Show all ' + active.length}
                </Button>
              )}
            </div>
          )}
        </section>
        <StatTiles sores={sores} since={since} />
        <div className="fold-end grid grid-cols-1 gap-4 fold:row-span-3 fold:row-start-1 xl:grid-cols-2 xl:gap-6">
          <SizeChart sores={sores} days={days} />
          <TriggerTally sores={started} logs={logs} since={since} />
        </div>
      </div>
    </div>
  );
}

/** A compact two-way switch, iOS style: the chosen side is a raised thumb. */
function RangeSwitch({
  value,
  onChange
}: {
  value: Range;
  onChange: (r: Range) => void;
}) {
  // Spoken names start with the visible label, so "30 days" or "All" said
  // aloud finds the button (label in name).
  const options: { id: Range; label: string; name: string }[] = [
    { id: '30d', label: '30 days', name: '30 days' },
    { id: 'all', label: 'All time', name: 'All time' }
  ];
  return (
    <div
      role="group"
      aria-label="Range"
      className="flex max-w-lg rounded-full bg-secondary p-1"
    >
      {options.map((o) => (
        <button
          key={o.id}
          type="button"
          aria-pressed={value === o.id}
          aria-label={o.name}
          onClick={() => onChange(o.id)}
          className={cn(
            'focus-ring tap-target h-11 flex-1 min-w-16 whitespace-nowrap rounded-full px-4 text-sm font-extrabold press',
            value === o.id
              ? 'bg-card text-foreground shadow-sm'
              : 'text-muted-foreground hover:text-foreground'
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

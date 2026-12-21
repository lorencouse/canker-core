import { Check } from 'lucide-react';
import { addDays, dayKey } from '@/utils/days';
import type { CheckIn } from '@/types';
import { cn } from '@/utils/cn';

export default function RecentWeek({
  today,
  checks
}: {
  today: Date;
  checks: CheckIn[];
}) {
  const done = new Set(
    checks.filter((c) => c.status === 'done').map((c) => c.day)
  );
  const days = Array.from({ length: 7 }, (_, i) => addDays(today, i - 6));
  const count = days.filter((d) => done.has(dayKey(d))).length;
  return (
    <section className="rounded-worksheet bg-card p-4">
      <div className="flex items-center justify-between">
        <h2 className="text-subhead">This week</h2>
        <span className="tabular text-sm text-muted-foreground">
          {count} check-in{count === 1 ? '' : 's'}
        </span>
      </div>
      <ol className="mt-4 flex justify-between text-sm font-bold">
        {days.map((d, i) => {
          const checked = done.has(dayKey(d));
          return (
            <li key={i} className="grid justify-items-center gap-2">
              <span className="sr-only">
                {d.toDateString()},{' '}
                {checked ? 'checked in' : 'no completed check-in'}
              </span>
              <span
                aria-hidden
                className={cn(
                  'grid size-8 place-items-center rounded-full',
                  checked
                    ? 'bg-primary text-primary-foreground'
                    : 'bg-secondary',
                  i === 6 &&
                    'ring-2 ring-primary ring-offset-2 ring-offset-card'
                )}
              >
                {checked ? <Check size={18} /> : d.getDate()}
              </span>
              <span aria-hidden>{'SMTWTFS'[d.getDay()]}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

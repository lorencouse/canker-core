'use client';

import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import ExternalLink from '@/components/ui/Footer/ExternalLink';
import { HEALTH_SOURCES } from '@/utils/health-sources';
import Kanko from '@/components/kanko/Kanko';
import { Slider } from '@/components/ui/slider';
import { measurementChange } from './measurement-change';

export default function HealingCheck() {
  const [before, setBefore] = useState(6);
  const [after, setAfter] = useState(5);
  const change = measurementChange(before, after);
  const measurements = [
    { label: 'Two days ago', value: before, set: setBefore },
    { label: 'Today', value: after, set: setAfter }
  ];
  return (
    <figure className="not-prose my-10 scroll-mt-16 rounded-worksheet bg-background py-5 text-base text-foreground sm:px-6">
      <figcaption className="text-title">Compare sizes</figcaption>
      <p className="mt-2 text-muted-foreground">
        Estimate the widest part each time.
      </p>
      <div aria-hidden className="my-6 flex items-center justify-around">
        {measurements.map(({ value, label }, i) => (
          <div
            key={label}
            className="relative grid w-1/2 justify-items-center gap-1 font-extrabold"
          >
            {i === 1 && (
              <ArrowRight
                size={20}
                className="absolute left-0 top-1/2 -translate-x-1/2 text-muted-foreground"
              />
            )}
            <div className="grid min-h-16 place-items-center">
              <div
                className="rounded-full bg-primary/40"
                style={{ width: value * 5, height: value * 5 }}
              />
            </div>
            <span className="tabular">{value} mm</span>
          </div>
        ))}
      </div>
      <div className="space-y-4 rounded-worksheet bg-card p-4">
        {measurements.map(({ value, label, set }) => (
          <div key={label}>
            <div className="mb-2 flex justify-between font-semibold">
              {label}
              <strong className="tabular text-primary">{value} mm</strong>
            </div>
            <Slider
              value={[value]}
              min={1}
              max={20}
              step={1}
              aria-label={label + ', width in millimetres'}
              aria-valuetext={value + ' millimetres'}
              onValueChange={([v]) => set(v)}
            />
          </div>
        ))}
      </div>
      <div
        className="my-5 flex items-center gap-3"
        aria-live="polite"
        aria-atomic
      >
        <Kanko
          mood="reading"
          size={80}
          transparent
          className="w-1/4 max-w-20"
        />
        <div>
          <strong className="text-subhead">
            {change === 'similar'
              ? 'About the same'
              : Math.abs(after - before) + ' mm ' + change}
          </strong>
          <p className="mt-1 text-muted-foreground">
            {change === 'similar'
              ? 'This tool groups estimates within 1 mm of each other.'
              : 'Compare estimates taken at the same angle and in the same light.'}
          </p>
        </div>
      </div>
      <p className="text-muted-foreground">
        These are width estimates.{' '}
        <ExternalLink
          href={HEALTH_SOURCES.nhs.url}
          className="text-primary underline underline-offset-4"
        >
          When to get help (NHS)
        </ExternalLink>
      </p>
    </figure>
  );
}

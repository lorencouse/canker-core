'use client';

import Link from 'next/link';
import { useState } from 'react';

import {
  MIN_SORES,
  asPercent,
  triggerEvidence
} from '@/components/marketing/trigger-evidence';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';

/**
 * The counter-argument to your own tally, run on your own numbers.
 *
 * Everyone who has had a few ulcers already believes something about stress,
 * and the belief is built from exactly the evidence this widget takes in:
 * stress was around before most of them. The useful thing a page can do is
 * not to confirm or deny that, but to show what the same tally looks like
 * when stress had nothing to do with it — which for most people's lives is
 * very nearly the same tally.
 *
 * It deliberately defaults to the case that disappoints: four of five sores
 * preceded by stress, three stressful days a week, which is not evidence of
 * anything. Loading it with a flattering default would make the page an
 * agreement machine, and the article's whole claim is that agreeing with you
 * cheaply is what every other page on this subject already does.
 */
export default function TriggerEvidence() {
  const [sores, setSores] = useState(5);
  const [hits, setHits] = useState(4);
  const [triggerDaysPerWeek, setTriggerDaysPerWeek] = useState(3);

  const matched = Math.min(hits, sores);
  const { observed, expected, verdict } = triggerEvidence({
    sores,
    hits,
    triggerDaysPerWeek
  });

  const readout = {
    'too-few': {
      title: 'Too few starts to compare',
      body: `Use at least ${MIN_SORES} different start dates. Count sores that appeared on the same day together.`
    },
    saturated: {
      title: 'Stress is common in the estimate',
      body: `At ${triggerDaysPerWeek} stressful days a week, the estimate already covers ${asPercent(expected)} of three-day periods. That leaves little room for a difference.`
    },
    above: {
      title: 'Above the estimate',
      body: `You reported stress before ${asPercent(observed)} of starts, compared with an estimated ${asPercent(expected)} of three-day periods. This comparison cannot establish cause.`
    },
    'at-or-below': {
      title: 'No clear difference above the estimate',
      body: `You reported stress before ${asPercent(observed)} of starts. The estimate is ${asPercent(expected)}. We flag a difference only with at least two matches and a gap above 15 percentage points.`
    }
  }[verdict];

  return (
    <figure className="my-10 rounded-worksheet border border-border bg-card p-5 sm:p-6">
      <figcaption className="text-subhead">
        Test your own stress tally
      </figcaption>
      <p className="mt-1 text-sm text-muted-foreground">
        Count each start date once. This estimate uses your typical week.
        Insights uses your recorded three-day periods.
      </p>

      <div className="mt-6 space-y-6">
        <div>
          <div className="flex items-baseline justify-between">
            <Label htmlFor="ev-sores">Distinct sore start dates</Label>
            <span className="tabular text-sm font-semibold">{sores}</span>
          </div>
          <Slider
            id="ev-sores"
            className="mt-3"
            value={[sores]}
            onValueChange={([v]) => {
              setSores(v);
              if (hits > v) setHits(v);
            }}
            min={1}
            max={20}
            step={1}
            aria-label="Distinct sore start dates"
          />
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <Label htmlFor="ev-hits">
              With a stressful day in the three before
            </Label>
            <span className="tabular text-sm font-semibold">{matched}</span>
          </div>
          <Slider
            id="ev-hits"
            className="mt-3"
            value={[matched]}
            onValueChange={([v]) => setHits(v)}
            min={0}
            max={sores}
            step={1}
            aria-label="Starts with a stressful day in the three days before"
          />
        </div>

        <div>
          <div className="flex items-baseline justify-between">
            <Label htmlFor="ev-base">
              Stressful days in an ordinary week of yours
            </Label>
            <span className="tabular text-sm font-semibold">
              {triggerDaysPerWeek}
            </span>
          </div>
          <Slider
            id="ev-base"
            className="mt-3"
            value={[triggerDaysPerWeek]}
            onValueChange={([v]) => setTriggerDaysPerWeek(v)}
            min={0}
            max={7}
            step={1}
            aria-label="Stressful days in an ordinary week"
          />
        </div>
      </div>

      <div
        className="mt-6 border-t border-border pt-5"
        aria-live="polite"
        aria-atomic="true"
      >
        <p className="font-semibold text-foreground">{readout.title}</p>
        <p className="mt-1 text-muted-foreground">{readout.body}</p>
        <p className="mt-3 text-sm text-muted-foreground">
          The comparison assumes stressful days fall independently, which they
          do not — stress arrives in weeks. Clustering pushes the real baseline
          lower, so the figure above is the conservative one, and a tally that
          fails against it was never going to pass.
        </p>
        <Button asChild size="sm" variant="outline" className="mt-5">
          <Link href="/signin/signup">Log the days and stop estimating</Link>
        </Button>
      </div>
    </figure>
  );
}

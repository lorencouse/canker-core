'use client';

import {
  addTransitionType,
  startTransition,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from 'react';
import { ChevronLeft } from 'lucide-react';

import { useSoreContext } from '@/context/SoreContext';
import Kanko from '@/components/kanko/Kanko';
import { StarMark } from '@/components/graphics/Sparkles';
import SoreActions, {
  DeleteSore,
  EditingBar,
  useMapActions
} from '@/components/mouth-map/SoreActionBar';
import SoreSliders from '@/components/mouth-map/SoreSliders';
import CourseBars from '@/components/sore/CourseBars';
import SourceCitation from '@/components/health/SourceCitation';
import LongSoreNote from '@/components/sore/LongSoreNote';
import Measure from '@/components/sore/Measure';
import SoreRow from '@/components/sore/SoreRow';
import SwipeRow from '@/components/sore/SwipeRow';
import SoreThumb from '@/components/sore/SoreThumb';
import { POP, PUSH } from '@/components/shell/PushScreen';
import type { Sore } from '@/types';
import { courseOf, verdictOf } from '@/utils/course';
import { shortDate } from '@/utils/dates';
import { useEdgeSwipeBack } from '@/utils/hooks/useEdgeSwipeBack';
import { useMounted } from '@/utils/hooks/useMounted';
import { tap } from '@/utils/native';
import { isLongRunning, LONG_SORE_DAYS } from '@/utils/insights';
import { NEARBY_MM, nearbySores } from '@/utils/mouth-map/nearby';
import {
  currentPain,
  currentSize,
  dayNumberOf,
  hasReadingOn,
  latestReading
} from '@/utils/readings';
import { photoFor, photosSupported } from '@/utils/sore-photos';
import { sevFill } from '@/utils/severity';

/**
 * The selected sore, inline beside the map on a desktop and under it on a
 * phone.
 *
 * It answers "how is this one doing" in the order a person asks it: the
 * verdict and the day's job (Log today), the four figures behind it, the
 * course drawn to scale, the sore at actual size. Then the map's own
 * question, place against time: has a sore been here before? Delete, for
 * mistakes, comes last.
 */

function Figure({
  label,
  value,
  unit
}: {
  label: string;
  value: ReactNode;
  unit: string;
}) {
  return (
    <div className="min-w-0">
      <dt className="text-sm text-muted-foreground">{label}</dt>
      <dd className="tabular mt-0.5 truncate font-display text-xl font-semibold leading-tight">
        <Measure
          value={value}
          unit={unit}
          className="text-sm font-medium text-muted-foreground"
        />
      </dd>
    </div>
  );
}

/**
 * The sore's photos, oldest first, from this device's own storage. Nothing
 * renders on the web, where there are none, or when no reading has one.
 */
function SorePhotos({ sore, now }: { sore: Sore; now: Date }) {
  const supported = useMounted() && photosSupported();
  const [photos, setPhotos] = useState<
    { id: string; at: string; src: string }[]
  >([]);

  useEffect(() => {
    if (!photosSupported()) return;
    let live = true;
    Promise.all(
      sore.readings.map(async (r) => ({
        id: r.id,
        at: r.recorded_at,
        src: await photoFor(sore.user_id, r.id, Boolean(sore.revision))
      }))
    ).then((found) => {
      if (!live) return;
      setPhotos(
        found.filter((p): p is { id: string; at: string; src: string } =>
          Boolean(p.src)
        )
      );
    });
    return () => {
      live = false;
    };
  }, [sore.readings, sore.user_id, sore.revision]);

  if (!supported || photos.length === 0) return null;

  return (
    <div className="mt-5">
      <h3 className="font-sans text-base font-semibold tracking-normal">
        Photos on this phone
      </h3>
      <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
        {photos.map((p) => (
          <li key={p.id} className="min-w-0">
            <figure>
              {/* A file on this device; next/image cannot reach it. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={p.src}
                alt={`The sore on ${shortDate(new Date(p.at), now)}`}
                className="aspect-square w-full rounded-xl object-cover"
              />
              <figcaption className="tabular mt-1 text-sm text-muted-foreground">
                {shortDate(new Date(p.at), now)}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Change which sore the detail column shows as a push or a pop, so the
 * detail slides over the list and back (PushScreen). Only the list's rows
 * and the detail's back use it; a tap on the map swaps plainly, since the
 * sheet it opens is the motion there.
 */
function useNavigateSore() {
  const { setSelectedSore, setShowHealed } = useSoreContext();
  return (next: Sore | null, opts: { showHealed?: boolean } = {}) =>
    startTransition(() => {
      addTransitionType(next ? PUSH : POP);
      if (opts.showHealed) setShowHealed(true);
      setSelectedSore(next);
    });
}

/** The detail's way back to the list, and the iOS app's edge swipe. */
function BackToSores() {
  const { mode } = useSoreContext();
  const navigate = useNavigateSore();
  const view = mode === 'view';
  useEdgeSwipeBack(() => navigate(null), view);
  if (!view) return null;
  return (
    <button
      type="button"
      onClick={() => {
        tap();
        navigate(null);
      }}
      className="focus-ring press -ml-2 -mt-1 mb-1 inline-flex h-11 items-center gap-0.5 rounded-full pl-1 pr-3 text-base font-semibold text-primary"
    >
      <ChevronLeft aria-hidden="true" className="size-6" />
      All sores
    </button>
  );
}

function metaLine(sore: Sore, now: Date) {
  if (sore.healed_at)
    return `Healed ${shortDate(new Date(sore.healed_at), now)}`;
  const day = dayNumberOf(sore, now);
  return day > LONG_SORE_DAYS
    ? `Day ${day}, past two weeks`
    : `Day ${day} of about 14`;
}

export function SoreDetail() {
  const { selectedSore: sore, sores, mode } = useSoreContext();
  const now = useMemo(() => new Date(), []);
  const nearby = useMemo(
    () => (sore ? nearbySores(sore, sores) : []),
    [sore, sores]
  );

  if (!sore) return null;

  const verdict = verdictOf(sore, now);
  const today = hasReadingOn(sore, now);
  const stale = !sore.healed_at && sore.readings.length > 0 && !today;
  const size = currentSize(sore);
  const pain = currentPain(sore);
  const days = courseOf(sore, now);
  const logged = days.filter((d) => d.size !== null);
  const widest = logged.reduce<(typeof logged)[number] | null>(
    (a, d) => (!a || d.size! > a.size! ? d : a),
    null
  );
  const note = latestReading(sore)?.note;

  return (
    <section
      aria-labelledby="sore-detail"
      className="surface-worksheet p-4 sm:p-5"
    >
      <BackToSores />
      <header className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h2
          id="sore-detail"
          className="flex min-w-0 items-center gap-2.5 text-section"
        >
          <SoreThumb sore={sore} size={48} />
          <span className="truncate">{sore.zone}</span>
        </h2>
        <p className="tabular text-sm text-muted-foreground">
          {metaLine(sore, now)}
        </p>
      </header>
      {/* Not logged today: the figures below already say the last reading,
          so a sentence repeating them is only a status, and reads as one. */}
      {stale ? (
        <p className="mt-2">
          <span className="inline-flex items-center whitespace-nowrap rounded-full bg-accent px-2.5 py-0.5 text-sm font-bold text-accent-foreground">
            Not logged today
          </span>
        </p>
      ) : (
        <p className="mt-2 text-lg leading-snug">
          <b className="font-semibold">{verdict.word}</b> {verdict.detail}
        </p>
      )}

      {/* Straight under the verdict, so the advice and its sources are in
          view when the sore opens, not below its charts. */}
      {isLongRunning(sore) && <LongSoreNote className="mt-3" />}

      {mode === 'view' && (
        <div className="mt-4">
          <SoreActions />
        </div>
      )}

      {mode !== 'view' && (
        <div className="mt-4 space-y-3">
          <SoreSliders />
          <EditingBar place="detail" />
        </div>
      )}

      {/* Two by two again on a tablet, where this is half the screen and four
          across cut the units short. */}
      <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3.5 sm:grid-cols-4 md:grid-cols-2 lg:grid-cols-4">
        <Figure
          label={today ? 'Width today' : 'Last width'}
          value={size}
          unit="mm"
        />
        <Figure
          label={today ? 'Pain today' : 'Last pain'}
          value={pain}
          unit="of 10"
        />
        <Figure
          label="Widest"
          value={widest?.size ?? '—'}
          unit={widest ? `mm, day ${widest.n}` : ''}
        />
        <Figure
          label="Readings"
          value={logged.length}
          unit={`of ${days.length} day${days.length === 1 ? '' : 's'}`}
        />
      </dl>

      <div className="mt-5">
        <h3 className="font-sans text-base font-semibold tracking-normal">
          Width by day, in mm
        </h3>
        <CourseBars sore={sore} axis height={120} now={now} className="mt-2" />
      </div>

      {/*
        Sized in CSS millimetres, so on most screens the dot is close to the
        sore's real size, which is the point of showing it at all.
      */}
      <div className="mt-4 flex items-center gap-3 bg-secondary p-3">
        <span className="flex min-h-12 min-w-12 shrink-0 items-center justify-center">
          <span
            className="block rounded-full"
            style={{
              width: `${size}mm`,
              height: `${size}mm`,
              backgroundColor: sevFill(pain)
            }}
          />
        </span>
        <p className="text-base">Actual size: {size} mm across.</p>
      </div>

      {note && (
        <p className="mt-4 text-base">
          <span className="text-muted-foreground">Latest note: </span>
          {note}
        </p>
      )}
      {/* "Day 8 of about 14" in the header is a claim about healing, so it
          says where the 14 comes from (guideline 1.4.1). */}
      {!sore.healed_at && dayNumberOf(sore, now) <= LONG_SORE_DAYS && (
        <p className="mt-4 text-sm text-muted-foreground">
          Most canker sores heal within about two weeks.{' '}
          <SourceCitation ids={['medlineplus', 'nhs']} />
        </p>
      )}

      <SorePhotos sore={sore} now={now} />

      {nearby.length > 0 && (
        <div className="mt-5">
          <h3 className="font-sans text-base font-semibold tracking-normal">
            Sores near this spot before
          </h3>
          <p className="mt-1 text-base text-muted-foreground">
            {nearby.length} earlier sore{nearby.length === 1 ? '' : 's'} within{' '}
            {NEARBY_MM} mm. A spot that keeps coming back is worth showing a
            dentist, who can check for a sharp edge.{' '}
            <SourceCitation ids={['nhs']} />
          </p>
          <ul className="mt-2">
            {nearby.slice(0, 5).map((other) => {
              const course = courseOf(other, now);
              const sizes = other.readings.map((r) => r.size);
              return (
                <li
                  key={other.id}
                  className="tabular grid min-h-12 grid-cols-[minmax(0,1fr)_auto_auto] items-center gap-3 border-t border-border py-2 text-base"
                >
                  {/* Wraps rather than truncates: "Aug …" hid the one
                      thing the row is for, when. */}
                  <span className="min-w-0 break-words">
                    {other.zone},{' '}
                    <span className="whitespace-nowrap">
                      {shortDate(new Date(other.created_at), now)}
                    </span>
                  </span>
                  <span className="text-muted-foreground">
                    {course.length} days
                  </span>
                  <span className="text-muted-foreground">
                    {sizes.length
                      ? `widest ${Math.max(...sizes)} mm`
                      : 'no readings'}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      <DeleteSore />
    </section>
  );
}

/**
 * What the detail column holds when no sore is selected: the open sores,
 * each with its fortnight and one tap from its course, then the last few
 * that healed. An empty column saying "No sore selected" was half the
 * desktop screen spent on nothing.
 */
export function OpenSoresList() {
  const { sores, mode, setSelectedSore, setQuickOpen, setQuickLog } =
    useSoreContext();
  const navigate = useNavigateSore();
  const mapActions = useMapActions();
  const now = useMemo(() => new Date(), []);
  const open = sores.filter((s) => !s.healed_at);
  const healed = sores
    .filter((s) => s.healed_at)
    .sort(
      (a, b) =>
        new Date(b.healed_at!).getTime() - new Date(a.healed_at!).getTime()
    )
    .slice(0, 3);

  if (mode === 'add') return null;

  return (
    <section
      aria-labelledby="open-sores"
      className="surface-worksheet p-4 sm:p-5"
    >
      <h2 id="open-sores" className="text-section">
        Open sores
      </h2>
      {sores.length === 0 ? (
        // Nothing marked yet: the map above is the invitation, in Kanko's words.
        <div className="mt-3 flex items-center gap-4">
          <Kanko mood="curious" size={88} className="size-20 shrink-0" />
          <div className="min-w-0">
            <p className="text-balance font-display text-subhead font-extrabold">
              No sores logged yet
            </p>
            <p className="mt-1 text-pretty text-muted-foreground">
              When one shows up, tap the spot on the map and I’ll keep track of
              it.
            </p>
          </div>
        </div>
      ) : open.length === 0 ? (
        <p className="mt-2 text-muted-foreground">Nothing open.</p>
      ) : (
        <ul className="mt-2">
          {open.map((sore) => (
            <li
              key={sore.id}
              className="border-t border-border first:border-t-0"
            >
              <SwipeRow
                onHealed={() =>
                  mapActions.setHealed(new Date().toISOString(), sore)
                }
                onLog={() => {
                  // The sore's own card, open on today's reading.
                  setSelectedSore(sore);
                  setQuickLog(true);
                  setQuickOpen(true);
                }}
              >
                <SoreRow
                  sore={sore}
                  now={now}
                  onClick={() => navigate(sore)}
                  className="grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3 gap-y-2 py-3"
                  below={
                    <CourseBars
                      sore={sore}
                      height={36}
                      now={now}
                      className="col-start-2"
                    />
                  }
                />
              </SwipeRow>
            </li>
          ))}
        </ul>
      )}

      {healed.length > 0 && (
        <div className="mt-5">
          <h3 className="font-sans text-base font-semibold tracking-normal">
            Recently healed
          </h3>
          <ul className="mt-1">
            {healed.map((sore) => (
              <li
                key={sore.id}
                className="border-t border-border first:border-t-0"
              >
                <button
                  type="button"
                  onClick={() =>
                    // A healed sore is hidden on the map until healed ones show.
                    navigate(sore, { showHealed: true })
                  }
                  className="tabular grid min-h-12 w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 text-left press [--press-scale:0.98] hover:bg-muted"
                >
                  {/* A star is a healed sore, as it is a logged day on Today. */}
                  <StarMark size={16} className="text-win" />
                  <span className="truncate">{sore.zone}</span>
                  <span className="text-sm text-muted-foreground">
                    {dayNumberOf(sore, now)} days, healed{' '}
                    {shortDate(new Date(sore.healed_at!), now)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

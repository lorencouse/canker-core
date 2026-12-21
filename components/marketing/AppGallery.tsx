'use client';
import { useRef, useState } from 'react';
import Image from 'next/image';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import Kanko from '@/components/kanko/Kanko';

/**
 * The Play listing's own screenshots, captions and all: they are the real
 * Android app, so the page shows exactly what the store does.
 */
const SCREENS = [
  {
    src: '/images/app/1-today.webp',
    alt: 'Today with a two-day streak and one open sore on the left cheek'
  },
  {
    src: '/images/app/2-checkin.webp',
    alt: 'Log it in seconds: the check-in, setting a left-cheek sore to 2 mm and pain 3 of 10'
  },
  {
    src: '/images/app/3-map.webp',
    alt: 'Mark where it hurts: the mouth map on the cheeks view, one open sore'
  },
  {
    src: '/images/app/4-sore.webp',
    alt: 'Watch it shrink: a sore on day 5, its width by day falling from 3.5 to 2 mm'
  },
  {
    src: '/images/app/5-insights.webp',
    alt: 'See your patterns: Insights with days to heal, worst pain and size over time'
  }
];

export default function AppGallery() {
  const strip = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const last = SCREENS.length - 1;
  function go(i: number) {
    const el = strip.current;
    if (!el) return;
    const target = Math.min(last, Math.max(0, i));
    el.scrollTo({
      left: (el.children[target] as HTMLElement).offsetLeft,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches
        ? 'instant'
        : 'smooth'
    });
  }
  return (
    <section
      className="container scroll-mt-16 py-8 sm:py-12"
      aria-labelledby="gallery-title"
    >
      <div className="mb-4 flex items-center gap-3">
        <Kanko mood="phone" size={90} transparent className="w-1/4 max-w-24" />
        <div>
          <h2 id="gallery-title" className="text-title">
            Inside the app
          </h2>
          <p className="mt-1 text-muted-foreground lg:hidden">
            Swipe to see each screen.
          </p>
        </div>
      </div>
      <ul
        className="focus-ring relative flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 [scrollbar-width:none] after:shrink-0 after:basis-[max(30%,calc(100%_-_20rem))] after:content-[''] lg:grid lg:grid-cols-5 lg:overflow-visible lg:after:hidden"
        ref={strip}
        tabIndex={0}
        aria-label="App screenshots"
        onKeyDown={(e) => {
          if (e.currentTarget.scrollWidth <= e.currentTarget.clientWidth)
            return;
          const next = (
            {
              ArrowLeft: index - 1,
              ArrowRight: index + 1,
              Home: 0,
              End: last
            } as Record<string, number>
          )[e.key];
          if (typeof next === 'number') {
            e.preventDefault();
            go(next);
          }
        }}
        onScroll={(e) => {
          const el = e.currentTarget;
          const step = (el.children[1] as HTMLElement).offsetLeft;
          if (step)
            setIndex(
              Math.min(last, Math.max(0, Math.round(el.scrollLeft / step)))
            );
        }}
      >
        {SCREENS.map(({ src, alt }) => (
          <li
            key={src}
            className="min-w-0 max-w-xs shrink-0 basis-[70%] snap-start"
          >
            <Image
              src={src}
              alt={alt}
              width={720}
              height={1280}
              sizes="(min-width:1024px) 20vw, 70vw"
              className="h-auto w-full rounded-worksheet shadow-sm"
            />
          </li>
        ))}
      </ul>
      <div className="mt-1 flex items-center justify-between lg:hidden">
        <button
          aria-label="Previous screenshot"
          className="focus-ring grid size-11 place-items-center rounded-full bg-card text-primary disabled:opacity-50"
          disabled={!index}
          onClick={() => go(index - 1)}
        >
          <ChevronLeft aria-hidden />
        </button>
        <output className="font-bold">
          {index + 1} of {SCREENS.length}
        </output>
        <button
          aria-label="Next screenshot"
          className="focus-ring grid size-11 place-items-center rounded-full bg-card text-primary disabled:opacity-50"
          disabled={index === last}
          onClick={() => go(index + 1)}
        >
          <ChevronRight aria-hidden />
        </button>
      </div>
    </section>
  );
}

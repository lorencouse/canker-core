import type { Metadata } from 'next';
import Link from 'next/link';

import { ArticleFooter } from '@/components/marketing/article/ArticleShell';
import MouthMapExplorer from '@/components/marketing/mouth-map/MouthMapExplorer';
import { pageMetadata } from '@/utils/page-metadata';

export const metadata: Metadata = pageMetadata({
  title: 'Mouth map: where canker sores turn up, site by site',
  description:
    'An interactive map of the mouth. Pick the site your sore is at — lip, cheek, gum, palate, tongue, under the tongue, or the back of the mouth — and read what the tissue there is, what keeps rubbing it, and what a sore there usually does.',
  path: '/mouth-map'
});

/**
 * The one landing page on the site, and the hub of everything about place.
 *
 * It is the product's actual mechanism, usable with no account: the same
 * artwork and the same zone hit-testing as the app, answering a question a
 * reader arrives with rather than asking them to sign up to see it. Every
 * location article links up to here and this links back down to whichever of
 * them exist, which is what makes the cluster read as one thing.
 */
export default function MouthMapPage() {
  return (
    <article className="fold-first container max-w-3xl py-12 sm:py-16">
      <h1 className="text-title">Where is it?</h1>

      <p className="mt-6 border-l-2 border-primary pl-4 text-lg text-foreground">
        Canker sores favour the soft, mobile lining inside the mouth — the inner
        lip and the cheek above all. The further a sore sits from there, the
        more likely it is to be something else or to have a cause you can point
        at, which is why the site is worth writing down before anything else
        about it.
      </p>

      <p className="mt-6 text-muted-foreground">
        Pick the site below. Each one answers the same three questions in the
        same order, so that the sites can be compared: what the tissue there is,
        what keeps rubbing it, and what a sore there usually does.
      </p>

      <MouthMapExplorer />

      {/* The section headings are questions, phrased the way people search,
          each answered in its first sentence: this is the one landing page,
          and a question with its answer directly under it is the part a
          search result or an AI answer quotes. */}
      <div className="prose-measure space-y-10 [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_h2]:text-subhead [&_p]:mt-3 [&_p]:text-muted-foreground">
        <section>
          <h2>Where in the mouth do canker sores usually appear?</h2>
          <p>
            Mostly on the soft lining that moves: the inside of the lips and
            cheeks, the sides and underside of the tongue, the floor of the
            mouth and the soft palate at the back. The gums and the front of the
            roof of the mouth are tougher, keratinised tissue bound down onto
            bone, and an ordinary canker sore is less likely there.
          </p>
          <p>
            That is why a sore on those firmer surfaces is more often something
            with a cause you can point at: a tooth edge, a burn from hot food,
            or an appliance. The map above gives each site its own answer.{' '}
            <Link href="/blog/canker-sore-on-gum">The gum article</Link> shows
            how to find the tooth behind a sore on the gum line, and{' '}
            <Link href="/blog/canker-sore-on-roof-of-mouth">
              the roof of the mouth article
            </Link>{' '}
            covers the firm front and the soft back.
          </p>
        </section>

        <section>
          <h2>Why do I get canker sores in the same spot?</h2>
          <p>
            Sores that keep landing within a few millimetres of the same point
            are reporting a <strong className="text-foreground">place</strong>:
            something there keeps injuring the tissue, such as a sharp tooth
            edge, a rough filling, a brace bracket or wire, or the line where
            your teeth close on your cheek. A dentist can often find it by
            running a fingernail along the teeth beside it. Sores that turn up
            anywhere are reporting a{' '}
            <strong className="text-foreground">time</strong>: nothing at any
            one site is causing them, so the thing to look at is the few days
            before each one, where a trigger such as{' '}
            <Link href="/blog/stress-and-canker-sores">stress</Link> or{' '}
            <Link href="/blog/canker-sores-and-your-period">
              your menstrual cycle
            </Link>{' '}
            would show up.
          </p>
          <p>
            Nobody can tell those apart from memory. &ldquo;Left cheek,
            usually&rdquo; covers an area the size of a postage stamp folded
            twice, and a mechanical cause and a whole-mouth one look identical
            at that resolution.{' '}
            <Link href="/blog/why-do-i-keep-getting-canker-sores">
              The recurrence article
            </Link>{' '}
            is the long version of this, and it is the reason the map stores a
            point rather than a name.
          </p>
        </section>

        <section>
          <h2>What the map records</h2>
          <p>
            A mark on one of the three views, which is a position rather than a
            label — the site name is worked out from where the mark lands, so it
            stays true if you nudge the mark later. Then, once a day, the
            sore&rsquo;s width in millimetres and its pain out of ten. That is
            the whole record, and it is enough to answer the two questions a
            single look cannot:{' '}
            <Link href="/blog/is-my-canker-sore-healing">
              whether this one is shrinking
            </Link>{' '}
            and{' '}
            <Link href="/blog/how-long-do-canker-sores-last">
              how much of the fortnight is left
            </Link>
            .
          </p>
        </section>

        <section>
          <h2>Can you get a canker sore in your throat?</h2>
          <p>
            Yes, on the soft lining at the back of the mouth: the soft palate
            and the arches either side of the tonsil. A sore on the tonsil
            itself is more often part of a throat infection than a canker sore,
            and a fever, swollen glands or feeling unwell point that way too.{' '}
            <Link href="/blog/canker-sore-in-throat">
              Canker sore in the throat or on a tonsil
            </Link>{' '}
            goes through what else it can be and when to show someone.
          </p>
        </section>

        <section>
          <h2>Is a sore on the lip a canker sore or a cold sore?</h2>
          <p>
            It depends which side of the lip border it is on. A sore on the
            lining inside the lip can be a canker sore. One on the border
            itself, or on the skin outside it, is more likely a cold sore: a
            different condition with a different course. Everything on this map
            is about the lining <em>inside</em> the mouth, and{' '}
            <Link href="/blog/canker-sore-vs-cold-sore">
              the cold sore comparison
            </Link>{' '}
            shows where that border runs. It takes one look in a mirror.
          </p>
        </section>
      </div>

      <ArticleFooter />
    </article>
  );
}

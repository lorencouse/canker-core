import type { Metadata } from 'next';
import Link from 'next/link';

import Prose from '@/components/marketing/Prose';
import { pageMetadata } from '@/utils/page-metadata';

export const metadata: Metadata = pageMetadata({
  title: 'How we write about health',
  description:
    'How the Canker Core articles are researched and sourced, how claims are checked, when an article is updated, and why none of it is medical advice.',
  path: '/how-we-write'
});

const linkClass =
  'focus-ring tap-target rounded-sm font-semibold text-primary underline underline-offset-2';

/**
 * The editorial process, stated as it is rather than as a health publisher's
 * would be: one writer, no clinician, published sources checked by hand.
 * Every claim here has to stay true of the repo (`content/sources.ts`,
 * `content/articles.ts`, `docs/CONTENT-SEO.md`), so when the process changes,
 * this page changes in the same diff. It is the Organization's and every
 * Article's `publishingPrinciples` in the structured data.
 */
export default function HowWeWritePage() {
  return (
    <Prose
      title="How we write about health"
      intro="The articles on Canker Core are about living with mouth ulcers: how long a sore lasts, whether it is healing, where it is and what tends to come before the next one. This page explains how they are researched, sourced and kept up to date."
      updated="8 December 2026"
    >
      <section>
        <h2>Who writes them</h2>
        <p>
          The articles are written by the person who builds Canker Core and are
          published under the Canker Core name. They are not written or reviewed
          by a dentist or doctor. That is why they stay on what a published
          source can settle, and leave diagnosis and treatment to the people
          qualified to give them.
        </p>
      </section>

      <section>
        <h2>Where the facts come from</h2>
        <p>
          Every article starts from patient pages a reader can follow
          themselves, chiefly the NHS and MedlinePlus from the U.S. National
          Library of Medicine. Where a patient page does not give a figure, such
          as how many days a sore usually takes to heal or the size that
          separates a minor sore from a major one, the article uses a published
          review in a medical journal instead.
        </p>
        <p>
          Each article lists its sources at the end, with a link to every one.
          The health guidance inside the app is sourced separately, on{' '}
          <Link href="/sources" className={linkClass}>
            Health sources
          </Link>
          .
        </p>
      </section>

      <section>
        <h2>How claims are checked</h2>
        <p>
          A source is cited only after it has been opened and read against the
          claims of every article that cites it. A source is listed on an
          article only when it backs something that article says. When no
          reputable source supported a claim, the claim was softened or cut
          rather than given a citation it does not have.
        </p>
      </section>

      <section>
        <h2>What we do not write about</h2>
        <p>
          We do not recommend treatments, compare medicines, suggest doses or
          tell you what a sore is. Where a question needs that, the article says
          so and points you to a dentist, doctor or pharmacist.
        </p>
      </section>

      <section>
        <h2>Dates and updates</h2>
        <p>
          Each article shows the date it was published and, once it has changed,
          the date it was last updated. The updated date moves only when what
          the article says changes, not when the site is restyled or rebuilt.
          There is no fixed review schedule: an article is revisited when a
          source it cites changes or when a reader points out a problem.
        </p>
      </section>

      <section>
        <h2>Corrections</h2>
        <p>
          If something in an article is wrong or out of date, write to{' '}
          <a href="mailto:hello@cankercore.com" className={linkClass}>
            hello@cankercore.com
          </a>
          . A correction changes the article and its updated date.
        </p>
      </section>

      <section>
        <h2>Not medical advice</h2>
        <p>
          Canker Core is a log, not a diagnosis, and the articles are for
          information only. Nothing here replaces a dentist, doctor or
          pharmacist. A sore that has not started shrinking after two weeks,
          keeps coming back in the same spot, or comes with a fever or a rash is
          worth having looked at.
        </p>
      </section>
    </Prose>
  );
}

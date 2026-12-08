import Link from 'next/link';

import {
  articleAuthor,
  articleBreadcrumbSchema,
  articleImages,
  PUBLISHING_PRINCIPLES_PATH,
  publishingPrinciples
} from '@/components/seo/article-schema';
import { JsonLd } from '@/components/seo/JsonLd';
import ExternalLink from '@/components/ui/Footer/ExternalLink';
import { Button } from '@/components/ui/button';
import { type Article, articleBySlug } from '@/content/articles';
import { ARTICLE_SOURCES } from '@/content/sources';
import { getURL } from '@/utils/helpers';

const formatDate = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC'
  });

/**
 * The top of an article: heading, the direct answer, the dates, and the
 * structured data.
 *
 * The answer sits as a standfirst directly under the H1 and before any
 * preamble, because that is the part that gets extracted — by a featured
 * snippet, by an AI overview, and by whatever reads the page next. Burying it
 * under three paragraphs of throat-clearing is the most common way a page that
 * deserves the answer box fails to get it.
 */
export function ArticleHeader({ slug }: { slug: string }) {
  const article = articleBySlug(slug);
  if (!article) throw new Error(`No registry entry for article "${slug}"`);

  const url = getURL(`blog/${slug}`);

  return (
    <>
      <JsonLd
        schema={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          '@id': `${url}#article`,
          headline: article.title,
          description: article.answer,
          datePublished: article.published,
          dateModified: article.updated,
          image: articleImages(slug),
          author: articleAuthor,
          publishingPrinciples,
          mainEntityOfPage: url,
          publisher: { '@id': getURL('#organization') },
          inLanguage: 'en',
          citation: article.sources.map((id) => {
            const source = ARTICLE_SOURCES[id];
            return {
              '@type': 'CreativeWork',
              name: source.title,
              url: source.url
            };
          })
        }}
      />
      <JsonLd schema={articleBreadcrumbSchema(article)} />
      {article.faqs && (
        <JsonLd
          schema={{
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            '@id': `${url}#faq`,
            mainEntity: article.faqs.map((faq) => ({
              '@type': 'Question',
              name: faq.question,
              acceptedAnswer: { '@type': 'Answer', text: faq.answer }
            }))
          }}
        />
      )}

      <h1 className="text-title">{article.heading}</h1>

      {/* A standfirst: set a step larger than the body rather than fenced
          off with a side stripe, so it reads as the opening, not a callout. */}
      <p className="mt-6 text-xl leading-normal text-foreground">
        {article.answer}
      </p>

      <p className="tabular mt-6 text-sm text-muted-foreground">
        <time dateTime={article.published}>
          {formatDate(article.published)}
        </time>
        {article.updated !== article.published && (
          <>
            {' · updated '}
            <time dateTime={article.updated}>
              {formatDate(article.updated)}
            </time>
          </>
        )}
      </p>
    </>
  );
}

const linkClass =
  'focus-ring tap-target rounded-sm font-semibold text-primary underline underline-offset-2';

/**
 * The article's FAQ, on the page as well as in the structured data.
 *
 * The FAQPage markup in the header has to describe text a reader can see, so
 * every question and answer in it is printed here, word for word, from the
 * same registry entry: the two cannot drift. Open headings rather than an
 * accordion, because each answer is written to stand on its own, and a
 * question heading with its answer directly under it is the shape a search
 * result or an AI answer quotes from. Some questions repeat a heading above;
 * this is the short answer, where the body is the long one.
 */
function CommonQuestions({ faqs }: { faqs: NonNullable<Article['faqs']> }) {
  return (
    // Set in the article's own type (mdx-components.tsx), not the footer's
    // smaller one: these answers are part of what the page says, read at
    // full ink like the paragraphs above them.
    <section
      id="faq"
      aria-labelledby="article-faq"
      className="mb-12 scroll-mt-24"
    >
      <h2 id="article-faq" className="text-section">
        Common questions
      </h2>
      {faqs.map((faq) => (
        <div key={faq.question}>
          <h3 className="text-subhead mt-8">{faq.question}</h3>
          <p className="mt-3 text-foreground">{faq.answer}</p>
        </div>
      ))}
    </section>
  );
}

/**
 * The bottom of an article: its sources, the disclaimer, then the one thing
 * to do next.
 *
 * The sources come first because they belong to the text above them: a
 * reader checking a figure should find where it came from before anything
 * asks them to sign up.
 *
 * The disclaimer is above the call to action deliberately. It is not
 * boilerplate to be scrolled past — on a page about whether something in your
 * mouth is healing, "this is a log, not a diagnosis" is the honest framing of
 * what we are offering, and putting it after the button would read as fine
 * print.
 */
export function ArticleFooter({ slug }: { slug?: string } = {}) {
  // The mouth map borrows this footer without being an article, so it has
  // no registry entry and no sources block.
  const article = slug ? articleBySlug(slug) : undefined;
  if (slug && !article)
    throw new Error(`No registry entry for article "${slug}"`);

  return (
    <div className="mt-16 space-y-6">
      {article?.faqs && <CommonQuestions faqs={article.faqs} />}

      {article && (
        <section aria-labelledby="article-sources">
          <h2 id="article-sources" className="text-subhead">
            Sources
          </h2>
          {/* Titles are long and some are journal papers, so each wraps
            freely; the gap keeps neighbouring links' hit areas apart. */}
          <ol className="mt-3 space-y-3 text-sm">
            {article.sources.map((id) => {
              const source = ARTICLE_SOURCES[id];
              return (
                <li key={id} className="min-w-0 break-words">
                  <ExternalLink href={source.url} className={linkClass}>
                    {source.title}
                  </ExternalLink>
                  <span className="block text-muted-foreground">
                    {source.publisher}
                  </span>
                </li>
              );
            })}
          </ol>
          <p className="mt-4 text-sm text-muted-foreground">
            The app&rsquo;s own health guidance is sourced on{' '}
            <Link href="/sources" className={linkClass}>
              Health sources
            </Link>
            .
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            How articles are researched, checked and updated:{' '}
            <Link href={PUBLISHING_PRINCIPLES_PATH} className={linkClass}>
              How we write about health
            </Link>
            .
          </p>
        </section>
      )}

      <p className="rounded-lg border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        Canker Core is a log, not a diagnosis. Nothing here is medical advice. A
        sore that has not started shrinking after two weeks, keeps coming back
        in the same spot, or comes with a fever or a rash is worth showing to a
        dentist or doctor.
      </p>

      <div className="flex flex-col items-start justify-between gap-4 rounded-worksheet border border-border bg-card p-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-subhead">Find out instead of guessing</h2>
          <p className="mt-1 text-muted-foreground">
            Mark the sore, log its width and pain, and compare tomorrow. About
            fifteen seconds.
          </p>
        </div>
        <Button
          asChild
          size="touch"
          className="w-full sm:h-11 sm:w-auto sm:px-8"
        >
          <Link href="/signin/signup">Start tracking</Link>
        </Button>
      </div>
    </div>
  );
}

import type { MetadataRoute } from 'next';

import { PUBLISHED_ARTICLES } from '@/content/articles';
import { getURL } from '@/utils/helpers';

/**
 * Only public, indexable pages belong here. Everything behind the session is
 * excluded for the same reason it is disallowed in robots.ts.
 *
 * Every page carries a real date for when its content last changed: a sitemap
 * that claims everything changed at deploy time teaches crawlers to ignore
 * the field. `updated` is hand-maintained like an article's, so bump it in the
 * same diff that changes what a page says (not for a restyle or a refactor).
 */
const PAGES: Array<{
  path: string;
  /** YYYY-MM-DD the page's content last changed. */
  updated: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
}> = [
  { path: '', updated: '2026-12-07', priority: 1, changeFrequency: 'monthly' },
  // The mouth map is a landing page rather than a supporting page: it is the
  // hub every location article links up to, so it ranks above `about`.
  {
    path: 'mouth-map',
    updated: '2026-12-08',
    priority: 0.9,
    changeFrequency: 'monthly'
  },
  {
    path: 'about',
    updated: '2026-11-22',
    priority: 0.8,
    changeFrequency: 'monthly'
  },
  // The index also changes whenever an article does; see `lastModified`.
  {
    path: 'blog',
    updated: '2026-12-07',
    priority: 0.7,
    changeFrequency: 'weekly'
  },
  {
    path: 'app',
    updated: '2026-11-22',
    priority: 0.7,
    changeFrequency: 'monthly'
  },
  {
    path: 'privacy',
    updated: '2026-11-22',
    priority: 0.3,
    changeFrequency: 'yearly'
  },
  {
    path: 'terms',
    updated: '2026-09-17',
    priority: 0.3,
    changeFrequency: 'yearly'
  },
  {
    path: 'support',
    updated: '2026-12-07',
    priority: 0.3,
    changeFrequency: 'yearly'
  },
  {
    path: 'how-we-write',
    updated: '2026-12-08',
    priority: 0.3,
    changeFrequency: 'yearly'
  },
  {
    path: 'sources',
    updated: '2026-12-04',
    priority: 0.3,
    changeFrequency: 'yearly'
  }
];

const toDate = (day: string) => new Date(`${day}T00:00:00Z`);

/**
 * The blog index lists every article with its answer, so a new or revised
 * article changes the index too. ISO dates compare correctly as strings.
 */
function lastModified(path: string, updated: string): Date {
  if (path !== 'blog') return toDate(updated);
  const newest = PUBLISHED_ARTICLES.reduce(
    (latest, a) => (a.updated > latest ? a.updated : latest),
    updated
  );
  return toDate(newest);
}

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map(({ path, updated, priority, changeFrequency }) => ({
      url: getURL(path),
      lastModified: lastModified(path, updated),
      changeFrequency,
      priority
    })),
    ...PUBLISHED_ARTICLES.map((article) => ({
      url: getURL(`blog/${article.slug}`),
      lastModified: toDate(article.updated),
      changeFrequency: 'yearly' as const,
      priority: 0.9
    }))
  ];
}

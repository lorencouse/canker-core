import type { MetadataRoute } from 'next';

import { PUBLISHED_ARTICLES } from '@/content/articles';
import { getURL } from '@/utils/helpers';

/**
 * Only public, indexable pages belong here. Everything behind the session is
 * excluded for the same reason it is disallowed in robots.ts.
 *
 * `lastModified` is the deploy time rather than a per-page date because these
 * pages change when the code does. Articles, when they exist, should carry
 * their own real dates instead — a sitemap that claims everything changed
 * today teaches crawlers to ignore the field.
 */
const PAGES: Array<{
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]['changeFrequency'];
}> = [
  { path: '', priority: 1, changeFrequency: 'monthly' },
  // The mouth map is a landing page rather than a supporting page: it is the
  // hub every location article links up to, so it ranks above `about`.
  { path: 'mouth-map', priority: 0.9, changeFrequency: 'monthly' },
  { path: 'about', priority: 0.8, changeFrequency: 'monthly' },
  { path: 'blog', priority: 0.7, changeFrequency: 'weekly' },
  { path: 'app', priority: 0.7, changeFrequency: 'monthly' },
  { path: 'privacy', priority: 0.3, changeFrequency: 'yearly' },
  { path: 'terms', priority: 0.3, changeFrequency: 'yearly' },
  { path: 'support', priority: 0.3, changeFrequency: 'yearly' },
  { path: 'sources', priority: 0.3, changeFrequency: 'yearly' }
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  return [
    ...PAGES.map(({ path, priority, changeFrequency }) => ({
      url: getURL(path),
      lastModified,
      changeFrequency,
      priority
    })),
    // Articles carry their own real dates. A sitemap that claims every page
    // changed at deploy time teaches crawlers to ignore the field, and the
    // whole point of it is to say when a page genuinely last changed.
    ...PUBLISHED_ARTICLES.map((article) => ({
      url: getURL(`blog/${article.slug}`),
      lastModified: new Date(`${article.updated}T00:00:00Z`),
      changeFrequency: 'yearly' as const,
      priority: 0.9
    }))
  ];
}

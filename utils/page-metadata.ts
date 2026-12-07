import type { Metadata } from 'next';

import { articleBySlug } from '@/content/articles';

const SITE_NAME = 'Canker Core';

/** Shown when a page sets no title of its own: the home page. */
export const DEFAULT_TITLE =
  'Canker Core — track mouth sores and see whether they are healing';

export const DEFAULT_DESCRIPTION =
  'Mark where a canker sore is on a mouth map, log its size and pain each day, and see whether it is actually healing.';

/*
 * The card app/opengraph-image.tsx draws. Next replaces a nested `openGraph`
 * object per segment instead of merging it, so a page that sets its own
 * `openGraph` loses the root's file-based image unless it names it again.
 */
const SHARE_IMAGE = {
  url: '/opengraph-image',
  width: 1200,
  height: 630,
  alt: DEFAULT_TITLE
};

type PageMetadataInput = {
  /** The page's own title; the layout's template adds the site name. */
  title?: string;
  description: string;
  /** Site-relative path, e.g. `/blog/canker-sore-stages`. */
  path: string;
  type?: 'website' | 'article';
  /** ISO dates, articles only. */
  published?: string;
  modified?: string;
};

/**
 * One page's metadata: title, description, canonical, and the Open Graph and
 * Twitter tags that go with them.
 *
 * Without it every page inherited the home page's `og:url` and title, so an
 * article shared on Reddit or in a chat previewed as the home page and the
 * share counted toward the wrong URL. `og:url` is always the canonical.
 */
export function pageMetadata({
  title,
  description,
  path,
  type = 'website',
  published,
  modified
}: PageMetadataInput): Metadata {
  const shareTitle = title ?? DEFAULT_TITLE;

  return {
    ...(title ? { title } : {}),
    description,
    alternates: { canonical: path },
    openGraph: {
      siteName: SITE_NAME,
      locale: 'en_US',
      url: path,
      title: shareTitle,
      description,
      images: [SHARE_IMAGE],
      ...(type === 'article'
        ? {
            type: 'article',
            publishedTime: published,
            modifiedTime: modified
          }
        : { type: 'website' })
    },
    twitter: {
      card: 'summary_large_image',
      title: shareTitle,
      description,
      images: [SHARE_IMAGE]
    }
  };
}

/** An article's metadata, read from the registry in content/articles.ts. */
export function articleMetadata(slug: string): Metadata {
  const article = articleBySlug(slug);
  if (!article) throw new Error(`No registry entry for article "${slug}"`);

  const metadata = pageMetadata({
    title: article.title,
    description: article.metaDescription ?? article.answer,
    path: `/blog/${slug}`,
    type: 'article',
    published: article.published,
    modified: article.updated
  });
  // A draft is routed so it can be read before it ships, never indexed.
  return article.draft ? { ...metadata, robots: { index: false } } : metadata;
}

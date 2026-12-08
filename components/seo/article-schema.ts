import type { Article } from '@/content/articles';
import { getURL } from '@/utils/helpers';

/**
 * The pieces of an article's structured data that are not the article's own
 * words: who stands behind it, what picture represents it, and where it sits
 * in the site.
 *
 * Kept apart from ArticleShell so the shapes can be tested without rendering,
 * and so each addition to the Article object stays a one-line diff there.
 */

/**
 * An article whose page draws one of the standalone diagrams leads its
 * `image` with that drawing: it is the figure the page is actually about,
 * where the share card is the same for every page. Only list an article here
 * if the drawing is on its page, since structured data has to describe what
 * the reader sees.
 */
const DIAGRAM_BY_SLUG: Record<string, string> = {
  'canker-sore-stages': 'diagrams/canker-sore-stages.svg',
  'canker-sore-vs-cold-sore': 'diagrams/canker-sore-vs-cold-sore.svg',
  'are-canker-sores-herpes': 'diagrams/canker-sore-vs-cold-sore.svg'
};

/** The sitewide share card from app/opengraph-image.tsx, at its fixed size. */
const SHARE_CARD = {
  '@type': 'ImageObject',
  url: getURL('opengraph-image'),
  width: 1200,
  height: 630
} as const;

/**
 * Every article gets at least the share card, a raster Google accepts for an
 * Article image. A diagram, where there is one, goes first.
 */
export function articleImages(slug: string): Array<string | object> {
  const diagram = DIAGRAM_BY_SLUG[slug];
  return diagram ? [getURL(diagram), SHARE_CARD] : [SHARE_CARD];
}

/**
 * The articles are written in the voice of the product, not of a named
 * clinician, so the honest author is the organization the site already
 * describes. Referenced by `@id` so there is one Organization node, not one
 * per page.
 */
export const articleAuthor = { '@id': getURL('#organization') };

/**
 * The page that says how the articles are researched, sourced and updated.
 * With no named clinician to point at, this is the credential an article can
 * honestly carry: it is `publishingPrinciples` on both the Organization and
 * every Article, and the visible article footer links the same page.
 */
export const PUBLISHING_PRINCIPLES_PATH = '/how-we-write';
export const publishingPrinciples = getURL(PUBLISHING_PRINCIPLES_PATH);

/** Home › Articles › this article, matching the routes a reader walks. */
export function articleBreadcrumbSchema(
  article: Pick<Article, 'slug' | 'title'>
) {
  const url = getURL(`blog/${article.slug}`);
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: getURL() },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Articles',
        item: getURL('blog')
      },
      // The last crumb is the page itself, so it needs no `item`.
      { '@type': 'ListItem', position: 3, name: article.title }
    ]
  };
}

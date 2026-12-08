import { describe, expect, it } from 'vitest';

import { existsSync } from 'node:fs';
import { join } from 'node:path';

import { ARTICLES } from '@/content/articles';
import { getURL } from '@/utils/helpers';

import {
  articleAuthor,
  articleBreadcrumbSchema,
  articleImages,
  PUBLISHING_PRINCIPLES_PATH,
  publishingPrinciples
} from './article-schema';
import { organizationSchema } from './JsonLd';

describe('articleImages', () => {
  it('gives every article at least the share card', () => {
    for (const { slug } of ARTICLES) {
      const images = articleImages(slug);
      expect(images.at(-1)).toMatchObject({
        '@type': 'ImageObject',
        url: getURL('opengraph-image'),
        width: 1200,
        height: 630
      });
    }
  });

  it('leads with the diagram on the pages that draw one', () => {
    expect(articleImages('canker-sore-stages')[0]).toBe(
      getURL('diagrams/canker-sore-stages.svg')
    );
    expect(articleImages('are-canker-sores-herpes')[0]).toBe(
      getURL('diagrams/canker-sore-vs-cold-sore.svg')
    );
    expect(articleImages('how-long-do-canker-sores-last')).toHaveLength(1);
  });

  it('only maps slugs that exist in the registry', () => {
    const slugs = new Set(ARTICLES.map((a) => a.slug));
    for (const slug of [
      'canker-sore-stages',
      'canker-sore-vs-cold-sore',
      'are-canker-sores-herpes'
    ]) {
      expect(slugs.has(slug)).toBe(true);
    }
  });
});

describe('articleAuthor', () => {
  it('points at the one Organization node', () => {
    expect(articleAuthor).toEqual({ '@id': getURL('#organization') });
  });
});

describe('publishingPrinciples', () => {
  it('names a page that exists, on the Organization too', () => {
    expect(publishingPrinciples).toBe(getURL('how-we-write'));
    expect(organizationSchema.publishingPrinciples).toBe(publishingPrinciples);
    // Structured data has to point at a page the site actually serves.
    const page = join(
      process.cwd(),
      'app/(marketing)',
      PUBLISHING_PRINCIPLES_PATH,
      'page.tsx'
    );
    expect(existsSync(page)).toBe(true);
  });
});

describe('articleBreadcrumbSchema', () => {
  it('walks Home, Articles, then the page itself', () => {
    const schema = articleBreadcrumbSchema({
      slug: 'canker-sore-stages',
      title: 'The stages of a canker sore'
    });
    expect(schema['@type']).toBe('BreadcrumbList');
    expect(schema.itemListElement).toEqual([
      { '@type': 'ListItem', position: 1, name: 'Home', item: getURL() },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Articles',
        item: getURL('blog')
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: 'The stages of a canker sore'
      }
    ]);
  });
});

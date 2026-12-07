import { describe, expect, it } from 'vitest';

import { ARTICLES } from '@/content/articles';
import {
  NATIVE_PLATFORMS,
  OPERATING_SYSTEMS,
  STORE_URLS
} from '@/utils/app-stores';
import { articleMetadata, pageMetadata } from '@/utils/page-metadata';

describe('pageMetadata', () => {
  it('points og:url at the canonical and carries the share image', () => {
    const metadata = pageMetadata({
      title: 'About',
      description: 'What it records.',
      path: '/about'
    });
    expect(metadata.alternates?.canonical).toBe('/about');
    expect(metadata.openGraph?.url).toBe('/about');
    expect(metadata.openGraph?.title).toBe('About');
    expect(metadata.openGraph?.images).toHaveLength(1);
    expect(metadata.twitter?.title).toBe('About');
  });
});

describe('articleMetadata', () => {
  it.each(ARTICLES.map((a) => a.slug))('%s shares as an article', (slug) => {
    const article = ARTICLES.find((a) => a.slug === slug)!;
    const metadata = articleMetadata(slug);
    const og = metadata.openGraph as Record<string, unknown>;

    expect(og.url).toBe(`/blog/${slug}`);
    expect(metadata.alternates?.canonical).toBe(`/blog/${slug}`);
    expect(og.type).toBe('article');
    expect(og.publishedTime).toBe(article.published);
    expect(og.modifiedTime).toBe(article.updated);
  });

  // Google and Bing truncate a description at about 155 characters.
  it.each(ARTICLES.map((a) => a.slug))(
    '%s has a description that fits a search result',
    (slug) => {
      expect(
        (articleMetadata(slug).description ?? '').length
      ).toBeLessThanOrEqual(155);
    }
  );
});

describe('platform availability', () => {
  it('claims only platforms with a live store listing', () => {
    expect(STORE_URLS).toHaveLength(NATIVE_PLATFORMS.length);
    expect(OPERATING_SYSTEMS.startsWith('Web')).toBe(true);
  });
});

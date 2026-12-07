import { describe, expect, it } from 'vitest';

import { ARTICLES } from '@/content/articles';
import { ARTICLE_SOURCES } from '@/content/sources';

describe('article sources', () => {
  it('gives every article at least one source, each listed once', () => {
    for (const article of ARTICLES) {
      expect(article.sources.length, article.slug).toBeGreaterThan(0);
      expect(new Set(article.sources).size, article.slug).toBe(
        article.sources.length
      );
    }
  });

  it('resolves every cited id to an https source', () => {
    for (const article of ARTICLES) {
      for (const id of article.sources) {
        expect(ARTICLE_SOURCES[id], `${article.slug}: ${id}`).toBeDefined();
        expect(ARTICLE_SOURCES[id].url).toMatch(/^https:\/\//);
      }
    }
  });

  it('leaves no source in the registry uncited', () => {
    const cited = new Set(ARTICLES.flatMap((a) => a.sources));
    for (const id of Object.keys(ARTICLE_SOURCES)) {
      expect(cited.has(id as keyof typeof ARTICLE_SOURCES), id).toBe(true);
    }
  });
});

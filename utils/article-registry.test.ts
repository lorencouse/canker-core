import { describe, expect, it } from 'vitest';

import { ARTICLES } from '@/content/articles';

describe('article registry', () => {
  // The <title> is what a search result shows and what Bing matches most
  // literally. Every article targets a "canker sore" query, and the throat
  // article went months without the phrase in its title.
  it('names "canker sore" in every title', () => {
    for (const article of ARTICLES) {
      expect(article.title.toLowerCase(), article.slug).toContain(
        'canker sore'
      );
    }
  });

  it('never dates an update before publication', () => {
    for (const article of ARTICLES) {
      expect(article.updated >= article.published, article.slug).toBe(true);
    }
  });

  // The FAQ prints each question as a heading on the page, so a repeat would
  // be two identical headings in one section and two identical schema entries.
  it('asks each FAQ question once per article', () => {
    for (const article of ARTICLES) {
      const questions = (article.faqs ?? []).map((f) => f.question);
      expect(new Set(questions).size, article.slug).toBe(questions.length);
    }
  });
});

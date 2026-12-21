import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import LongSoreNote from '@/components/sore/LongSoreNote';
import { HEALTH_GUIDANCE, HEALTH_SOURCES } from '@/utils/health-sources';

import HealthSources from './HealthSources';
import SourceCitation from './SourceCitation';

const ROOT = join(__dirname, '..', '..');

/*
 * App Review rejected 1.0 under guideline 1.4.1 (2026-12-03): the app told
 * people to see a dentist with no citation beside it. These pin the fix: the
 * advice cites its sources, and a new line of advice cannot land uncited.
 */
describe('health sources', () => {
  it('are only the checked sources, over https', () => {
    expect(Object.values(HEALTH_SOURCES).map((s) => s.url)).toEqual([
      'https://medlineplus.gov/ency/article/000998.htm',
      'https://www.nhs.uk/conditions/mouth-ulcers/'
    ]);
  });

  it('back every piece of guidance the sources page lists', () => {
    for (const item of HEALTH_GUIDANCE) {
      expect(item.sources.length).toBeGreaterThan(0);
      for (const id of item.sources) expect(HEALTH_SOURCES[id]).toBeDefined();
    }
  });
});

describe('SourceCitation', () => {
  it('links each source by name', () => {
    const html = renderToStaticMarkup(
      createElement(SourceCitation, { ids: ['medlineplus', 'nhs'] })
    );
    expect(html).toContain('Sources: ');
    expect(html).toContain(`href="${HEALTH_SOURCES.medlineplus.url}"`);
    expect(html).toContain(`href="${HEALTH_SOURCES.nhs.url}"`);
    expect(html).toContain(' and ');
  });

  it('says Source for one', () => {
    const html = renderToStaticMarkup(
      createElement(SourceCitation, { ids: ['nhs'] })
    );
    expect(html).toContain('Source: ');
    expect(html).not.toContain('Sources: ');
  });
});

describe('LongSoreNote', () => {
  it('cites its sources beside the advice', () => {
    const html = renderToStaticMarkup(createElement(LongSoreNote));
    expect(html).toMatch(/dentist or doctor/);
    expect(html).toContain(HEALTH_SOURCES.medlineplus.url);
    expect(html).toContain(HEALTH_SOURCES.nhs.url);
  });
});

describe('Settings > Health sources', () => {
  const read = (...path: string[]) => readFileSync(join(ROOT, ...path), 'utf8');

  it('is a screen of the app, not a page in the browser', () => {
    const list = read('app', '(app)', 'profile', 'settings-list.tsx');
    expect(list).toContain('href="/profile/sources"');
    expect(list).not.toContain("openPage('/sources')");
    expect(read('app', '(app)', 'profile', 'sources', 'page.tsx')).toContain(
      '<HealthSources />'
    );
  });

  it('prints each citation in full, so it reads without opening a link', () => {
    const html = renderToStaticMarkup(createElement(HealthSources)).replace(
      /<wbr\/>/g,
      ''
    );
    for (const source of Object.values(HEALTH_SOURCES)) {
      expect(html).toContain(`${source.name}: ${source.title}`);
      expect(html).toContain(source.publisher);
      expect(html).toContain(`href="${source.url}"`);
    }
    expect(html).toContain('>medlineplus.gov/ency/article/000998.htm<');
    expect(html).toContain('>nhs.uk/conditions/mouth-ulcers<');
    for (const item of HEALTH_GUIDANCE) expect(html).toContain(item.topic);
  });
});

/** Every .tsx under a directory, as paths from the repo root. */
function tsxUnder(dir: string): string[] {
  return readdirSync(join(ROOT, dir)).flatMap((name) => {
    const path = join(ROOT, dir, name);
    if (statSync(path).isDirectory()) return tsxUnder(relative(ROOT, path));
    return path.endsWith('.tsx') ? [relative(ROOT, path)] : [];
  });
}

describe('in-app advice to see a dentist or doctor', () => {
  // The signed-in app's own screens, plus the Help page it opens from
  // Settings. The marketing site's articles are not part of the app.
  const files = [
    ...tsxUnder('app/(app)'),
    ...tsxUnder('components').filter(
      (f) => !f.startsWith(join('components', 'marketing'))
    ),
    join('app', '(marketing)', 'support', 'page.tsx')
  ];
  const ADVICE =
    /worth (showing|having|taking|a)[\s\S]{0,40}?(dentist|doctor)/i;

  it('finds the advice it guards', () => {
    expect(
      files.filter((f) => ADVICE.test(readFileSync(join(ROOT, f), 'utf8')))
    ).not.toHaveLength(0);
  });

  for (const file of files) {
    const source = readFileSync(join(ROOT, file), 'utf8');
    if (!ADVICE.test(source)) continue;
    it(`${file} cites its sources`, () => {
      expect(source).toContain('<SourceCitation');
    });
  }
});

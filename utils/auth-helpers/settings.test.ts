import { expect, it } from 'vitest';
import { afterWelcome, withReturnPath } from './settings';

it('preserves an app destination with its complete query across signup and onboarding', () => {
  const path = '/my-sores?add&view=cheeks';
  const nextOf = (href: string) =>
    new URL(href, 'https://example.test').searchParams.get('next');
  const create = withReturnPath('/signin/signup', path);
  const welcome = withReturnPath('/welcome', nextOf(create));
  expect(afterWelcome(nextOf(welcome))).toBe(path);
});
it.each([
  'https://example.test',
  '//example.test',
  '/welcome?next=/welcome',
  '/signin/signup',
  null
])('falls back for %j', (value) => {
  expect(withReturnPath('/welcome', value)).toBe('/welcome');
  expect(afterWelcome(value)).toBe('/today');
});

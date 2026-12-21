import { expect, it } from 'vitest';
import { measurementChange } from './measurement-change';

it.each([
  [4, 'narrower'],
  [5, 'similar'],
  [6, 'similar'],
  [7, 'similar'],
  [8, 'wider']
] as const)('compares 6 mm with %i mm', (after, direction) => {
  expect(measurementChange(6, after)).toBe(direction);
});

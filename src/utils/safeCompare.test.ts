import { expect, it } from 'vitest';

import { safeCompare } from './safeCompare';

it.each([
  ['right', 'right', true],
  ['wrong', 'right', false],
  ['righ', 'right', false],
  ['right ', 'right', false],
  ['', 'right', false],
  [null, 'right', false],
  ['', '', false],
  ['', undefined, false],
  ['undefined', undefined, false],
])('given %j, expecting %j: %j', (given, expected, matches) => {
  expect(safeCompare(given, expected)).toBe(matches);
});

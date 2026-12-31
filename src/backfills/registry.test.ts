import { readdirSync } from 'node:fs';
import path from 'node:path';

import { describe, expect, it } from 'vitest';

import { backfills } from '.';
import { registryProblems } from './define';

describe('the backfill registry', () => {
  it('has valid names in order', () => {
    expect(registryProblems(backfills.map(({ name }) => name))).toEqual([]);
  });

  it('lists exactly the files in src/backfills', () => {
    const files = readdirSync(path.resolve('src/backfills')).filter((file) => /^\d{8}_/.test(file));
    expect(backfills.map(({ name }) => `${name}.ts`)).toEqual(files.sort());
  });
});

describe('registryProblems', () => {
  it('reports bad names, duplicates, and entries out of order', () => {
    expect(registryProblems(['20270101_000000_ok', '20270102_000000_ok'])).toEqual([]);
    expect(registryProblems(['20270101_Bad-Name'])).toEqual([expect.stringContaining('snake_case')]);
    expect(registryProblems(['20270101_000000_a', '20270101_000000_a'])).toEqual([expect.stringContaining('twice')]);
    expect(registryProblems(['20270102_000000_a', '20270101_000000_b'])).toEqual([
      expect.stringContaining('out of order'),
    ]);
  });
});

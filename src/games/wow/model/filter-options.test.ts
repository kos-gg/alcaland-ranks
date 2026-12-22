import { describe, it, expect } from 'vitest';
import { filterOptions } from './filter-options.ts';

describe('filterOptions', () => {
  it('offers each value once, in alphabetical order', () => {
    expect(filterOptions(['Warrior', 'Mage', 'Warrior', 'Druid'])).toEqual([
      'Druid',
      'Mage',
      'Warrior',
    ]);
  });
});

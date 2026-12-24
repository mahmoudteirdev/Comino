import { describe, expect, it } from 'vitest';
import { PAGE_SIZE, shownCount } from './paging';

describe('shownCount', () => {
  it('defaults to one page for missing or invalid values', () => {
    for (const v of [undefined, '', 'abc', '-5', '0', '10', ['100', '200']]) {
      expect(shownCount(v)).toBe(PAGE_SIZE);
    }
  });

  it('rounds up to whole pages and caps absurd values', () => {
    expect(shownCount('51')).toBe(100);
    expect(shownCount('100')).toBe(100);
    expect(shownCount('1e99')).toBe(10_000);
  });
});

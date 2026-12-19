import { describe, expect, it } from 'vitest';
import { PageRangeError, parsePageRange } from '../../src/utilities/pdf-range';

describe('parsePageRange', () => {
  it('parses single pages and ranges', () => {
    expect(parsePageRange('5', 10)).toEqual([5]);
    expect(parsePageRange('1-3', 10)).toEqual([1, 2, 3]);
    expect(parsePageRange('2, 6, 9', 10)).toEqual([2, 6, 9]);
    expect(parsePageRange('8-10, 2-3', 10)).toEqual([2, 3, 8, 9, 10]);
  });

  it('accepts unicode dashes, extra spaces, duplicates, and overlapping ranges', () => {
    expect(parsePageRange(' 1–3 , 3—4 , 2−2 ', 6)).toEqual([1, 2, 3, 4]);
    expect(parsePageRange('1 - 2', 3)).toEqual([1, 2]);
  });

  it('rejects empty input', () => {
    expect(() => parsePageRange('   ', 5)).toThrowError(PageRangeError);
    expect(() => parsePageRange('   ', 5)).toThrowError(/at least one page/i);
  });

  it('rejects malformed segments', () => {
    expect(() => parsePageRange('abc', 5)).toThrowError(/isn't a valid page or range/i);
    expect(() => parsePageRange('1-2-3', 5)).toThrowError(/isn't a valid page or range/i);
    expect(() => parsePageRange('1,,3', 5)).toThrowError(/empty item/i);
    expect(() => parsePageRange('1,', 5)).toThrowError(/empty item/i);
  });

  it('rejects zero, reversed, and out-of-range pages', () => {
    expect(() => parsePageRange('0-2', 5)).toThrowError(/start at 1/i);
    expect(() => parsePageRange('4-2', 5)).toThrowError(/backwards/i);
    expect(() => parsePageRange('1-6', 5)).toThrowError(/Page 6 is out of range/i);
    expect(() => parsePageRange('6', 5)).toThrowError(/1 to 5/);
  });

  it('handles single-page documents and invalid totals', () => {
    expect(parsePageRange('1', 1)).toEqual([1]);
    expect(() => parsePageRange('2', 1)).toThrowError(/1 page, so use numbers from 1 to 1/);
    expect(() => parsePageRange('1', 0)).toThrowError(/doesn't contain any pages/i);
  });
});

import { describe, expect, it } from 'vitest';
import { computeTextLayout, paginateText, wrapLine } from '../../src/converters/txt-to-pdf/paginate';

const measure = (text: string) => text.length * 10;

describe('wrapLine', () => {
  it('returns one empty line for an empty input', () => {
    expect(wrapLine('', 100, measure)).toEqual(['']);
  });

  it('keeps short lines intact and wraps at spaces', () => {
    expect(wrapLine('hello world', 200, measure)).toEqual(['hello world']);
    expect(wrapLine('hello world again', 110, measure)).toEqual(['hello world', 'again']);
  });

  it('splits words longer than a full line between characters', () => {
    expect(wrapLine('abcdefghijkl', 50, measure)).toEqual(['abcde', 'fghij', 'kl']);
    expect(wrapLine('hi abcdefghijkl', 50, measure)).toEqual(['hi', 'abcde', 'fghij', 'kl']);
  });

  it('expands tabs and trims trailing spaces', () => {
    expect(wrapLine('a\tb', 200, measure)).toEqual(['a    b']);
    expect(wrapLine('word     ', 200, measure)).toEqual(['word']);
  });

  it('preserves leading indentation when it fits', () => {
    expect(wrapLine('  indented text', 200, measure)).toEqual(['  indented text']);
  });
});

describe('computeTextLayout', () => {
  it('reserves fewer lines when a footer is requested', () => {
    const withoutFooter = computeTextLayout({ pageWidth: 595, pageHeight: 842, fontSize: 12, margin: 54, reserveFooter: false });
    const withFooter = computeTextLayout({ pageWidth: 595, pageHeight: 842, fontSize: 12, margin: 54, reserveFooter: true });
    expect(withFooter.linesPerPage).toBeLessThan(withoutFooter.linesPerPage);
    expect(withFooter.startY).toBe(842 - 54 - 12);
    expect(withFooter.lineHeight).toBeCloseTo(17.4, 5);
  });
});

describe('paginateText', () => {
  const base = {
    pageWidth: 300,
    pageHeight: 200,
    fontSize: 10,
    margin: 20,
    measure,
  };

  it('returns no pages for empty or whitespace-only text', () => {
    expect(paginateText('', base)).toEqual([]);
    expect(paginateText('   \n\n  ', base)).toEqual([]);
  });

  it('paginates automatically when lines exceed the page capacity', () => {
    const layout = computeTextLayout({ ...base, reserveFooter: false });
    const lineCount = layout.linesPerPage * 2 + 3;
    const text = Array.from({ length: lineCount }, (_, index) => `Line ${index + 1}`).join('\n');
    const pages = paginateText(text, base);
    expect(pages).toHaveLength(3);
    expect(pages[0]).toHaveLength(layout.linesPerPage);
    expect(pages[1]).toHaveLength(layout.linesPerPage);
    expect(pages[2]).toHaveLength(3);
    expect(pages[0][0]).toBe('Line 1');
    expect(pages[2][2]).toBe(`Line ${lineCount}`);
  });

  it('wraps long lines before paginating and preserves blank lines', () => {
    const layout = computeTextLayout({ ...base, reserveFooter: false });
    const longLine = 'word '.repeat(60).trim(); // 300 chars => more than one page at 26 chars per line
    const pages = paginateText(`Heading\n\n${longLine}`, base);
    expect(pages.length).toBeGreaterThanOrEqual(1);
    const totalLines = pages.reduce((sum, page) => sum + page.length, 0);
    expect(totalLines).toBeGreaterThan(layout.linesPerPage);
    expect(pages[0][1]).toBe('');
  });

  it('normalizes CRLF line endings and drops trailing newlines', () => {
    const pages = paginateText('one\r\ntwo\r\n\r\n', base);
    expect(pages).toEqual([['one', 'two']]);
  });

  it('applies the footer reserve to capacity', () => {
    const withFooter = paginateText('a\n'.repeat(60), { ...base, reserveFooter: true });
    const withoutFooter = paginateText('a\n'.repeat(60), { ...base, reserveFooter: false });
    expect(withFooter.length).toBeGreaterThanOrEqual(withoutFooter.length);
  });
});

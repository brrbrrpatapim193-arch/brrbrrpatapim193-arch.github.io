import { describe, expect, it } from 'vitest';
import { extractPageText, type PdfTextItemLike } from '../../src/converters/pdf-to-text/extract-text';

describe('extractPageText', () => {
  it('rebuilds lines from positioned text items and end-of-line markers', () => {
    const items: PdfTextItemLike[] = [
      { str: 'Hello', transform: [12, 0, 0, 12, 50, 700], width: 30, height: 12, hasEOL: false },
      { str: 'world', transform: [12, 0, 0, 12, 85, 700], width: 28, height: 12, hasEOL: true },
      { str: 'Second line', transform: [12, 0, 0, 12, 50, 680], width: 60, height: 12, hasEOL: true },
    ];
    expect(extractPageText(items)).toBe('Hello world\nSecond line');
  });

  it('inserts a space only when there is a visible gap', () => {
    const items: PdfTextItemLike[] = [
      { str: 'File', transform: [1, 0, 0, 1, 10, 100], width: 20, height: 10 },
      { str: 'Flow', transform: [1, 0, 0, 1, 34, 100], width: 20, height: 10, hasEOL: true },
      { str: 'split', transform: [1, 0, 0, 1, 10, 80], width: 22, height: 10 },
      { str: 'word', transform: [1, 0, 0, 1, 32.5, 80], width: 22, height: 10, hasEOL: true },
    ];
    expect(extractPageText(items)).toBe('File Flow\nsplitword');
  });

  it('starts a new line when the baseline moves even without hasEOL', () => {
    const items: PdfTextItemLike[] = [
      { str: 'First', transform: [1, 0, 0, 1, 10, 100], width: 25, height: 10 },
      { str: 'Second', transform: [1, 0, 0, 1, 10, 80], width: 35, height: 10 },
    ];
    expect(extractPageText(items)).toBe('First\nSecond');
  });

  it('keeps a single blank line between paragraphs and trims outer blank lines', () => {
    const items: PdfTextItemLike[] = [
      { str: '', hasEOL: true },
      { str: 'Paragraph one', transform: [1, 0, 0, 1, 10, 100], width: 60, height: 10, hasEOL: true },
      { str: '', hasEOL: true },
      { str: '', hasEOL: true },
      { str: '', hasEOL: true },
      { str: 'Paragraph two', transform: [1, 0, 0, 1, 10, 50], width: 60, height: 10, hasEOL: true },
      { str: '', hasEOL: true },
    ];
    expect(extractPageText(items)).toBe('Paragraph one\n\nParagraph two');
  });

  it('normalizes non-breaking spaces and ignores non-text items', () => {
    const items = [
      { type: 'beginMarkedContent' },
      { str: 'Price:\u00a0€10', transform: [1, 0, 0, 1, 10, 100], width: 50, height: 10, hasEOL: true },
    ] as unknown as PdfTextItemLike[];
    expect(extractPageText(items)).toBe('Price: €10');
  });

  it('returns an empty string for an empty page', () => {
    expect(extractPageText([])).toBe('');
    expect(extractPageText([{ str: '', hasEOL: true }])).toBe('');
  });
});

import { describe, expect, it } from 'vitest';
import { PDFDocument } from 'pdf-lib';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import {
  buildTextPdf,
  TextPdfError,
  type TextPdfOptions,
} from '../../src/converters/txt-to-pdf/pdf-builder';

const defaults: TextPdfOptions = {
  paperSize: 'a4',
  fontSize: 12,
  margin: 'normal',
  pageNumbers: true,
  title: 'Test Document',
};

async function extractPdfText(bytes: Uint8Array): Promise<{ pages: string[]; text: string }> {
  const doc = await getDocument({ data: new Uint8Array(bytes), useSystemFonts: true }).promise;
  const pages: string[] = [];
  for (let pageNumber = 1; pageNumber <= doc.numPages; pageNumber += 1) {
    const page = await doc.getPage(pageNumber);
    const content = await page.getTextContent();
    pages.push(
      content.items
        .map((item) => ('str' in item ? item.str : ''))
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim(),
    );
    page.cleanup();
  }
  await doc.loadingTask.destroy();
  return { pages, text: pages.join('\n') };
}

describe('buildTextPdf', () => {
  it('builds a real, loadable PDF with automatic pagination', async () => {
    const paragraph =
      'FileFlow Tools converts plain text into a clean, paginated PDF without uploading anything. ' +
      'Long lines wrap at word boundaries and new pages are added automatically. ';
    const text = Array.from({ length: 80 }, (_, index) => `Paragraph ${index + 1}: ${paragraph.repeat(2)}`).join('\n\n');

    const result = await buildTextPdf(text, defaults);
    expect(result.pageCount).toBeGreaterThan(2);
    expect(result.bytes[0]).toBe(0x25); // %
    expect(result.bytes[1]).toBe(0x50); // P
    expect(result.bytes[2]).toBe(0x44); // D
    expect(result.bytes[3]).toBe(0x46); // F

    const loaded = await PDFDocument.load(result.bytes);
    expect(loaded.getPageCount()).toBe(result.pageCount);
    expect(loaded.getTitle()).toBe('Test Document');
    expect(result.wordCount).toBeGreaterThan(500);

    const extracted = await extractPdfText(result.bytes);
    expect(extracted.pages).toHaveLength(result.pageCount);
    expect(extracted.text).toContain('Paragraph 1:');
    expect(extracted.text).toContain(`Page 1 of ${result.pageCount}`);
    expect(extracted.text).toContain(`Page ${result.pageCount} of ${result.pageCount}`);
    expect(extracted.pages[0]).toContain('Page 1 of');
  });

  it('omits page numbers when disabled', async () => {
    const result = await buildTextPdf('A short document without page numbers.', { ...defaults, pageNumbers: false });
    expect(result.pageCount).toBe(1);
    const extracted = await extractPdfText(result.bytes);
    expect(extracted.text).toContain('A short document without page numbers.');
    expect(extracted.text).not.toContain('Page 1 of');
  });

  it('uses A4 and US Letter dimensions correctly', async () => {
    const a4 = await buildTextPdf('Paper size check.', { ...defaults, paperSize: 'a4' });
    const letter = await buildTextPdf('Paper size check.', { ...defaults, paperSize: 'letter' });
    const a4Doc = await PDFDocument.load(a4.bytes);
    const letterDoc = await PDFDocument.load(letter.bytes);
    const a4Size = a4Doc.getPage(0).getSize();
    const letterSize = letterDoc.getPage(0).getSize();
    expect(a4Size.width).toBeCloseTo(595.28, 1);
    expect(a4Size.height).toBeCloseTo(841.89, 1);
    expect(letterSize.width).toBeCloseTo(612, 1);
    expect(letterSize.height).toBeCloseTo(792, 1);
  });

  it('increases the page count for larger fonts and wider margins', async () => {
    const text = Array.from({ length: 30 }, (_, index) => `Line ${index + 1}: ${'sample words '.repeat(12)}`).join('\n');
    const compact = await buildTextPdf(text, { ...defaults, fontSize: 10, margin: 'narrow' });
    const large = await buildTextPdf(text, { ...defaults, fontSize: 18, margin: 'wide' });
    expect(large.pageCount).toBeGreaterThan(compact.pageCount);
  });

  it('supports Western European accents and punctuation', async () => {
    const text = 'Café résumé naïve façade — “quoted” €25.50, señorita, über, ação.';
    const result = await buildTextPdf(text, defaults);
    expect(result.pageCount).toBe(1);
    const extracted = await extractPdfText(result.bytes);
    expect(extracted.text).toContain('Café résumé naïve façade');
    expect(extracted.text).toContain('€25.50');
  });

  it('reports unsupported characters instead of producing broken output', async () => {
    const text = 'Hello 世界 😀';
    try {
      await buildTextPdf(text, defaults);
      throw new Error('Expected buildTextPdf to reject unsupported characters');
    } catch (error) {
      expect(error).toBeInstanceOf(TextPdfError);
      const pdfError = error as TextPdfError;
      expect(pdfError.code).toBe('UNSUPPORTED_CHARACTERS');
      expect(pdfError.characters).toEqual(expect.arrayContaining(['世', '界', '😀']));
    }
  });

  it('rejects empty text and invalid options', async () => {
    await expect(buildTextPdf('   \n  ', defaults)).rejects.toMatchObject({ code: 'EMPTY' });
    await expect(
      buildTextPdf('Hello', { ...defaults, fontSize: 13 as unknown as TextPdfOptions['fontSize'] }),
    ).rejects.toMatchObject({ code: 'INVALID_OPTIONS' });
    await expect(
      buildTextPdf('Hello', { ...defaults, paperSize: 'legal' as unknown as TextPdfOptions['paperSize'] }),
    ).rejects.toMatchObject({ code: 'INVALID_OPTIONS' });
  });

  it('wraps a very long single word instead of drawing outside the margins', async () => {
    const longWord = 'A'.repeat(1200);
    const result = await buildTextPdf(longWord, defaults);
    expect(result.pageCount).toBeGreaterThanOrEqual(1);
    expect(result.lineCount).toBeGreaterThan(1);
    const extracted = await extractPdfText(result.bytes);
    expect(extracted.text.replace(/\s+/g, '')).toContain(longWord);
  });
});

import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { countCharacters, countWords } from '../../utilities/format';
import { computeTextLayout, paginateText } from './paginate';

export const PAPER_SIZES = {
  a4: { label: 'A4', width: 595.28, height: 841.89 },
  letter: { label: 'US Letter', width: 612, height: 792 },
} as const;

export const MARGIN_INCHES = {
  narrow: 0.5,
  normal: 0.75,
  wide: 1,
} as const;

export const FONT_SIZES = [10, 11, 12, 14, 16, 18] as const;

export const MAX_TEXT_CHARACTERS = 2_000_000;
export const MAX_PDF_PAGES = 2_000;

export type PaperSizeKey = keyof typeof PAPER_SIZES;
export type MarginKey = keyof typeof MARGIN_INCHES;

export interface TextPdfOptions {
  paperSize: PaperSizeKey;
  fontSize: number;
  margin: MarginKey;
  pageNumbers: boolean;
  title?: string;
}

export interface TextPdfResult {
  bytes: Uint8Array;
  pageCount: number;
  lineCount: number;
  wordCount: number;
  characterCount: number;
}

export class TextPdfError extends Error {
  code: string;
  characters?: string[];

  constructor(code: string, message: string, characters?: string[]) {
    super(message);
    this.name = 'TextPdfError';
    this.code = code;
    this.characters = characters;
  }
}

/** Characters outside the standard Helvetica/WinAnsi character set. */
export function findUnsupportedCharacters(text: string, supportedCodePoints: Set<number>): string[] {
  const unsupported: string[] = [];
  const seen = new Set<number>();
  for (const char of Array.from(text)) {
    const codePoint = char.codePointAt(0);
    if (codePoint === undefined) continue;
    if (codePoint === 0x0a || codePoint === 0x0d || codePoint === 0x09) continue;
    if (!supportedCodePoints.has(codePoint) && !seen.has(codePoint)) {
      seen.add(codePoint);
      unsupported.push(char);
    }
  }
  return unsupported;
}

/**
 * Build a paginated PDF from plain text using pdf-lib's standard Helvetica
 * font. Standard fonts keep the generated file small, but they only cover
 * WinAnsi (English and most Western European) characters.
 */
export async function buildTextPdf(text: string, options: TextPdfOptions): Promise<TextPdfResult> {
  const normalized = text.replace(/\r\n?/g, '\n').replace(/\n+$/, '');
  if (!normalized.trim()) {
    throw new TextPdfError('EMPTY', 'There is no text to turn into a PDF. Add some text or upload a TXT file first.');
  }

  const characterCount = countCharacters(normalized);
  if (characterCount > MAX_TEXT_CHARACTERS) {
    throw new TextPdfError(
      'TOO_LONG',
      `This text has ${characterCount.toLocaleString('en-US')} characters. Browser-based conversion is limited to ${MAX_TEXT_CHARACTERS.toLocaleString('en-US')} characters per PDF; split it into smaller documents.`,
    );
  }

  const paper = PAPER_SIZES[options.paperSize];
  const marginInches = MARGIN_INCHES[options.margin];
  const fontSize = Number(options.fontSize);
  if (!paper || marginInches === undefined || !FONT_SIZES.includes(fontSize as (typeof FONT_SIZES)[number])) {
    throw new TextPdfError('INVALID_OPTIONS', 'One or more page layout settings are not supported.');
  }
  if (typeof options.pageNumbers !== 'boolean') {
    throw new TextPdfError('INVALID_OPTIONS', 'The page number setting is not valid.');
  }

  const margin = marginInches * 72;
  const doc = await PDFDocument.create();
  const safeTitle = (options.title || 'Converted text').replace(/[^\x20-\x7e]/g, '').trim() || 'Converted text';
  doc.setTitle(safeTitle);
  doc.setAuthor('FileFlow Tools');
  doc.setCreator('FileFlow Tools (TXT to PDF)');
  doc.setProducer('FileFlow Tools using pdf-lib');
  doc.setCreationDate(new Date());
  doc.setModificationDate(new Date());

  const font = await doc.embedFont(StandardFonts.Helvetica);
  const supported = new Set<number>(font.getCharacterSet());
  const unsupported = findUnsupportedCharacters(normalized, supported);
  if (unsupported.length > 0) {
    throw new TextPdfError(
      'UNSUPPORTED_CHARACTERS',
      "Some characters in this text can't be displayed by the built-in PDF font.",
      unsupported.slice(0, 6),
    );
  }

  const measure = (value: string) => font.widthOfTextAtSize(value, fontSize);
  const layout = computeTextLayout({
    pageWidth: paper.width,
    pageHeight: paper.height,
    fontSize,
    margin,
    reserveFooter: options.pageNumbers,
  });

  const pages = paginateText(normalized, {
    pageWidth: paper.width,
    pageHeight: paper.height,
    fontSize,
    margin,
    reserveFooter: options.pageNumbers,
    measure,
  });

  if (pages.length === 0) {
    throw new TextPdfError('EMPTY', 'There is no text to turn into a PDF. Add some text or upload a TXT file first.');
  }
  if (pages.length > MAX_PDF_PAGES) {
    throw new TextPdfError(
      'TOO_MANY_PAGES',
      `This text would create ${pages.length.toLocaleString('en-US')} pages, which is more than the ${MAX_PDF_PAGES.toLocaleString('en-US')}-page browser limit. Split it into smaller documents.`,
    );
  }

  const textColor = rgb(0.07, 0.11, 0.2);
  const footerColor = rgb(0.38, 0.43, 0.52);
  const footerSize = Math.max(9, Math.min(10, fontSize - 2));
  const footerY = Math.max(18, margin * 0.5);
  let lineCount = 0;

  pages.forEach((lines, pageIndex) => {
    const page = doc.addPage([paper.width, paper.height]);

    lines.forEach((line, lineIndex) => {
      if (!line) return;
      page.drawText(line, {
        x: margin,
        y: layout.startY - lineIndex * layout.lineHeight,
        size: fontSize,
        font,
        color: textColor,
      });
      lineCount += 1;
    });

    if (options.pageNumbers) {
      const label = `Page ${pageIndex + 1} of ${pages.length}`;
      const labelWidth = font.widthOfTextAtSize(label, footerSize);
      page.drawText(label, {
        x: (paper.width - labelWidth) / 2,
        y: footerY,
        size: footerSize,
        font,
        color: footerColor,
      });
    }
  });

  const bytes = await doc.save();
  return {
    bytes,
    pageCount: pages.length,
    lineCount,
    wordCount: countWords(normalized),
    characterCount,
  };
}

export interface PaginationOptions {
  pageWidth: number;
  pageHeight: number;
  fontSize: number;
  margin: number;
  reserveFooter?: boolean;
  measure: (text: string) => number;
}

export interface TextLayoutMetrics {
  lineHeight: number;
  linesPerPage: number;
  startY: number;
  footerReserve: number;
}

/** Shared vertical metrics used by pagination and by the PDF drawing loop. */
export function computeTextLayout(
  options: Pick<PaginationOptions, 'pageWidth' | 'pageHeight' | 'fontSize' | 'margin' | 'reserveFooter'>,
): TextLayoutMetrics {
  const lineHeight = options.fontSize * 1.45;
  const footerReserve = options.reserveFooter ? Math.max(10, options.fontSize * 0.9) : 0;
  const startY = options.pageHeight - options.margin - options.fontSize;
  const minY = options.margin + footerReserve;
  const linesPerPage = Math.max(1, Math.floor((startY - minY) / lineHeight) + 1);
  return { lineHeight, linesPerPage, startY, footerReserve };
}

/**
 * Wrap one logical line to a maximum width. Words are kept together when
 * possible; words longer than a full line are split between characters.
 */
export function wrapLine(line: string, maxWidth: number, measure: (text: string) => number): string[] {
  if (line === '') return [''];
  const expanded = line.replace(/\t/g, '    ');
  const tokens = expanded.match(/\s+|\S+/g) ?? [];
  const lines: string[] = [];
  let current = '';

  const flush = () => {
    lines.push(current.replace(/\s+$/, ''));
    current = '';
  };

  for (const token of tokens) {
    const isWhitespace = /^\s+$/.test(token);

    if (isWhitespace) {
      if (current !== '' && measure(current + token) <= maxWidth) {
        current += token;
      } else if (current === '' && measure(token) <= maxWidth) {
        // Preserve leading indentation when it fits on the line.
        current = token;
      }
      continue;
    }

    if (measure(current + token) <= maxWidth) {
      current += token;
      continue;
    }

    if (current.trim() !== '') {
      flush();
    } else {
      current = '';
    }

    if (measure(token) <= maxWidth) {
      current = token;
      continue;
    }

    // Overlong single word: break it between characters.
    let chunk = '';
    for (const char of Array.from(token)) {
      if (chunk !== '' && measure(chunk + char) > maxWidth) {
        lines.push(chunk);
        chunk = '';
      }
      chunk += char;
    }
    current = chunk;
  }

  if (current !== '' || lines.length === 0) flush();
  return lines;
}

/**
 * Lay plain text out into pages. Explicit blank lines are kept, long lines
 * wrap, and new pages are added automatically when the current page is full.
 */
export function paginateText(text: string, options: PaginationOptions): string[][] {
  const normalized = text.replace(/\r\n?/g, '\n').replace(/\n+$/, '');
  if (!normalized.trim()) return [];

  const maxWidth = options.pageWidth - 2 * options.margin;
  const { linesPerPage } = computeTextLayout(options);
  const pages: string[][] = [];
  let page: string[] = [];

  const finishPage = () => {
    pages.push(page);
    page = [];
  };

  for (const rawLine of normalized.split('\n')) {
    const wrappedLines = wrapLine(rawLine, maxWidth, options.measure);
    for (const wrapped of wrappedLines) {
      if (page.length >= linesPerPage) finishPage();
      page.push(wrapped);
    }
  }

  if (page.length > 0) finishPage();
  return pages;
}

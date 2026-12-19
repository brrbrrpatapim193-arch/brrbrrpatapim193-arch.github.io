export interface PdfTextItemLike {
  str: string;
  transform?: number[];
  width?: number;
  height?: number;
  hasEOL?: boolean;
}

/**
 * Rebuild readable lines from PDF.js text items.
 *
 * PDF.js exposes positioned text runs rather than paragraphs. This helper
 * groups runs into lines using their baseline positions, inserts a space when
 * there is a visible horizontal gap, and keeps explicit end-of-line markers.
 * Complex multi-column layouts may still need manual tidying in the editor.
 */
export function extractPageText(items: PdfTextItemLike[]): string {
  const lines: string[] = [];
  let line = '';
  let lastY: number | null = null;
  let lastEndX: number | null = null;
  let lastFontSize = 10;

  const flush = () => {
    lines.push(line.replace(/[ \t]+$/, ''));
    line = '';
    lastY = null;
    lastEndX = null;
  };

  for (const item of items) {
    if (!item || typeof item.str !== 'string') continue;

    const text = item.str.replace(/\u00a0/g, ' ');
    const transform = item.transform;
    const hasTransform = Array.isArray(transform) && transform.length >= 6;
    const x = hasTransform ? transform[4] : null;
    const y = hasTransform ? transform[5] : null;
    const transformHeight = hasTransform ? Math.hypot(transform[2], transform[3]) : 0;
    const fontSize = item.height || transformHeight || lastFontSize || 10;

    if (text.length > 0) {
      if (lastY !== null && y !== null && Math.abs(y - lastY) > Math.max(2, Math.min(fontSize, lastFontSize) * 0.5)) {
        flush();
      } else if (line !== '' && lastEndX !== null && x !== null) {
        const gap = x - lastEndX;
        const needsSpace =
          gap > Math.max(1, fontSize * 0.18) && !/\s$/.test(line) && !/^\s/.test(text);
        if (needsSpace) line += ' ';
      } else if (line !== '' && lastEndX === null && !/\s$/.test(line) && !/^\s/.test(text)) {
        line += ' ';
      }

      line += text;
      if (y !== null) lastY = y;
      if (x !== null) lastEndX = x + (item.width ?? 0);
      lastFontSize = fontSize;
    }

    if (item.hasEOL) flush();
  }

  if (line !== '' || lines.length === 0) flush();

  while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
  while (lines.length > 0 && lines[0] === '') lines.shift();

  return lines.join('\n').replace(/\n{3,}/g, '\n\n');
}

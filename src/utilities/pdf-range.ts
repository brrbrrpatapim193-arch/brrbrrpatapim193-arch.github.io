export class PageRangeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'PageRangeError';
  }
}

/**
 * Parse a human page-range expression such as "1-3, 5, 8-10" into a sorted,
 * de-duplicated list of one-based page numbers.
 */
export function parsePageRange(input: string, totalPages: number): number[] {
  if (!Number.isInteger(totalPages) || totalPages < 1) {
    throw new PageRangeError("This PDF doesn't contain any pages to extract.");
  }

  const trimmed = input.trim();
  if (!trimmed) {
    throw new PageRangeError('Enter at least one page or range, for example 1-3, 5.');
  }

  const normalized = trimmed.replace(/[\u2010-\u2015\u2212]/g, '-');
  const segments = normalized.split(',');
  const pages = new Set<number>();

  for (const rawSegment of segments) {
    const segment = rawSegment.trim();
    if (!segment) {
      throw new PageRangeError(
        "There's an empty item in the page list. Use commas only between pages or ranges, like 1-3, 5.",
      );
    }

    const match = /^(\d+)(?:\s*-\s*(\d+))?$/.exec(segment);
    if (!match) {
      throw new PageRangeError(
        `“${segment}” isn't a valid page or range. Use a page number like 5 or a range like 2-4.`,
      );
    }

    const start = Number.parseInt(match[1], 10);
    const end = match[2] === undefined ? start : Number.parseInt(match[2], 10);

    if (start < 1 || end < 1) {
      throw new PageRangeError('Page numbers start at 1. Enter a number of 1 or higher.');
    }
    if (start > totalPages || end > totalPages) {
      const shown = Math.max(start, end);
      throw new PageRangeError(
        `Page ${shown} is out of range. This PDF has ${totalPages} page${totalPages === 1 ? '' : 's'}, so use numbers from 1 to ${totalPages}.`,
      );
    }
    if (start > end) {
      throw new PageRangeError(`The range ${start}-${end} is backwards. Write it as ${end}-${start}.`);
    }

    for (let page = start; page <= end; page += 1) pages.add(page);
  }

  return Array.from(pages).sort((a, b) => a - b);
}

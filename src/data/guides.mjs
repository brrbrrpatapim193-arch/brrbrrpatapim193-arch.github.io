import mp4ToMp3 from '../content/guides/how-to-convert-mp4-to-mp3.mjs';
import extractPdfText from '../content/guides/how-to-extract-text-from-a-pdf.mjs';
import mp3Bitrate from '../content/guides/how-mp3-bitrate-affects-file-size.mjs';
import scannedPdfs from '../content/guides/why-some-pdfs-have-no-selectable-text.mjs';
import wavToMp3 from '../content/guides/how-to-convert-wav-to-mp3.mjs';
import webpQuality from '../content/guides/how-webp-image-quality-affects-file-size.mjs';

/**
 * Original FileFlow Guides. Each article links to the converter it explains
 * and is written to answer practical questions rather than repeat tool pages.
 */
export const GUIDES = [
  {
    slug: 'how-to-convert-mp4-to-mp3',
    title: 'How to Convert MP4 to MP3 (Free, Private, No Upload)',
    navTitle: 'How to convert MP4 to MP3',
    description:
      'A practical walkthrough for extracting audio from MP4 videos in your browser, with bitrate advice, file-size estimates, and fixes for common problems.',
    category: 'Audio',
    categoryKey: 'audio',
    icon: 'video',
    accent: 'blue',
    toolSlug: 'mp4-to-mp3',
    published: '2026-12-08',
    updated: '2026-12-18',
    excerpt:
      'Turn the sound from a recorded talk, lesson, or clip into an MP3 you can play anywhere — without handing your video to a conversion website.',
    body: mp4ToMp3,
  },
  {
    slug: 'how-to-extract-text-from-a-pdf',
    title: 'How to Extract Text From a PDF (Copy or Download as TXT)',
    navTitle: 'How to extract text from a PDF',
    description:
      'Learn how to pull selectable text out of a PDF, choose page ranges, keep page separators, and fix common extraction problems.',
    category: 'Documents',
    categoryKey: 'documents',
    icon: 'file-text',
    accent: 'violet',
    toolSlug: 'pdf-to-text',
    published: '2026-12-09',
    updated: '2026-12-18',
    excerpt:
      'Copy text from a report, contract, or ebook chapter into an editable format, page by page, without uploading the document.',
    body: extractPdfText,
  },
  {
    slug: 'how-mp3-bitrate-affects-file-size',
    title: 'How MP3 Bitrate Affects File Size and Sound Quality',
    navTitle: 'How MP3 bitrate affects file size',
    description:
      'Understand 96, 128, 192, 256 and 320 kbps MP3 files with a simple size formula, a per-minute table, and practical bitrate recommendations.',
    category: 'Audio',
    categoryKey: 'audio',
    icon: 'sliders-horizontal',
    accent: 'cyan',
    toolSlug: 'mp4-to-mp3',
    published: '2026-12-10',
    updated: '2026-12-18',
    excerpt:
      'A clear guide to choosing an MP3 bitrate: what the numbers mean, how many megabytes an hour really takes, and when higher quality is worth it.',
    body: mp3Bitrate,
  },
  {
    slug: 'why-some-pdfs-have-no-selectable-text',
    title: 'Why Some PDFs Have No Selectable Text (And What to Do)',
    navTitle: 'Why some PDFs have no selectable text',
    description:
      'Scanned PDFs are pictures of pages, not text. Learn how to tell the difference, why OCR is needed, and your options for getting usable text.',
    category: 'Documents',
    categoryKey: 'documents',
    icon: 'search',
    accent: 'amber',
    toolSlug: 'pdf-to-text',
    published: '2026-12-11',
    updated: '2026-12-18',
    excerpt:
      'If selecting text in a PDF does nothing, the page is probably an image. Here is how to confirm it and what your realistic options are.',
    body: scannedPdfs,
  },
  {
    slug: 'how-to-convert-wav-to-mp3',
    title: 'How to Convert WAV to MP3 Without Uploading Your Recording',
    navTitle: 'How to convert WAV to MP3',
    description:
      'Turn large WAV recordings into smaller MP3 files in your browser. Includes bitrate recommendations, size comparisons, and troubleshooting tips.',
    category: 'Audio',
    categoryKey: 'audio',
    icon: 'music',
    accent: 'cyan',
    toolSlug: 'wav-to-mp3',
    published: '2026-12-12',
    updated: '2026-12-18',
    excerpt:
      'WAV recordings are big because they are uncompressed. See how much space an MP3 saves, which bitrate fits your recording, and how to convert locally.',
    body: wavToMp3,
  },
  {
    slug: 'how-webp-image-quality-affects-file-size',
    title: 'How WebP Image Quality Affects File Size (With Examples)',
    navTitle: 'How WebP quality affects file size',
    description:
      'See how the WebP quality slider changes image size and appearance, with practical settings for photos, screenshots, and transparent graphics.',
    category: 'Images',
    categoryKey: 'images',
    icon: 'image',
    accent: 'green',
    toolSlug: 'image-to-webp',
    published: '2026-12-13',
    updated: '2026-12-18',
    excerpt:
      'The quality slider is a trade-off, not a percentage of the original file. Learn how to pick a WebP setting that looks good and actually saves space.',
    body: webpQuality,
  },
];

export function getGuide(slug) {
  return GUIDES.find((guide) => guide.slug === slug);
}

export function getRelatedGuides(slug, count = 3) {
  const current = getGuide(slug);
  if (!current) return GUIDES.slice(0, count);
  const same = GUIDES.filter((guide) => guide.slug !== slug && guide.categoryKey === current.categoryKey);
  const others = GUIDES.filter((guide) => guide.slug !== slug && guide.categoryKey !== current.categoryKey);
  return [...same, ...others].slice(0, count);
}

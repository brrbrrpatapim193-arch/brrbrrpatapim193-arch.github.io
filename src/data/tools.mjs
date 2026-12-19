/**
 * Shared catalogue of FileFlow Tools converters.
 * Used by the static page generator and by browser-side search/filtering.
 */
export const TOOLS = [
  {
    slug: 'mp4-to-mp3',
    category: 'audio',
    categoryLabel: 'Audio',
    icon: 'video',
    accent: 'blue',
    shortName: 'MP4 to MP3',
    name: 'MP4 to MP3 Converter',
    input: 'MP4',
    output: 'MP3',
    title: 'MP4 to MP3 Converter – Free, Private, No Upload | FileFlow Tools',
    metaDescription:
      'Convert MP4 to MP3 in your browser for free. Pick 96–320 kbps audio quality, extract sound without uploading your video, and download the MP3.',
    cardDescription: 'Pull the audio track out of an MP4 video and save it as a lightweight MP3.',
    searchTerms: 'mp4 mp3 video audio extract sound music convert youtube recording',
  },
  {
    slug: 'pdf-to-text',
    category: 'documents',
    categoryLabel: 'Documents',
    icon: 'file-text',
    accent: 'violet',
    shortName: 'PDF to Text',
    name: 'PDF to Text Converter',
    input: 'PDF',
    output: 'TXT',
    title: 'PDF to Text Converter – Extract PDF Text Free & Privately | FileFlow Tools',
    metaDescription:
      'Extract selectable text from PDF files in your browser. Choose all pages or a page range, copy the text, or download it as a TXT file. No upload needed.',
    cardDescription: 'Extract selectable text from a PDF, page by page, and save it as a plain TXT file.',
    searchTerms: 'pdf text extract txt document pages copy scan ocr range',
  },
  {
    slug: 'wav-to-mp3',
    category: 'audio',
    categoryLabel: 'Audio',
    icon: 'music',
    accent: 'cyan',
    shortName: 'WAV to MP3',
    name: 'WAV to MP3 Converter',
    input: 'WAV',
    output: 'MP3',
    title: 'WAV to MP3 Converter – Free Browser Audio Converter | FileFlow Tools',
    metaDescription:
      'Convert WAV audio to MP3 in your browser. View sample rate and duration, choose a bitrate from 96 to 320 kbps, and download smaller audio files privately.',
    cardDescription: 'Compress large WAV recordings into smaller MP3 files with the bitrate you choose.',
    searchTerms: 'wav mp3 audio recording sound compress music voice podcast',
  },
  {
    slug: 'txt-to-pdf',
    category: 'documents',
    categoryLabel: 'Documents',
    icon: 'file-output',
    accent: 'amber',
    shortName: 'TXT to PDF',
    name: 'TXT to PDF Converter',
    input: 'TXT',
    output: 'PDF',
    title: 'TXT to PDF Converter – Turn Text Into a Paginated PDF | FileFlow Tools',
    metaDescription:
      'Turn a TXT file or pasted text into a clean, paginated PDF. Choose A4 or US Letter, font size, margins, and page numbers. Free and processed in your browser.',
    cardDescription: 'Turn plain text or a TXT file into a clean, paginated PDF with page numbers.',
    searchTerms: 'txt text pdf document pages a4 letter print margins font',
  },
  {
    slug: 'image-to-webp',
    category: 'images',
    categoryLabel: 'Images',
    icon: 'image',
    accent: 'green',
    shortName: 'Image to WebP',
    name: 'Image to WebP Converter',
    input: 'JPG / PNG',
    output: 'WebP',
    title: 'Image to WebP Converter – Compress JPG & PNG Online Free | FileFlow Tools',
    metaDescription:
      'Convert JPG and PNG images to WebP in your browser. Preview the image, adjust quality, compare file sizes, and download the smaller WebP file privately.',
    cardDescription: 'Convert JPG or PNG images to modern WebP files and see exactly how much smaller they get.',
    searchTerms: 'image webp jpg jpeg png photo compress optimize picture quality',
  },
];

export const CATEGORIES = [
  { key: 'all', label: 'All tools', icon: 'layers' },
  { key: 'audio', label: 'Audio', icon: 'music' },
  { key: 'documents', label: 'Documents', icon: 'file-text' },
  { key: 'images', label: 'Images', icon: 'image' },
];

export const NAV_GROUPS = [
  {
    key: 'audio',
    label: 'Audio',
    icon: 'music',
    description: 'Extract and compress audio',
    tools: ['mp4-to-mp3', 'wav-to-mp3'],
  },
  {
    key: 'documents',
    label: 'Documents',
    icon: 'file-text',
    description: 'Work with PDFs and text',
    tools: ['pdf-to-text', 'txt-to-pdf'],
  },
  {
    key: 'images',
    label: 'Images',
    icon: 'image',
    description: 'Shrink images for the web',
    tools: ['image-to-webp'],
  },
];

export function getTool(slug) {
  return TOOLS.find((tool) => tool.slug === slug);
}

export function getRelatedTools(slug, count = 3) {
  const current = getTool(slug);
  if (!current) return TOOLS.slice(0, count);
  const sameCategory = TOOLS.filter((tool) => tool.slug !== slug && tool.category === current.category);
  const others = TOOLS.filter((tool) => tool.slug !== slug && tool.category !== current.category);
  return [...sameCategory, ...others].slice(0, count);
}

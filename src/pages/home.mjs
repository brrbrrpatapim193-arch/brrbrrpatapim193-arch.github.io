import { CATEGORIES, TOOLS } from '../data/tools.mjs';
import { icon } from '../site/icons.mjs';
import { faqJsonLd, renderFaqList, renderToolCard } from './templates.mjs';

export const HOME_FAQS = [
  {
    question: 'Is FileFlow Tools really free?',
    answer:
      'Yes. All five converters are free to use with no account, watermark, or trial limit. Guide articles show ads from Google AdSense to support hosting; converter pages and their controls stay ad-free.',
  },
  {
    question: 'Are my files uploaded to a server?',
    answer:
      'No. Every conversion runs locally in your browser. Your files, filenames, extracted text, and converted results are never sent to FileFlow Tools or another service. The page only downloads the code and engine files it needs from this site.',
  },
  {
    question: 'Do I need to install anything?',
    answer:
      'No. Open a converter in a current browser such as Chrome, Edge, Firefox, or Safari. On the first audio conversion, the browser downloads the FFmpeg.wasm engine (about 32 MB) and reuses it on that page.',
  },
  {
    question: 'Is there a file size limit?',
    answer:
      "There is no server-side limit because nothing is uploaded. The practical limit is your browser's available memory. Large audio and video files show a warning, and conversion speed depends on your device and file size. Very large files are best handled on a desktop or laptop.",
  },
  {
    question: 'Which browsers are supported?',
    answer:
      'Current versions of Chrome, Edge, Firefox, and Safari. Audio and video conversion needs WebAssembly, and WebP conversion needs a browser that can encode WebP through canvas. If something is unavailable, the tool explains why.',
  },
  {
    question: 'Why do some PDFs extract no text?',
    answer:
      'Some PDFs are scans made of page images rather than selectable text. PDF to Text tells you when no text layer is found; OCR is not part of the initial release. Our guide on PDFs without selectable text explains the options.',
  },
  {
    question: 'Can I use the tools on my phone?',
    answer:
      'Yes. The site is responsive and works in modern mobile browsers. Large videos and long audio recordings may be slow or run out of memory on phones, so a desktop or laptop is better for big files.',
  },
  {
    question: 'How can I report a problem or suggest a tool?',
    answer:
      'Use the contact page to email us. Include the tool name, your browser and device, and what happened, but never send the file itself unless we ask for a small non-sensitive sample.',
  },
];

export function buildHomePage(ctx) {
  const filterChips = CATEGORIES.map(
    (category) =>
      `<button type="button" class="filter-chip" data-filter-chip="${category.key}" aria-pressed="${category.key === 'all'}">${icon(category.icon, 'icon icon--sm')} ${category.label}</button>`,
  ).join('\n          ');

  const cards = TOOLS.map((tool) => renderToolCard(tool, ctx)).join('\n        ');

  const body = `
<section class="hero" aria-labelledby="hero-title">
  <div class="container hero-inner">
    <div class="hero-copy">
      <span class="hero-badge">${icon('sparkles', 'icon icon--sm')} Free · Private · No sign-up</span>
      <h1 id="hero-title">Free Online File Converter</h1>
      <p class="hero-lead">Convert videos, audio, PDFs, and images directly in your browser. Your files stay on your device — nothing is uploaded.</p>
      <form class="hero-search" role="search" onsubmit="return false;">
        <span class="search-icon">${icon('search')}</span>
        <label class="sr-only" for="tool-search">Search converters</label>
        <input id="tool-search" type="search" placeholder="Search tools: MP4, PDF, WebP…" autocomplete="off" data-tool-search aria-controls="tools">
        <button class="btn btn-ghost btn-sm search-clear" type="button" data-search-clear>Clear</button>
      </form>
      <div class="hero-suggestions">
        <span>Try:</span>
        <button type="button" class="search-suggestion" data-search-suggestion="mp4">MP4 to MP3</button>
        <button type="button" class="search-suggestion" data-search-suggestion="pdf to text">PDF to Text</button>
        <button type="button" class="search-suggestion" data-search-suggestion="webp">WebP</button>
      </div>
      <ul class="hero-points">
        <li>${icon('check-circle', 'icon icon--sm')} Files never leave your device</li>
        <li>${icon('check-circle', 'icon icon--sm')} No account or install</li>
        <li>${icon('check-circle', 'icon icon--sm')} Free to use</li>
      </ul>
    </div>
    <div class="hero-visual" aria-hidden="true">
      <div class="flow-card">
        <div class="flow-float">${icon('shield-check', 'icon icon--sm')} 0 bytes uploaded</div>
        <div class="flow-card-top">
          <span class="flow-dots"><span></span><span></span><span></span></span>
          <span class="flow-status">${icon('lock', 'icon icon--sm')} Local session</span>
        </div>
        <div class="flow-stage">
          <div class="flow-file">
            <span class="flow-file-icon accent-blue">${icon('video', 'icon icon--sm')}</span>
            <span class="flow-file-info"><strong>presentation.mp4</strong><span>48.2 MB · on this device</span></span>
            <span class="flow-file-check">${icon('check-circle', 'icon icon--sm')}</span>
          </div>
          <div class="flow-connector">${icon('arrow-right', 'icon icon--sm')} convert in browser</div>
          <div class="flow-file">
            <span class="flow-file-icon accent-green">${icon('music', 'icon icon--sm')}</span>
            <span class="flow-file-info"><strong>presentation.mp3</strong><span>5.5 MB · ready to download</span></span>
            <span class="flow-file-check">${icon('check-circle', 'icon icon--sm')}</span>
          </div>
        </div>
        <div class="flow-foot">
          <span>${icon('shield-check', 'icon icon--sm')} Processed locally</span>
          <span>${icon('zap', 'icon icon--sm')} No upload queue</span>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section section--tight" id="tools" aria-labelledby="tools-title">
  <div class="container">
    <div class="section-head section-head--center">
      <span class="eyebrow">Tool library</span>
      <h2 id="tools-title">Popular converters</h2>
      <p>Five focused tools that do one job well. Search or filter by category to find the right converter.</p>
    </div>
    <div class="tool-toolbar">
      <div class="filter-chips" role="group" aria-label="Filter tools by category">
        ${filterChips}
      </div>
      <p class="tool-count" data-tool-count aria-live="polite">Showing ${TOOLS.length} of ${TOOLS.length} tools</p>
    </div>
    <div class="tool-grid" data-tool-grid>
        ${cards}
    </div>
    <div class="search-empty" data-search-empty hidden>
      <span class="icon-tile accent-blue">${icon('search')}</span>
      <h3>No tools match your search</h3>
      <p>Try a format like “MP4”, “PDF”, or “WebP”, or clear the filters to see all five converters.</p>
      <button type="button" class="btn btn-secondary" data-search-clear>Clear search and filters</button>
    </div>
  </div>
</section>

<section class="section section--soft" id="how-it-works" aria-labelledby="how-title">
  <div class="container">
    <div class="section-head section-head--center">
      <span class="eyebrow">How it works</span>
      <h2 id="how-title">Three steps from file to finished download</h2>
      <p>No tutorials needed. Every converter follows the same simple flow.</p>
    </div>
    <ol class="steps-grid">
      <li class="step-card">
        <span class="step-number" aria-hidden="true">01</span>
        <span class="icon-tile accent-blue">${icon('layers')}</span>
        <h3>Pick a converter</h3>
        <p>Choose the tool that matches your file: video to audio, PDF to text, text to PDF, WAV to MP3, or image to WebP.</p>
      </li>
      <li class="step-card">
        <span class="step-number" aria-hidden="true">02</span>
        <span class="icon-tile accent-violet">${icon('upload')}</span>
        <h3>Add your file</h3>
        <p>Drag and drop or browse. The file is read inside this browser tab, never uploaded, and large files get a memory warning.</p>
      </li>
      <li class="step-card">
        <span class="step-number" aria-hidden="true">03</span>
        <span class="icon-tile accent-green">${icon('download')}</span>
        <h3>Convert and download</h3>
        <p>Follow progress, cancel if needed, then download the result. Convert another file without refreshing the page.</p>
      </li>
    </ol>
  </div>
</section>

<section class="section" id="privacy" aria-labelledby="privacy-title">
  <div class="container">
    <div class="privacy-panel">
      <div class="privacy-copy">
        <span class="eyebrow">${icon('shield-check', 'icon icon--sm')} Private by design</span>
        <h2 id="privacy-title">Browser-based processing, not cloud uploads</h2>
        <p>Unlike cloud converters, FileFlow Tools does not upload your video, PDF, recording, or image to a server. Each tool runs inside your browser using WebAssembly, Canvas, and JavaScript.</p>
        <p>That means no account, no upload queue, and no copy of your file stored in the cloud. The trade-off is speed: your device does the work, so conversion time depends on your processor, available memory, and file size. Very large files may not fit on older phones or tablets.</p>
        <ul class="privacy-list">
          <li>${icon('check', 'icon icon--sm')} <span>Your files, filenames, and extracted text stay on your device.</span></li>
          <li>${icon('check', 'icon icon--sm')} <span>No account, email address, or sign-up required.</span></li>
          <li>${icon('check', 'icon icon--sm')} <span>Real progress updates, cancel buttons, and clear error messages.</span></li>
          <li>${icon('check', 'icon icon--sm')} <span>Conversion engines load only on the pages that need them.</span></li>
        </ul>
      </div>
      <div class="privacy-visual" aria-hidden="true">
        <div class="privacy-visual-head">
          <span>This browser session</span>
          <strong>0 bytes uploaded</strong>
        </div>
        <div class="privacy-row">
          ${icon('video', 'icon icon--sm')}
          <span>presentation.mp4 → presentation.mp3</span>
          <small>${icon('lock', 'icon icon--sm')} Local</small>
        </div>
        <div class="privacy-row">
          ${icon('file-text', 'icon icon--sm')}
          <span>quarterly-report.pdf → quarterly-report.txt</span>
          <small>${icon('lock', 'icon icon--sm')} Local</small>
        </div>
        <div class="privacy-row">
          ${icon('image', 'icon icon--sm')}
          <span>hero-photo.png → hero-photo.webp</span>
          <small>${icon('lock', 'icon icon--sm')} Local</small>
        </div>
        <div class="privacy-row">
          ${icon('music', 'icon icon--sm')}
          <span>interview.wav → interview.mp3</span>
          <small>${icon('lock', 'icon icon--sm')} Local</small>
        </div>
      </div>
    </div>
  </div>
</section>

<section class="section section--tight" id="faq" aria-labelledby="faq-title">
  <div class="container">
    <div class="faq-layout">
      <div class="section-head">
        <span class="eyebrow">FAQ</span>
        <h2 id="faq-title">Questions, answered</h2>
        <p>Everything you might want to know before converting your first file. Still stuck? <a href="{{base}}contact/">Contact us</a>.</p>
      </div>
      ${renderFaqList(HOME_FAQS, ctx)}
    </div>
  </div>
</section>

<section class="section section--tight" aria-label="Get started">
  <div class="container">
    <div class="cta-band">
      <div>
        <h2>Ready to convert your first file?</h2>
        <p>Free, private, and no sign-up required. Pick a tool and your file never leaves your device.</p>
      </div>
      <div class="cta-actions">
        <a class="btn btn-primary btn-lg" href="#tools">Browse all tools ${icon('arrow-right', 'icon icon--sm')}</a>
        <a class="btn btn-secondary btn-lg" href="{{base}}guides/">${icon('book-open', 'icon icon--sm')} Read the guides</a>
      </div>
    </div>
  </div>
</section>`;

  return {
    file: 'index.html',
    path: '',
    pageId: 'home',
    entry: 'home',
    title: 'FileFlow Tools – Free Online File Converter, No Upload',
    ogTitle: 'Free Online File Converter – FileFlow Tools',
    description:
      'Convert MP4 to MP3, extract text from PDFs, compress WAV to MP3, turn TXT into PDF, and convert images to WebP — free, private, and directly in your browser.',
    body,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: 'FileFlow Tools',
        url: ctx.canonical(''),
        description:
          'Free browser-based file converters for video, audio, PDFs, and images. Files are processed locally and never uploaded.',
        inLanguage: 'en',
      },
      {
        '@context': 'https://schema.org',
        '@type': 'WebApplication',
        name: 'FileFlow Tools',
        url: ctx.canonical(''),
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any modern web browser',
        browserRequirements: 'Requires JavaScript and WebAssembly',
        offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        featureList: TOOLS.map((tool) => tool.name),
      },
      faqJsonLd(HOME_FAQS),
    ],
  };
}

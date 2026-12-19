import { TOOLS } from '../data/tools.mjs';
import { TOOL_CONTENT } from '../content/tools.mjs';
import { icon } from '../site/icons.mjs';
import {
  breadcrumbJsonLd,
  faqJsonLd,
  renderBreadcrumbs,
  renderFaqList,
  renderRelatedTools,
  stripHtml,
} from './templates.mjs';
import {
  renderMp4Workspace,
  renderPdfWorkspace,
  renderTxtWorkspace,
  renderWavWorkspace,
  renderWebpWorkspace,
} from './workspaces.mjs';

const WORKSPACES = {
  'mp4-to-mp3': renderMp4Workspace,
  'pdf-to-text': renderPdfWorkspace,
  'wav-to-mp3': renderWavWorkspace,
  'txt-to-pdf': renderTxtWorkspace,
  'image-to-webp': renderWebpWorkspace,
};

const PRIVACY_NOTES = {
  'mp4-to-mp3':
    'Your MP4 is converted by FFmpeg.wasm inside this tab. The video, its filename, and the MP3 are never uploaded; only the page and engine files are downloaded from this site.',
  'pdf-to-text':
    'Your PDF is read by Mozilla PDF.js inside this tab. The document, its filename, and the extracted text are never uploaded or sent anywhere.',
  'wav-to-mp3':
    'Your WAV is converted by FFmpeg.wasm inside this tab. The recording, its filename, and the MP3 are never uploaded; only the page and engine files are downloaded from this site.',
  'txt-to-pdf':
    'Your TXT file and pasted text are handled inside this tab by pdf-lib in a Web Worker. Nothing is uploaded, and no copy of your document is stored anywhere.',
  'image-to-webp':
    'Your image is decoded, previewed, and converted to WebP inside this tab. The original, its filename, and the output are never uploaded.',
};

function renderSteps(steps) {
  return `<ol class="steps-list">${steps
    .map((step) => `<li><strong>${step.title}</strong> ${step.text}</li>`)
    .join('\n      ')}</ol>`;
}

export function buildConverterPages(ctx) {
  return TOOLS.map((tool) => {
    const content = TOOL_CONTENT[tool.slug];
    const path = `${tool.slug}/`;
    const workspaceHtml = WORKSPACES[tool.slug]();
    const requiresWasm = tool.slug === 'mp4-to-mp3' || tool.slug === 'wav-to-mp3';

    const body = `
<section class="page-shell">
  <div class="container">
    ${renderBreadcrumbs(
      [
        { name: 'Home', path: '' },
        { name: tool.shortName },
      ],
      ctx,
    )}
    <header class="page-head">
      <span class="icon-tile accent-${tool.accent}">${icon(tool.icon)}</span>
      <div>
        <span class="eyebrow">${tool.categoryLabel} converter</span>
        <h1>${tool.name}</h1>
        <p class="lead">${content.lead}</p>
        <ul class="trust-chips">
          <li>${icon('shield-check', 'icon icon--sm')} 100% local processing</li>
          <li>${icon('lock', 'icon icon--sm')} No sign-up</li>
          <li>${icon('zap', 'icon icon--sm')} Free to use</li>
        </ul>
      </div>
    </header>

    <div class="tool-workspace">
      ${workspaceHtml}
    </div>
    <div class="privacy-strip">
      ${icon('shield-check', 'icon icon--sm')}
      <p><strong>Private by design.</strong> ${PRIVACY_NOTES[tool.slug]} Read our <a href="{{base}}privacy-policy/">privacy policy</a>.</p>
    </div>

    <div class="converter-content">
      <section class="content-block content-narrow" id="how-to">
        <h2>${content.howToTitle}</h2>
        ${renderSteps(content.steps)}
      </section>

      ${content.bodyHtml}

      <section class="content-block faq-block" id="faq">
        <h2>Frequently asked questions</h2>
        ${renderFaqList(content.faqs, ctx)}
      </section>

      ${renderRelatedTools(tool, ctx)}
    </div>
  </div>
</section>`;

    return {
      file: `${tool.slug}/index.html`,
      path,
      pageId: 'converter',
      toolSlug: tool.slug,
      entry: tool.slug,
      title: tool.title,
      description: tool.metaDescription,
      body,
      jsonLd: [
        {
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: tool.name,
          url: ctx.canonical(path),
          description: tool.metaDescription,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Any modern web browser',
          browserRequirements: requiresWasm ? 'Requires JavaScript and WebAssembly' : 'Requires JavaScript',
          isPartOf: { '@type': 'WebSite', name: 'FileFlow Tools', url: ctx.canonical('') },
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        },
        {
          '@context': 'https://schema.org',
          '@type': 'HowTo',
          name: content.howToTitle,
          step: content.steps.map((step, index) => ({
            '@type': 'HowToStep',
            position: index + 1,
            name: stripHtml(step.title),
            text: stripHtml(step.text),
          })),
        },
        breadcrumbJsonLd(
          [
            { name: 'Home', path: '' },
            { name: tool.shortName, path },
          ],
          ctx,
        ),
        faqJsonLd(content.faqs),
      ],
    };
  });
}

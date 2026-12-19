import { GUIDES, getGuide, getRelatedGuides } from '../data/guides.mjs';
import { getTool } from '../data/tools.mjs';
import { icon } from '../site/icons.mjs';
import {
  breadcrumbJsonLd,
  renderAdRegion,
  renderBreadcrumbs,
  stripHtml,
} from './templates.mjs';

const CTA_LABELS = {
  'how-to-convert-mp4-to-mp3': 'Convert MP4 to MP3',
  'how-to-extract-text-from-a-pdf': 'Extract PDF text',
  'how-mp3-bitrate-affects-file-size': 'Try MP4 to MP3',
  'why-some-pdfs-have-no-selectable-text': 'Open PDF to Text',
  'how-to-convert-wav-to-mp3': 'Convert WAV to MP3',
  'how-webp-image-quality-affects-file-size': 'Convert image to WebP',
};

function readingMinutes(guide) {
  const words = stripHtml(guide.body).split(/\s+/).filter(Boolean).length;
  return Math.max(3, Math.round(words / 210));
}

function formatDate(isoDate) {
  const date = new Date(`${isoDate}T00:00:00Z`);
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}

function guideCard(guide, ctx, headingTag = 'h2') {
  return `<article class="guide-card accent-${guide.accent}">
  <div class="guide-card-top">
    <span class="icon-tile">${icon(guide.icon)}</span>
    <span class="badge badge--accent">${guide.category}</span>
  </div>
  <${headingTag}><a href="${ctx.href(`guides/${guide.slug}/`)}">${guide.title}</a></${headingTag}>
  <p>${guide.excerpt}</p>
  <div class="guide-card-foot">
    <span>${readingMinutes(guide)} min read</span>
    <a class="card-cta" href="${ctx.href(`guides/${guide.slug}/`)}" aria-label="Read ${guide.title}">Read guide ${icon('arrow-right', 'icon icon--sm')}</a>
  </div>
</article>`;
}

function buildGuidesIndex(ctx) {
  const body = `
<section class="page-shell">
  <div class="container">
    ${renderBreadcrumbs(
      [
        { name: 'Home', path: '' },
        { name: 'Guides' },
      ],
      ctx,
    )}
    <header class="info-header">
      <span class="eyebrow">${icon('book-open', 'icon icon--sm')} FileFlow Guides</span>
      <h1>Practical guides for converting and compressing files</h1>
      <p class="lead">Straightforward explanations, worked examples, and troubleshooting for audio, PDFs, and images — written to help you choose the right settings and understand what happens to your files.</p>
    </header>
    <div class="guide-grid">
      ${GUIDES.map((guide) => guideCard(guide, ctx)).join('\n      ')}
    </div>
    <div class="callout callout--tip guides-note">
      <p><strong>New to FileFlow Tools?</strong> Every guide links to a free converter that runs entirely in your browser. No account, no upload, no software to install. <a href="{{base}}#tools">Browse all converters</a>.</p>
    </div>
  </div>
</section>`;

  return {
    file: 'guides/index.html',
    path: 'guides/',
    pageId: 'guides',
    entry: 'info',
    title: 'FileFlow Guides – File Conversion, Compression & Troubleshooting Tips',
    description:
      'Practical guides for converting MP4 to MP3, extracting PDF text, understanding MP3 bitrates, handling scanned PDFs, converting WAV files, and choosing WebP quality.',
    body,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: 'FileFlow Guides',
        url: ctx.canonical('guides/'),
        description:
          'Original guides about browser-based file conversion, audio bitrates, PDF text extraction, and WebP image compression.',
        hasPart: GUIDES.map((guide) => ({
          '@type': 'Article',
          headline: guide.title,
          url: ctx.canonical(`guides/${guide.slug}/`),
          datePublished: guide.published,
          dateModified: guide.updated,
        })),
      },
      breadcrumbJsonLd(
        [
          { name: 'Home', path: '' },
          { name: 'Guides', path: 'guides/' },
        ],
        ctx,
      ),
    ],
  };
}

function buildGuidePage(guide, ctx) {
  const tool = getTool(guide.toolSlug);
  const path = `guides/${guide.slug}/`;
  const related = getRelatedGuides(guide.slug, 3);
  const minutes = readingMinutes(guide);
  const toc = Array.from(guide.body.matchAll(/<h2 id="([^"]+)">([\s\S]*?)<\/h2>/g)).map((match) => ({
    id: match[1],
    title: stripHtml(match[2]),
  }));
  const ctaLabel = CTA_LABELS[guide.slug] || `Open ${tool.shortName}`;

  const body = `
<section class="article-shell">
  <div class="container">
    <div class="article-layout">
      <article class="article-main">
        ${renderBreadcrumbs(
          [
            { name: 'Home', path: '' },
            { name: 'Guides', path: 'guides/' },
            { name: guide.navTitle || guide.title },
          ],
          ctx,
        )}
        <header class="article-header">
          <span class="eyebrow">${icon(guide.icon, 'icon icon--sm')} ${guide.category} guide</span>
          <h1>${guide.title}</h1>
          <div class="article-meta">
            <span class="badge badge--accent accent-${guide.accent}">${guide.category}</span>
            <span>${icon('clock', 'icon icon--sm')} ${minutes} min read</span>
            <span>Updated <time datetime="${guide.updated}">${formatDate(guide.updated)}</time></span>
          </div>
          <p class="article-lead">${guide.excerpt}</p>
        </header>

        <div class="prose">
          ${guide.body}
        </div>

        ${renderAdRegion('guide-footer')}

        <div class="article-cta">
          <div>
            <h2>Try it in your browser</h2>
            <p>${tool.cardDescription} Free, private, and no sign-up required.</p>
          </div>
          <a class="btn btn-primary btn-lg" href="${ctx.href(`${tool.slug}/`)}">${icon(tool.icon, 'icon icon--sm')} ${ctaLabel} ${icon('arrow-right', 'icon icon--sm')}</a>
        </div>

        <footer class="article-footer">
          <h2>Related guides</h2>
          <div class="related-guides">
            ${related
              .map(
                (item) =>
                  `<a class="related-guide-link" href="${ctx.href(`guides/${item.slug}/`)}"><span>${item.title}</span>${icon('arrow-right', 'icon icon--sm')}</a>`,
              )
              .join('\n            ')}
          </div>
        </footer>
      </article>

      <aside class="article-aside" aria-label="Guide tools and contents">
        ${
          toc.length > 0
            ? `<nav class="toc-card" aria-labelledby="toc-title">
          <h2 id="toc-title">In this guide</h2>
          <ol>
            ${toc.map((item) => `<li><a href="#${item.id}">${item.title}</a></li>`).join('\n            ')}
          </ol>
        </nav>`
            : ''
        }
        <div class="aside-cta">
          <strong>${tool.name}</strong>
          <p>${tool.cardDescription}</p>
          <a class="btn btn-primary btn-sm btn-block" href="${ctx.href(`${tool.slug}/`)}">Open converter ${icon('arrow-right', 'icon icon--sm')}</a>
        </div>
      </aside>
    </div>
  </div>
</section>`;

  return {
    file: `guides/${guide.slug}/index.html`,
    path,
    pageId: 'guide',
    entry: 'info',
    title: `${guide.title} | FileFlow Tools`,
    description: guide.description,
    ogType: 'article',
    published: guide.published,
    updated: guide.updated,
    articleSection: guide.category,
    body,
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: guide.title,
        description: guide.description,
        datePublished: guide.published,
        dateModified: guide.updated,
        inLanguage: 'en',
        articleSection: guide.category,
        author: { '@type': 'Organization', name: 'FileFlow Tools', url: ctx.canonical('about/') },
        publisher: {
          '@type': 'Organization',
          name: 'FileFlow Tools',
          logo: { '@type': 'ImageObject', url: `${ctx.siteUrl}${ctx.href('favicon.svg')}` },
        },
        mainEntityOfPage: { '@type': 'WebPage', '@id': ctx.canonical(path) },
        image: `${ctx.siteUrl}${ctx.href('og-image.png')}`,
      },
      breadcrumbJsonLd(
        [
          { name: 'Home', path: '' },
          { name: 'Guides', path: 'guides/' },
          { name: guide.navTitle || guide.title, path },
        ],
        ctx,
      ),
    ],
  };
}

export function buildGuidePages(ctx) {
  return [buildGuidesIndex(ctx), ...GUIDES.map((guide) => buildGuidePage(guide, ctx))];
}

export { getGuide };

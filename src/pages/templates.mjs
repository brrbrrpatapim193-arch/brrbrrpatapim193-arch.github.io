import { icon, logoMark } from '../site/icons.mjs';
import { NAV_GROUPS, TOOLS, getRelatedTools, getTool } from '../data/tools.mjs';
import { GUIDES } from '../data/guides.mjs';
import { isAdEligible, isValidPublisherId } from '../config/ads-core.mjs';

export function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function stripHtml(html = '') {
  return String(html)
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

export function applyTokens(html, ctx) {
  return String(html)
    .replaceAll('{{base}}', ctx.basePath)
    .replaceAll('{{siteUrl}}', ctx.siteUrl)
    .replaceAll('{{siteName}}', 'FileFlow Tools')
    .replaceAll('{{contactEmail}}', ctx.contactEmail)
    .replaceAll('{{contactEmailHref}}', `mailto:${ctx.contactEmail}`)
    .replaceAll('{{effectiveDate}}', ctx.effectiveDate)
    .replaceAll('{{year}}', String(new Date().getFullYear()));
}

function jsonLdScript(data) {
  const safe = JSON.stringify(data).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">${safe}</script>`;
}

export function breadcrumbJsonLd(items, ctx) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      ...(item.path !== undefined ? { item: ctx.canonical(item.path) } : {}),
    })),
  };
}

export function faqJsonLd(faqs) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: stripHtml(faq.question),
      acceptedAnswer: {
        '@type': 'Answer',
        text: stripHtml(faq.answer),
      },
    })),
  };
}

// Content pages carry the official AdSense loader (site verification and
// Google Auto ads): homepage, converter pages, guides index and guide articles.
// Utility pages (About, Contact, legal, licenses, 404) never load it.
const ADSENSE_LOADER_PAGES = new Set(['home', 'converter', 'guides', 'guide']);

function adsenseHead(page, ctx) {
  const ads = ctx.adsConfig;
  if (!ads.enabled || !isValidPublisherId(ads.client)) return '';
  // The loader runs on content pages, plus any page explicitly made eligible
  // for ad units through VITE_ADS_ELIGIBLE_PAGES.
  if (!ADSENSE_LOADER_PAGES.has(page.pageId) && !isAdEligible(ads, page.pageId)) return '';
  const client = ads.client.trim();
  return `
  <meta name="google-adsense-account" content="${escapeHtml(client)}">
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${encodeURIComponent(client)}" crossorigin="anonymous"></script>`;
}

function renderHead(page, ctx) {
  const canonicalUrl = page.canonical === false ? '' : ctx.canonical(page.path);
  const ogImage = `${ctx.siteUrl}${ctx.href('og-image.png')}`;
  const robots = page.robots || 'index,follow,max-image-preview:large';
  const jsonLdItems = (typeof page.jsonLd === 'function' ? page.jsonLd(ctx) : page.jsonLd || []).filter(Boolean);
  const extraHead = page.extraHead || '';
  const articleMeta =
    page.ogType === 'article'
      ? `
  <meta property="article:published_time" content="${escapeHtml(page.published || '')}">
  <meta property="article:modified_time" content="${escapeHtml(page.updated || page.published || '')}">
  <meta property="article:section" content="${escapeHtml(page.articleSection || 'Guides')}">`
      : '';

  return `<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(page.title)}</title>
  <meta name="description" content="${escapeHtml(page.description)}">
  ${canonicalUrl ? `<link rel="canonical" href="${escapeHtml(canonicalUrl)}">` : ''}
  <meta name="robots" content="${escapeHtml(robots)}">
  <meta name="theme-color" content="#f5f8fd">
  <meta name="color-scheme" content="light dark">
  <meta property="og:site_name" content="FileFlow Tools">
  <meta property="og:type" content="${escapeHtml(page.ogType || 'website')}">
  <meta property="og:title" content="${escapeHtml(page.ogTitle || page.title)}">
  <meta property="og:description" content="${escapeHtml(page.description)}">
  ${canonicalUrl ? `<meta property="og:url" content="${escapeHtml(canonicalUrl)}">` : ''}
  <meta property="og:image" content="${escapeHtml(ogImage)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="FileFlow Tools – free browser-based file converters">
  <meta property="og:locale" content="en_US">${articleMeta}
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(page.ogTitle || page.title)}">
  <meta name="twitter:description" content="${escapeHtml(page.description)}">
  <meta name="twitter:image" content="${escapeHtml(ogImage)}">
  <link rel="icon" href="${ctx.href('favicon.svg')}" type="image/svg+xml">
  <link rel="apple-touch-icon" href="${ctx.href('apple-touch-icon.png')}">
  <script>
    (function () {
      try {
        var saved = localStorage.getItem('ff-theme');
        var theme = saved === 'dark' || saved === 'light' ? saved : (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        document.documentElement.dataset.theme = theme;
      } catch (error) {}
    })();
  </script>
  <link rel="stylesheet" href="/src/styles/main.css">${adsenseHead(page, ctx)}${extraHead}
  ${jsonLdItems.map(jsonLdScript).join('\n  ')}
</head>`;
}

export function renderHeader(ctx, page = {}) {
  const currentTool = page.toolSlug || '';
  const guidesCurrent = page.pageId === 'guides' || page.pageId === 'guide';

  const groups = NAV_GROUPS.map((group) => {
    const items = group.tools
      .map((slug) => {
        const tool = getTool(slug);
        const current = currentTool === slug ? ' aria-current="page"' : '';
        return `<li><a href="${ctx.href(`${tool.slug}/`)}"${current}><span class="icon-tile accent-${tool.accent}">${icon(tool.icon)}</span><span><strong>${tool.shortName}</strong><small>${tool.cardDescription}</small></span></a></li>`;
      })
      .join('');
    return `<li class="has-dropdown">
          <button class="nav-link nav-dropdown-toggle" type="button" aria-expanded="false" aria-controls="nav-menu-${group.key}">${group.label}${icon('chevron-down', 'icon icon--sm')}</button>
          <ul class="nav-dropdown" id="nav-menu-${group.key}">${items}</ul>
        </li>`;
  }).join('\n        ');

  return `<header class="site-header" data-site-header>
  <div class="container header-inner">
    <a class="brand" href="${ctx.basePath}" aria-label="FileFlow Tools home">${logoMark()}<span class="brand-text">FileFlow <span>Tools</span></span></a>
    <button class="nav-toggle" type="button" data-nav-toggle aria-expanded="false" aria-controls="site-nav" aria-label="Open navigation menu">
      <span class="nav-toggle-open">${icon('menu')}</span>
      <span class="nav-toggle-close">${icon('x')}</span>
    </button>
    <nav class="site-nav" id="site-nav" data-site-nav aria-label="Primary navigation">
      <ul class="nav-list">
        <li><a class="nav-link" href="${ctx.basePath}#tools">All Tools</a></li>
        ${groups}
        <li><a class="nav-link" href="${ctx.href('guides/')}"${guidesCurrent ? ' aria-current="page"' : ''}>Guides</a></li>
      </ul>
      <div class="nav-actions">
        <button class="theme-toggle" type="button" data-theme-toggle aria-label="Switch to dark theme" aria-pressed="false" title="Switch to dark theme">
          ${icon('sun', 'icon theme-icon theme-icon-sun')}
          ${icon('moon', 'icon theme-icon theme-icon-moon')}
        </button>
      </div>
    </nav>
  </div>
</header>`;
}

export function renderFooter(ctx) {
  const toolLinks = TOOLS.map((tool) => `<li><a href="${ctx.href(`${tool.slug}/`)}">${tool.shortName}</a></li>`).join('');
  const guideLinks = GUIDES.map(
    (guide) => `<li><a href="${ctx.href(`guides/${guide.slug}/`)}">${escapeHtml(guide.navTitle || guide.title)}</a></li>`,
  ).join('');

  return `<footer class="site-footer">
  <div class="container footer-grid">
    <div class="footer-brand">
      <a class="brand" href="${ctx.basePath}" aria-label="FileFlow Tools home">${logoMark()}<span class="brand-text">FileFlow <span>Tools</span></span></a>
      <p>Fast, private file converters that run entirely in your browser. No accounts, no uploads, no waiting in a queue.</p>
      <span class="footer-badge">${icon('shield-check', 'icon icon--sm')} Files stay on your device</span>
    </div>
    <nav class="footer-col" aria-labelledby="footer-converters">
      <h2 class="footer-heading" id="footer-converters">Converters</h2>
      <ul>${toolLinks}<li><a href="${ctx.basePath}#tools">All tools</a></li></ul>
    </nav>
    <nav class="footer-col" aria-labelledby="footer-guides">
      <h2 class="footer-heading" id="footer-guides">Guides</h2>
      <ul>${guideLinks}<li><a href="${ctx.href('guides/')}">All guides</a></li></ul>
    </nav>
    <nav class="footer-col" aria-labelledby="footer-company">
      <h2 class="footer-heading" id="footer-company">Company</h2>
      <ul>
        <li><a href="${ctx.href('about/')}">About</a></li>
        <li><a href="${ctx.href('contact/')}">Contact</a></li>
        <li><a href="${ctx.href('privacy-policy/')}">Privacy Policy</a></li>
        <li><a href="${ctx.href('terms/')}">Terms of Use</a></li>
        <li><a href="${ctx.href('licenses/')}">Licenses</a></li>
      </ul>
    </nav>
  </div>
  <div class="container footer-bottom">
    <p>&copy; <span data-current-year>${new Date().getFullYear()}</span> FileFlow Tools. Free browser-based file conversion.</p>
    <p>No uploads. No accounts. No tracking by default.</p>
  </div>
</footer>`;
}

export function renderBreadcrumbs(items, ctx) {
  const list = items
    .map((item, index) => {
      const isLast = index === items.length - 1;
      const sep = index > 0 ? '<span class="crumb-sep" aria-hidden="true">/</span>' : '';
      if (isLast) {
        return `<li>${sep}<span aria-current="page">${escapeHtml(item.name)}</span></li>`;
      }
      return `<li>${sep}<a href="${ctx.href(item.path)}">${escapeHtml(item.name)}</a></li>`;
    })
    .join('');
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${list}</ol></nav>`;
}

export function renderToolCard(tool, ctx, options = {}) {
  const heading = options.headingTag || 'h3';
  return `<article class="tool-card accent-${tool.accent}" data-tool-card data-category="${tool.category}" data-search="${escapeHtml(`${tool.name} ${tool.shortName} ${tool.input} ${tool.output} ${tool.categoryLabel} ${tool.cardDescription} ${tool.searchTerms}`)}">
  <a class="tool-card-link" href="${ctx.href(`${tool.slug}/`)}" aria-label="Open ${escapeHtml(tool.name)}">
    <div class="tool-card-top">
      <span class="icon-tile">${icon(tool.icon)}</span>
      <span class="badge badge--accent">${tool.categoryLabel}</span>
    </div>
    <${heading}>${escapeHtml(tool.name)}</${heading}>
    <p>${escapeHtml(tool.cardDescription)}</p>
    <div class="tool-card-foot">
      <span class="format-flow"><span>${escapeHtml(tool.input)}</span>${icon('arrow-right', 'icon icon--sm')}<span>${escapeHtml(tool.output)}</span></span>
      <span class="card-cta">Open converter ${icon('arrow-right', 'icon icon--sm')}</span>
    </div>
  </a>
</article>`;
}

export function renderFaqList(faqs, ctx) {
  return `<div class="faq-list">${faqs
    .map(
      (faq, index) => `<details class="faq-item"${index === 0 ? ' open' : ''}>
  <summary><span>${applyTokens(faq.question, ctx)}</span><span class="faq-chevron">${icon('chevron-down', 'icon icon--sm')}</span></summary>
  <div class="faq-answer">${applyTokens(faq.answer, ctx)}</div>
</details>`,
    )
    .join('\n')}</div>`;
}

export function renderRelatedTools(tool, ctx) {
  const related = getRelatedTools(tool.slug, 3);
  return `<section class="content-block related-section" aria-labelledby="related-tools-title">
  <h2 id="related-tools-title">Related tools</h2>
  <p>More free converters that run privately in your browser.</p>
  <div class="tool-grid">
    ${related.map((item) => renderToolCard(item, ctx)).join('\n    ')}
  </div>
</section>`;
}

export function renderAdRegion(slotKey) {
  return `<div class="ad-region"><div data-ad-slot="${escapeHtml(slotKey)}" hidden></div></div>`;
}

export function renderLayout(page, ctx) {
  const bodyAttrs = [`data-page="${escapeHtml(page.pageId)}"`];
  if (page.toolSlug) bodyAttrs.push(`data-tool="${escapeHtml(page.toolSlug)}"`);
  const mainHtml = applyTokens(page.body, ctx);

  return `<!doctype html>
<html lang="en" data-theme="light">
${renderHead(page, ctx)}
<body ${bodyAttrs.join(' ')}>
  <a class="skip-link" href="#main">Skip to main content</a>
  ${renderHeader(ctx, page)}
  <main id="main">
${mainHtml}
  </main>
  ${renderFooter(ctx)}
  <div id="sr-announcer" class="sr-only" aria-live="polite" aria-atomic="true"></div>
  <script type="module" src="/src/entries/${page.entry}.ts"></script>
</body>
</html>
`;
}

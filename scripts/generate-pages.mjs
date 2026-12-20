import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDotEnv } from './load-env.mjs';

loadDotEnv();

const { buildPages } = await import('../src/pages/registry.mjs');
const { renderLayout } = await import('../src/pages/templates.mjs');
const { buildAdsConfig, isValidPublisherId, normalizeSlotId, publisherIdForAdsTxt } = await import(
  '../src/config/ads-core.mjs'
);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');
const generatedDir = path.join(root, 'src', 'generated');
const entriesPath = path.join(generatedDir, 'entries.json');

function normalizeBase(raw) {
  let value = String(raw || '/fileflow-tools/').trim();
  if (!value) value = '/';
  if (!value.startsWith('/')) value = `/${value}`;
  if (!value.endsWith('/')) value = `${value}/`;
  return value.replace(/\/{2,}/g, '/');
}

function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

const basePath = normalizeBase(process.env.BASE_PATH || '/fileflow-tools/');
const rawSiteUrl = (process.env.SITE_URL || '').trim();
const siteUrl = (rawSiteUrl || 'https://fileflow-tools.example').replace(/\/+$/, '');
const contactEmail = (
  process.env.CONTACT_EMAIL ||
  process.env.VITE_CONTACT_EMAIL ||
  'hello@fileflowtools.example'
).trim();
const effectiveDate = (process.env.EFFECTIVE_DATE || 'December 19, 2026').trim();
const adsConfig = buildAdsConfig(process.env);

if (!rawSiteUrl) {
  console.warn(
    '[fileflow] SITE_URL is not set. Canonical URLs, Open Graph URLs, robots.txt, and sitemap.xml are using the placeholder https://fileflow-tools.example. Set SITE_URL to your production origin before publishing.',
  );
}
if (!/^https?:\/\//i.test(siteUrl)) {
  console.warn(`[fileflow] SITE_URL "${siteUrl}" does not start with http:// or https://. Check your build environment.`);
}
if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail) || /\.example$/i.test(contactEmail)) {
  console.warn(
    `[fileflow] CONTACT_EMAIL is "${contactEmail}" (a placeholder or invalid address). Set CONTACT_EMAIL to a real address before publishing.`,
  );
}
if (adsConfig.enabled && !isValidPublisherId(adsConfig.client)) {
  console.warn('[fileflow] VITE_ADS_ENABLED=true but VITE_ADSENSE_CLIENT is missing or invalid. No ads will be served.');
} else if (adsConfig.enabled) {
  const hasSlot = Object.values(adsConfig.slots).some((slot) => Boolean(normalizeSlotId(slot)));
  if (!hasSlot) {
    console.log(
      '[fileflow] AdSense loader enabled on the homepage and guide articles; no slot ID configured yet, so no ad units will render.',
    );
  }
}

const ctx = {
  basePath,
  siteUrl,
  contactEmail,
  effectiveDate,
  adsConfig,
  href(pathname = '') {
    return `${basePath}${String(pathname).replace(/^\/+/, '')}`;
  },
  canonical(pathname = '') {
    return `${siteUrl}${basePath}${String(pathname).replace(/^\/+/, '')}`;
  },
};

const pages = buildPages(ctx).map((page) => ({
  ...page,
  html: renderLayout(page, ctx),
}));

fs.mkdirSync(generatedDir, { recursive: true });
fs.mkdirSync(publicDir, { recursive: true });

// Remove generated HTML files that are no longer part of the page list.
let previousEntries = [];
try {
  previousEntries = JSON.parse(fs.readFileSync(entriesPath, 'utf8'));
} catch {
  previousEntries = [];
}
const nextEntrySet = new Set(pages.map((page) => page.file));
for (const oldFile of previousEntries) {
  if (nextEntrySet.has(oldFile)) continue;
  const oldPath = path.resolve(root, oldFile);
  if (!oldPath.startsWith(root + path.sep)) continue;
  if (fs.existsSync(oldPath)) {
    fs.rmSync(oldPath, { force: true });
    const dir = path.dirname(oldPath);
    if (dir !== root && dir.startsWith(root + path.sep)) {
      try {
        if (fs.readdirSync(dir).length === 0) fs.rmdirSync(dir);
      } catch {
        // Ignore cleanup issues for stale directories.
      }
    }
  }
}

for (const page of pages) {
  const outputPath = path.join(root, page.file);
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, page.html, 'utf8');
}

const entries = pages.map((page) => page.file);
fs.writeFileSync(entriesPath, `${JSON.stringify(entries, null, 2)}\n`, 'utf8');

// sitemap.xml (404 excluded because canonical is false)
const today = new Date().toISOString().slice(0, 10);
const sitemapPages = pages.filter((page) => page.canonical !== false);
const priorityFor = (page) => {
  if (page.path === '') return '1.0';
  if (page.pageId === 'converter') return '0.9';
  if (page.pageId === 'guides') return '0.8';
  if (page.pageId === 'guide') return '0.7';
  if (['about', 'contact'].includes(page.pageId)) return '0.5';
  return '0.3';
};
const changefreqFor = (page) => {
  if (page.path === '' || page.pageId === 'converter' || page.pageId === 'guides') return 'monthly';
  return 'yearly';
};
const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapPages
  .map(
    (page) => `  <url>
    <loc>${escapeXml(ctx.canonical(page.path))}</loc>
    <lastmod>${escapeXml(page.updated || page.published || today)}</lastmod>
    <changefreq>${changefreqFor(page)}</changefreq>
    <priority>${priorityFor(page)}</priority>
  </url>`,
  )
  .join('\n')}
</urlset>
`;
fs.writeFileSync(path.join(publicDir, 'sitemap.xml'), sitemapXml, 'utf8');

const robotsTxt = `User-agent: *
Allow: /

Sitemap: ${ctx.canonical('sitemap.xml')}
`;
fs.writeFileSync(path.join(publicDir, 'robots.txt'), robotsTxt, 'utf8');

// ads.txt is generated only when ads are enabled with a valid publisher ID.
const adsTxtPath = path.join(publicDir, 'ads.txt');
const publisherId = publisherIdForAdsTxt(adsConfig.client);
if (adsConfig.enabled && publisherId) {
  fs.writeFileSync(
    adsTxtPath,
    `google.com, ${publisherId}, DIRECT, f08c47fec0942fa0\n`,
    'utf8',
  );
} else if (fs.existsSync(adsTxtPath)) {
  fs.rmSync(adsTxtPath, { force: true });
}

console.log(
  `[fileflow] Generated ${pages.length} pages with BASE_PATH="${basePath}" and SITE_URL="${siteUrl}".`,
);
console.log(
  `[fileflow] sitemap.xml: ${sitemapPages.length} URLs · ads: ${adsConfig.enabled && publisherId ? 'enabled (AdSense loader on homepage + guide articles)' : 'disabled'}.`,
);
if (basePath !== '/' && adsConfig.enabled && publisherId) {
  console.warn(
    '[fileflow] ads.txt was written to the site root inside this deployment, but AdSense expects it at the domain root (for example https://example.com/ads.txt). With a project subdirectory, connect a custom domain with BASE_PATH=/ or host ads.txt at your domain root separately.',
  );
}

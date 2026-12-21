/**
 * Post-build verification for the static site in dist/.
 * Runs in CI after `npm run build`; exits non-zero when something is missing
 * or an environment-dependent setting (base path, ads) is inconsistent.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadDotEnv } from './load-env.mjs';

loadDotEnv();

const { buildAdsConfig, isValidPublisherId, normalizeSlotId, publisherIdForAdsTxt } = await import(
  '../src/config/ads-core.mjs'
);

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const errors = [];
const fail = (message) => errors.push(message);

function normalizeBase(raw) {
  let value = String(raw || '/fileflow-tools/').trim();
  if (!value) value = '/';
  if (!value.startsWith('/')) value = `/${value}`;
  if (!value.endsWith('/')) value = `${value}/`;
  return value.replace(/\/{2,}/g, '/');
}

function walk(dir, predicate, results = []) {
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, predicate, results);
    else if (predicate(full)) results.push(full);
  }
  return results;
}

const basePath = normalizeBase(process.env.BASE_PATH || '/fileflow-tools/');
const siteUrl = (process.env.SITE_URL || 'https://fileflow-tools.example').replace(/\/+$/, '');
const adsConfig = buildAdsConfig(process.env);
const adsEnabled = Boolean(adsConfig.enabled && isValidPublisherId(adsConfig.client));

if (!fs.existsSync(dist)) {
  console.error('[verify-dist] dist/ does not exist. Run "npm run build" first.');
  process.exit(1);
}

// 1. Required files and engine assets.
const requiredFiles = [
  'index.html',
  '404.html',
  'robots.txt',
  'sitemap.xml',
  'favicon.svg',
  'og-image.png',
  'apple-touch-icon.png',
  '.nojekyll',
  'vendor/ffmpeg/ffmpeg-core.js',
  'vendor/ffmpeg/ffmpeg-core.wasm',
  'vendor/ffmpeg/VERSION.txt',
  'licenses/GPL-2.0.txt',
  'licenses/FFMPEG-NOTICE.txt',
  'licenses/MIT-ffmpeg.txt',
  'licenses/MIT-pdf-lib.txt',
  'licenses/Apache-2.0-pdfjs.txt',
  'ads.txt.example',
  'mp4-to-mp3/index.html',
  'pdf-to-text/index.html',
  'wav-to-mp3/index.html',
  'txt-to-pdf/index.html',
  'image-to-webp/index.html',
  'guides/index.html',
  'about/index.html',
  'contact/index.html',
  'privacy-policy/index.html',
  'terms/index.html',
  'licenses/index.html',
];
for (const relative of requiredFiles) {
  if (!fs.existsSync(path.join(dist, relative))) fail(`Missing required file: dist/${relative}`);
}
const wasmPath = path.join(dist, 'vendor/ffmpeg/ffmpeg-core.wasm');
if (fs.existsSync(wasmPath) && fs.statSync(wasmPath).size < 30_000_000) {
  fail('ffmpeg-core.wasm looks unexpectedly small.');
}

// 2. HTML checks: metadata, headings, tokens, base path, local links.
const htmlFiles = walk(dist, (file) => file.endsWith('.html'));
const titles = new Map();
const descriptions = new Map();
const indexable = [];
const AD_GUIDE_MARKER = 'data-ad-slot="guide-footer"';
const ADSENSE_SCRIPT = 'pagead2.googlesyndication.com/pagead/js/adsbygoogle.js';

for (const file of htmlFiles) {
  const relative = path.relative(dist, file).replace(/\\/g, '/');
  const html = fs.readFileSync(file, 'utf8');
  const is404 = relative === '404.html';

  if (html.includes('{{')) fail(`Unresolved template token in ${relative}`);

  const title = /<title>([^<]+)<\/title>/i.exec(html)?.[1] || '';
  if (!title) fail(`Missing <title> in ${relative}`);
  if (titles.has(title)) fail(`Duplicate title in ${relative} and ${titles.get(title)}: ${title}`);
  titles.set(title, relative);

  const description = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(html)?.[1] || '';
  if (!description) fail(`Missing meta description in ${relative}`);
  if (descriptions.has(description)) fail(`Duplicate meta description in ${relative} and ${descriptions.get(description)}`);
  descriptions.set(description, relative);

  const h1Count = (html.match(/<h1[\s>]/g) || []).length;
  if (h1Count !== 1) fail(`Expected exactly one <h1> in ${relative}, found ${h1Count}`);

  if (is404) {
    if (!/<meta\s+name="robots"\s+content="noindex,follow"/.test(html)) fail('404.html should be noindex,follow');
    if (html.includes('rel="canonical"')) fail('404.html should not have a canonical URL');
  } else {
    indexable.push(relative);
    const canonical = new RegExp(`<link rel="canonical" href="${siteUrl.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}${basePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`).test(html);
    if (!canonical) fail(`Canonical URL in ${relative} does not start with ${siteUrl}${basePath}`);
    if (!html.includes('property="og:title"') || !html.includes('name="twitter:card"')) {
      fail(`Missing social sharing metadata in ${relative}`);
    }
  }

  // JSON-LD must parse.
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const parsed = JSON.parse(match[1]);
      if (parsed['@context'] !== 'https://schema.org') fail(`Unexpected JSON-LD context in ${relative}`);
    } catch (error) {
      fail(`Invalid JSON-LD in ${relative}: ${error.message}`);
    }
  }

  // Internal URLs must carry the configured base path and point to real files.
  for (const match of html.matchAll(/\s(?:href|src)="([^"]+)"/g)) {
    const url = match[1];
    if (url.startsWith('#') || url.startsWith('mailto:') || /^https?:\/\//.test(url)) continue;
    if (!url.startsWith(basePath)) {
      fail(`URL "${url}" in ${relative} does not start with base path "${basePath}"`);
      continue;
    }
    const withoutHash = url.split('#')[0].split('?')[0];
    const relativeTarget = withoutHash.slice(basePath.length);
    if (!relativeTarget) continue;
    const targetPath = path.join(dist, relativeTarget);
    const exists = relativeTarget.endsWith('/')
      ? fs.existsSync(path.join(targetPath, 'index.html'))
      : fs.existsSync(targetPath) || fs.existsSync(path.join(targetPath, 'index.html'));
    if (!exists) fail(`Broken internal link "${url}" in ${relative}`);
  }

  // When ads are enabled, the AdSense loader belongs on content pages: the
  // homepage, converter pages, guides index and guide articles. Utility pages
  // (About, Contact, legal, licenses, 404) never load it, and ad slot
  // containers stay limited to guide articles.
  const isGuideArticle = relative.startsWith('guides/') && relative !== 'guides/index.html';
  const isHome = relative === 'index.html';
  const isGuideIndex = relative === 'guides/index.html';
  const converterPages = new Set([
    'mp4-to-mp3/index.html',
    'wav-to-mp3/index.html',
    'pdf-to-text/index.html',
    'txt-to-pdf/index.html',
    'image-to-webp/index.html',
  ]);
  const isContentPage = isHome || isGuideIndex || isGuideArticle || converterPages.has(relative);
  const expectsAdSenseLoader = adsEnabled && isContentPage;
  if (expectsAdSenseLoader) {
    if (!html.includes(ADSENSE_SCRIPT)) fail(`${relative} is missing the AdSense script`);
    if (!html.includes('google-adsense-account')) fail(`${relative} is missing the AdSense account meta tag`);
  } else {
    if (html.includes(ADSENSE_SCRIPT)) {
      fail(`AdSense script present in ${relative} while ads are disabled or the page is not eligible`);
    }
    if (html.includes('google-adsense-account')) {
      fail(`AdSense account meta present in ${relative} while ads are disabled or the page is not eligible`);
    }
  }
  if (isGuideArticle) {
    if (!html.includes(AD_GUIDE_MARKER)) fail(`Guide article ${relative} is missing its ad slot container`);
  } else if (html.includes('data-ad-slot')) {
    fail(`Ad slot found on non-guide page ${relative}`);
  }
}

// 3. sitemap.xml and robots.txt.
const sitemapPath = path.join(dist, 'sitemap.xml');
if (fs.existsSync(sitemapPath)) {
  const sitemap = fs.readFileSync(sitemapPath, 'utf8');
  const locations = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)).map((match) => match[1]);
  if (locations.length !== indexable.length) {
    fail(`sitemap.xml has ${locations.length} URLs but ${indexable.length} indexable HTML pages were found.`);
  }
  const homeLoc = `${siteUrl}${basePath}`;
  if (!locations.includes(homeLoc)) fail(`sitemap.xml does not include the homepage URL ${homeLoc}`);
  if (locations.some((location) => location.includes('404.html'))) fail('sitemap.xml must not include 404.html');
  for (const location of locations) {
    if (!location.startsWith(`${siteUrl}${basePath}`)) fail(`sitemap URL outside configured site: ${location}`);
  }
}
const robotsPath = path.join(dist, 'robots.txt');
if (fs.existsSync(robotsPath)) {
  const robots = fs.readFileSync(robotsPath, 'utf8');
  if (!robots.includes(`Sitemap: ${siteUrl}${basePath}sitemap.xml`)) {
    fail('robots.txt does not point to the configured sitemap URL');
  }
}

// 4. ads.txt state must match ad configuration.
const adsTxtPath = path.join(dist, 'ads.txt');
const publisherToken = publisherIdForAdsTxt(adsConfig.client);
const hasSlot = Object.values(adsConfig.slots).some((slot) => Boolean(normalizeSlotId(slot)));
if (adsEnabled) {
  if (!fs.existsSync(adsTxtPath)) {
    fail('ads.txt is missing even though ads are enabled with a valid publisher ID.');
  } else {
    const adsTxt = fs.readFileSync(adsTxtPath, 'utf8').trim();
    const expected = `google.com, ${publisherToken}, DIRECT, f08c47fec0942fa0`;
    if (adsTxt !== expected) fail(`ads.txt content is unexpected: ${adsTxt}`);
  }
} else if (fs.existsSync(adsTxtPath)) {
  fail('dist/ads.txt exists while ads are disabled. Rebuild without VITE_ADS_ENABLED or remove the file.');
}

if (errors.length > 0) {
  console.error(`[verify-dist] ${errors.length} problem(s) found:`);
  for (const error of errors) console.error(`  - ${error}`);
  process.exit(1);
}

const distSize = walk(dist, () => true).reduce((sum, file) => sum + fs.statSync(file).size, 0);
console.log(
  `[verify-dist] OK: ${htmlFiles.length} HTML files (${indexable.length} indexable), ${indexable.length} sitemap URLs, base "${basePath}", site "${siteUrl}", ads ${adsEnabled ? `enabled (loader on content pages, live guide slot ${hasSlot ? 'configured' : 'not configured yet'})` : 'disabled'}, dist ${(distSize / 1024 / 1024).toFixed(1)} MB.`,
);

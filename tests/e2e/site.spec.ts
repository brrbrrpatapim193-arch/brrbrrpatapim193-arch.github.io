import { expect, test } from '@playwright/test';

const SITE_ROOT = 'https://fileflow-tools.example/fileflow-tools/';

const SEO_PAGES: Array<{ path: string; canonical: string }> = [
  { path: '', canonical: SITE_ROOT },
  { path: 'mp4-to-mp3/', canonical: `${SITE_ROOT}mp4-to-mp3/` },
  { path: 'pdf-to-text/', canonical: `${SITE_ROOT}pdf-to-text/` },
  { path: 'wav-to-mp3/', canonical: `${SITE_ROOT}wav-to-mp3/` },
  { path: 'txt-to-pdf/', canonical: `${SITE_ROOT}txt-to-pdf/` },
  { path: 'image-to-webp/', canonical: `${SITE_ROOT}image-to-webp/` },
  { path: 'guides/', canonical: `${SITE_ROOT}guides/` },
  { path: 'guides/how-to-convert-mp4-to-mp3/', canonical: `${SITE_ROOT}guides/how-to-convert-mp4-to-mp3/` },
  { path: 'guides/how-to-extract-text-from-a-pdf/', canonical: `${SITE_ROOT}guides/how-to-extract-text-from-a-pdf/` },
  { path: 'guides/how-mp3-bitrate-affects-file-size/', canonical: `${SITE_ROOT}guides/how-mp3-bitrate-affects-file-size/` },
  { path: 'guides/why-some-pdfs-have-no-selectable-text/', canonical: `${SITE_ROOT}guides/why-some-pdfs-have-no-selectable-text/` },
  { path: 'guides/how-to-convert-wav-to-mp3/', canonical: `${SITE_ROOT}guides/how-to-convert-wav-to-mp3/` },
  { path: 'guides/how-webp-image-quality-affects-file-size/', canonical: `${SITE_ROOT}guides/how-webp-image-quality-affects-file-size/` },
  { path: 'about/', canonical: `${SITE_ROOT}about/` },
  { path: 'contact/', canonical: `${SITE_ROOT}contact/` },
  { path: 'privacy-policy/', canonical: `${SITE_ROOT}privacy-policy/` },
  { path: 'terms/', canonical: `${SITE_ROOT}terms/` },
  { path: 'licenses/', canonical: `${SITE_ROOT}licenses/` },
];

function metaContent(html: string, attribute: 'name' | 'property', key: string): string {
  const pattern = new RegExp(`<meta\\s+${attribute}="${key}"\\s+content="([^"]*)"`, 'i');
  const match = pattern.exec(html);
  return match ? match[1] : '';
}

test.describe('SEO, static files, and base path', () => {
  test('every indexable page has unique metadata, one H1, canonical URL, social tags, and valid JSON-LD', async ({ request }) => {
    const titles = new Set<string>();
    const descriptions = new Set<string>();

    for (const entry of SEO_PAGES) {
      const response = await request.get(entry.path);
      expect(response.status(), `status for ${entry.path}`).toBe(200);
      const html = await response.text();

      const title = /<title>([^<]+)<\/title>/i.exec(html)?.[1] || '';
      expect(title.length, `title for ${entry.path}`).toBeGreaterThan(20);
      expect(titles.has(title), `duplicate title on ${entry.path}: ${title}`).toBe(false);
      titles.add(title);

      const description = metaContent(html, 'name', 'description');
      expect(description.length, `description for ${entry.path}`).toBeGreaterThan(70);
      expect(descriptions.has(description), `duplicate description on ${entry.path}`).toBe(false);
      descriptions.add(description);

      expect(html).toContain(`<link rel="canonical" href="${entry.canonical}">`);
      expect(metaContent(html, 'property', 'og:title').length).toBeGreaterThan(5);
      expect(metaContent(html, 'property', 'og:description').length).toBeGreaterThan(40);
      expect(metaContent(html, 'property', 'og:url')).toBe(entry.canonical);
      expect(metaContent(html, 'property', 'og:image')).toBe(`${SITE_ROOT}og-image.png`);
      expect(metaContent(html, 'name', 'twitter:card')).toBe('summary_large_image');
      expect(metaContent(html, 'name', 'twitter:image')).toBe(`${SITE_ROOT}og-image.png`);
      expect(html).toMatch(/<html lang="en"/);

      const h1Count = (html.match(/<h1[\s>]/g) || []).length;
      expect(h1Count, `H1 count on ${entry.path}`).toBe(1);
      expect(html).toMatch(/<h2[\s>]/);

      // No unresolved generator tokens.
      expect(html, `unresolved tokens on ${entry.path}`).not.toContain('{{');

      // JSON-LD blocks parse cleanly and use schema.org.
      const ldBlocks = Array.from(html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g));
      expect(ldBlocks.length, `JSON-LD count on ${entry.path}`).toBeGreaterThan(0);
      for (const block of ldBlocks) {
        const parsed = JSON.parse(block[1]);
        expect(parsed['@context']).toBe('https://schema.org');
      }

      // Internal links and assets must include the repository base path.
      const hrefs = Array.from(html.matchAll(/\s(?:href|src)="([^"]+)"/g)).map((match) => match[1]);
      for (const href of hrefs) {
        if (href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('http://') || href.startsWith('https://')) continue;
        expect(href.startsWith('/fileflow-tools/'), `unprefixed URL ${href} on ${entry.path}`).toBe(true);
      }

      // No advertising script or ad slot is present on non-guide pages while ads are disabled.
      expect(html).not.toContain('pagead2.googlesyndication.com');
      expect(html).not.toContain('google-adsense-account');
      if (!entry.path.startsWith('guides/') || entry.path === 'guides/') {
        expect(html).not.toContain('data-ad-slot');
      } else {
        expect(html).toContain('data-ad-slot="guide-footer"');
      }
    }
  });

  test('404 page is noindex with no canonical and working base-prefixed links', async ({ request }) => {
    const response = await request.get('404.html');
    expect(response.status()).toBe(200);
    const html = await response.text();
    expect(metaContent(html, 'name', 'robots')).toBe('noindex,follow');
    expect(html).not.toContain('rel="canonical"');
    expect((html.match(/<h1[\s>]/g) || []).length).toBe(1);
    expect(html).toContain('href="/fileflow-tools/"');
    expect(html).toContain('href="/fileflow-tools/mp4-to-mp3/"');
  });

  test('sitemap, robots, vendor assets, and license files are deployed correctly', async ({ request }) => {
    const sitemapResponse = await request.get('sitemap.xml');
    expect(sitemapResponse.status()).toBe(200);
    const sitemap = await sitemapResponse.text();
    const locations = Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)).map((match) => match[1]);
    expect(locations).toHaveLength(18);
    expect(locations).toContain(SITE_ROOT);
    expect(locations).toContain(`${SITE_ROOT}mp4-to-mp3/`);
    expect(locations).toContain(`${SITE_ROOT}guides/how-webp-image-quality-affects-file-size/`);
    expect(locations).not.toContain(`${SITE_ROOT}404.html`);
    expect(sitemap).toContain(`<loc>${SITE_ROOT}</loc>`);

    const robots = await (await request.get('robots.txt')).text();
    expect(robots).toContain('User-agent: *');
    expect(robots).toContain('Allow: /');
    expect(robots).toContain(`Sitemap: ${SITE_ROOT}sitemap.xml`);

    // ads.txt must not contain an authorization record while ads are disabled.
    // (The Vite preview server answers unknown paths with the SPA shell; GitHub
    // Pages returns its 404 page, so check the content rather than the status.)
    const adsTxt = await request.get('ads.txt');
    const adsTxtBody = await adsTxt.text();
    expect(adsTxtBody).not.toMatch(/^google\.com,\s*pub-/m);
    expect(adsTxtBody).not.toContain('DIRECT, f08c47fec0942fa0');
    expect((await request.get('ads.txt.example')).status()).toBe(200);

    for (const asset of [
      'favicon.svg',
      'og-image.png',
      'apple-touch-icon.png',
      'vendor/ffmpeg/ffmpeg-core.js',
      'vendor/ffmpeg/ffmpeg-core.wasm',
      'vendor/ffmpeg/VERSION.txt',
      'licenses/GPL-2.0.txt',
      'licenses/FFMPEG-NOTICE.txt',
      'licenses/MIT-ffmpeg.txt',
      'licenses/MIT-pdf-lib.txt',
      'licenses/Apache-2.0-pdfjs.txt',
    ]) {
      const head = await request.head(asset);
      expect(head.status(), `asset ${asset}`).toBe(200);
    }
    const wasmHead = await request.head('vendor/ffmpeg/ffmpeg-core.wasm');
    expect(Number(wasmHead.headers()['content-length'] || 0)).toBeGreaterThan(30_000_000);
    const version = await (await request.get('vendor/ffmpeg/VERSION.txt')).text();
    expect(version).toContain('@ffmpeg/core 0.12.10');
    expect(version).toContain('GPL-2.0-or-later');
  });
});

test.describe('Guides and informational pages', () => {
  test('guides index lists six original guides and an article shows content, TOC, related guides, and no ads', async ({ page }) => {
    await page.goto('guides/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Practical guides');
    await expect(page.locator('.guide-card')).toHaveCount(6);
    await expect(page.locator('.guide-card h2')).toHaveText([
      'How to Convert MP4 to MP3 (Free, Private, No Upload)',
      'How to Extract Text From a PDF (Copy or Download as TXT)',
      'How MP3 Bitrate Affects File Size and Sound Quality',
      'Why Some PDFs Have No Selectable Text (And What to Do)',
      'How to Convert WAV to MP3 Without Uploading Your Recording',
      'How WebP Image Quality Affects File Size (With Examples)',
    ]);

    await page.locator('.guide-card h2 a').first().click();
    await expect(page).toHaveURL(/\/fileflow-tools\/guides\/how-to-convert-mp4-to-mp3\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('How to Convert MP4 to MP3 (Free, Private, No Upload)');

    const words = (await page.locator('.prose').innerText()).split(/\s+/).filter(Boolean).length;
    expect(words).toBeGreaterThan(700);
    const tocLinks = page.locator('.toc-card a');
    expect(await tocLinks.count()).toBeGreaterThanOrEqual(5);
    await tocLinks.nth(2).click();
    await expect(page).toHaveURL(/#choose-bitrate$/);
    await expect(page.locator('#choose-bitrate')).toBeInViewport();

    await expect(page.locator('.article-cta a')).toHaveAttribute('href', '/fileflow-tools/mp4-to-mp3/');
    await expect(page.locator('.related-guide-link')).toHaveCount(3);
    await expect(page.locator('.related-guide-link').first()).toHaveAttribute('href', /\/fileflow-tools\/guides\//);

    // Ads are disabled by default: the reusable slot is removed from the production page.
    await expect(page.locator('.ad-region')).toHaveCount(0);
    await expect(page.locator('.ad-placeholder')).toHaveCount(0);
    await expect(page.locator('script[src*="adsbygoogle"]')).toHaveCount(0);
  });

  test('about, contact, privacy, terms, and licenses pages contain the required information', async ({ page, request }) => {
    await page.goto('about/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('About FileFlow Tools');
    await expect(page.locator('.info-panel')).toContainText('FFmpeg.wasm');
    await expect(page.locator('.info-panel')).toContainText('Mozilla PDF.js');
    await expect(page.locator('.info-panel')).toContainText('pdf-lib');
    await expect(page.locator('.info-panel')).toContainText('no account system');

    await page.goto('contact/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Contact FileFlow Tools');
    await expect(page.locator('form')).toHaveCount(0);
    await expect(page.locator('a[href^="mailto:"]').first()).toHaveAttribute('href', 'mailto:hello@fileflowtools.example');
    await expect(page.locator('.owner-note')).toContainText('CONTACT_EMAIL');

    await page.goto('privacy-policy/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy Policy');
    const privacy = await page.locator('.info-panel').innerText();
    expect(privacy).toContain('All conversions happen locally in your browser');
    expect(privacy).toContain('GitHub Pages');
    expect(privacy).toContain('Advertising (Google AdSense)');
    expect(privacy).toContain('ca-pub-2574383969944856');
    expect(privacy).toContain('The AdSense loader script runs on the homepage and on guide articles only');
    expect(privacy).toContain('Google-certified consent management platform');
    expect(privacy).toContain('Analytics (none by default)');
    expect(privacy).toContain('Last updated');
    expect(privacy).not.toContain('{{');

    await page.goto('terms/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Terms of Use');
    const terms = await page.locator('.info-panel').innerText();
    expect(terms).toContain('Acceptable use');
    expect(terms).toContain('Disclaimer of warranties');
    expect(terms).toContain('Limitation of liability');
    expect(terms).toContain('the Republic of the Philippines');
    expect(terms).toContain('Metro Manila, Philippines');
    expect(terms).toContain('brrbrrpatapim193-arch');
    expect(terms).not.toContain('site owner to complete');
    expect(terms).not.toContain('complete before publishing');

    await page.goto('licenses/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Third-Party Licenses and Credits');
    const licenses = await page.locator('.info-panel').innerText();
    expect(licenses).toContain('GPL-2.0-or-later');
    expect(licenses).toContain('Apache-2.0');
    expect(licenses).toContain('MIT');
    expect(licenses).toContain('FFmpeg and GPL obligations');
    await expect(page.locator('a[href="/fileflow-tools/licenses/GPL-2.0.txt"]')).toBeVisible();
    const gpl = await (await request.get('licenses/GPL-2.0.txt')).text();
    expect(gpl).toContain('GNU GENERAL PUBLIC LICENSE');
    expect(gpl).toContain('Version 2, June 1991');
    const notice = await (await request.get('licenses/FFMPEG-NOTICE.txt')).text();
    expect(notice).toContain('@ffmpeg/core');
    expect(notice).toContain('0.12.10');
  });

  test('404 page renders with helpful navigation', async ({ page }) => {
    await page.goto('404.html');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText("We couldn't find that page");
    await expect(page.locator('.not-found-code')).toHaveText('404');
    await expect(page.locator('.not-found-actions a').first()).toHaveAttribute('href', '/fileflow-tools/');
    await expect(page.locator('.not-found-links a')).toHaveCount(8);
  });
});

test.describe('Performance, responsiveness, theme, and accessibility basics', () => {
  test('heavy engines load only on the pages and actions that need them', async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (request) => requests.push(request.url()));

    await page.goto('./');
    await page.waitForLoadState('networkidle');
    const homeAssets = requests.filter((url) => url.includes('/assets/'));
    expect(homeAssets.some((url) => /ffmpeg|pdf_to_text|txt_to_pdf|audio-ui|image_to_webp/i.test(url))).toBe(false);
    expect(requests.some((url) => url.includes('vendor/ffmpeg'))).toBe(false);

    requests.length = 0;
    await page.goto('pdf-to-text/');
    await page.waitForLoadState('networkidle');
    expect(requests.some((url) => url.includes('vendor/ffmpeg'))).toBe(false);
    expect(requests.some((url) => url.includes('pdf.worker'))).toBe(false); // PDF.js worker starts when a file is opened

    requests.length = 0;
    await page.goto('mp4-to-mp3/');
    await page.waitForLoadState('networkidle');
    expect(requests.some((url) => url.includes('vendor/ffmpeg'))).toBe(false); // FFmpeg core loads only on Convert
    expect(requests.some((url) => url.includes('pdf.worker'))).toBe(false);
  });

  test('dark mode toggles, persists across reloads, and updates the theme label', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('./');
    const toggle = page.locator('[data-theme-toggle]');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await expect(toggle).toHaveAttribute('aria-label', 'Switch to dark theme');

    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(toggle).toHaveAttribute('aria-label', 'Switch to light theme');
    const darkBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(darkBg).not.toBe('rgb(245, 248, 253)');
    expect(await page.evaluate(() => localStorage.getItem('ff-theme'))).toBe('dark');

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await expect(toggle).toHaveAttribute('aria-label', 'Switch to light theme');

    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    expect(await page.evaluate(() => localStorage.getItem('ff-theme'))).toBe('light');
  });

  test('mobile navigation opens, expands dropdowns, and navigates within the repository path', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('./');
    const navToggle = page.locator('[data-nav-toggle]');
    await expect(navToggle).toBeVisible();
    await expect(page.locator('[data-site-nav]')).toBeHidden();
    await navToggle.click();
    await expect(navToggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('[data-site-nav]')).toBeVisible();

    const audioToggle = page.locator('.nav-dropdown-toggle', { hasText: 'Audio' });
    await audioToggle.click();
    await expect(audioToggle).toHaveAttribute('aria-expanded', 'true');
    await expect(page.locator('#nav-menu-audio')).toBeVisible();
    await page.locator('#nav-menu-audio a', { hasText: 'MP4 to MP3' }).click();
    await expect(page).toHaveURL(/\/fileflow-tools\/mp4-to-mp3\/$/);
    await expect(navToggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('[data-site-nav]')).toBeHidden();

    // Theme control is reachable from the open mobile menu.
    await navToggle.click();
    await expect(page.locator('[data-theme-toggle]')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(navToggle).toHaveAttribute('aria-expanded', 'false');
    await expect(navToggle).toBeFocused();
  });

  test('layouts do not overflow horizontally at mobile, tablet, and desktop widths', async ({ page }) => {
    for (const width of [360, 390, 768, 1024, 1360]) {
      await page.setViewportSize({ width, height: 900 });
      for (const path of ['', 'mp4-to-mp3/', 'pdf-to-text/', 'txt-to-pdf/', 'image-to-webp/', 'guides/', 'guides/how-to-extract-text-from-a-pdf/', 'about/', 'privacy-policy/', 'contact/', '404.html']) {
        await page.goto(path);
        const metrics = await page.evaluate(() => ({
          scrollWidth: document.documentElement.scrollWidth,
          clientWidth: document.documentElement.clientWidth,
        }));
        expect(metrics.scrollWidth, `${path} overflows at ${width}px`).toBeLessThanOrEqual(metrics.clientWidth + 1);
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      }
    }
  });

  test('skip link, visible focus, and keyboard-operable controls work', async ({ page }) => {
    await page.goto('./');
    await page.keyboard.press('Tab');
    const skipLink = page.locator('.skip-link');
    await expect(skipLink).toBeFocused();
    const outline = await skipLink.evaluate((element) => getComputedStyle(element).outlineStyle);
    expect(outline).not.toBe('none');

    await page.keyboard.press('Tab');
    await expect(page.locator('.site-header .brand')).toBeFocused();

    // Search and filter chips are keyboard accessible.
    await page.locator('[data-tool-search]').focus();
    await page.keyboard.type('wav');
    await expect(page.locator('[data-tool-card]:visible')).toHaveCount(1);
    await page.keyboard.press('Escape');
    await expect(page.locator('[data-tool-card]:visible')).toHaveCount(5);

    // Native details/summary FAQ can be toggled with the keyboard.
    const faqSummary = page.locator('.faq-item').nth(1).locator('summary');
    await faqSummary.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('.faq-item').nth(1)).toHaveAttribute('open', '');
  });
});

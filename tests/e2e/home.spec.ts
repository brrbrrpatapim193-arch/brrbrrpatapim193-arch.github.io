import { expect, test } from '@playwright/test';

test.describe('Homepage', () => {
  test('shows the hero, five converter cards, and all required sections', async ({ page }) => {
    await page.goto('./');
    await expect(page).toHaveTitle(/FileFlow Tools/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Free Online File Converter');
    await expect(page.locator('.hero-lead')).toContainText('Convert videos, audio, PDFs, and images directly in your browser');

    const cards = page.locator('[data-tool-card]:visible');
    await expect(cards).toHaveCount(5);
    const expected = [
      ['MP4 to MP3 Converter', '/fileflow-tools/mp4-to-mp3/'],
      ['PDF to Text Converter', '/fileflow-tools/pdf-to-text/'],
      ['WAV to MP3 Converter', '/fileflow-tools/wav-to-mp3/'],
      ['TXT to PDF Converter', '/fileflow-tools/txt-to-pdf/'],
      ['Image to WebP Converter', '/fileflow-tools/image-to-webp/'],
    ];
    for (const [title, href] of expected) {
      const card = page.locator('[data-tool-card]', { hasText: title });
      await expect(card).toBeVisible();
      await expect(card.locator('a.tool-card-link')).toHaveAttribute('href', href);
      await expect(card.locator('h3')).toHaveText(title);
    }

    for (const id of ['tools', 'how-it-works', 'privacy', 'faq']) {
      await expect(page.locator(`#${id}`)).toBeVisible();
    }
    await expect(page.getByRole('heading', { name: 'Popular converters' })).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Browser-based processing, not cloud uploads' })).toBeVisible();
    await expect(page.locator('.site-footer a', { hasText: 'Privacy Policy' })).toHaveAttribute('href', '/fileflow-tools/privacy-policy/');
  });

  test('search box and category filters filter the tool cards', async ({ page }) => {
    await page.goto('./');
    const search = page.locator('[data-tool-search]');
    const count = page.locator('[data-tool-count]');

    await search.fill('pdf');
    await expect(page.locator('[data-tool-card]:visible')).toHaveCount(2);
    await expect(count).toContainText('Showing 2 of 5 tools');
    await expect(page.locator('[data-tool-card]:visible h3')).toHaveText(['PDF to Text Converter', 'TXT to PDF Converter']);

    await search.fill('webp');
    await expect(page.locator('[data-tool-card]:visible')).toHaveCount(1);
    await expect(page.locator('[data-tool-card]:visible h3')).toHaveText('Image to WebP Converter');

    await search.fill('this does not exist');
    await expect(page.locator('[data-tool-card]:visible')).toHaveCount(0);
    await expect(page.locator('[data-search-empty]')).toBeVisible();
    await page.locator('[data-search-empty] [data-search-clear]').click();
    await expect(search).toHaveValue('');
    await expect(page.locator('[data-tool-card]:visible')).toHaveCount(5);
    await expect(page.locator('[data-search-empty]')).toBeHidden();

    await page.locator('[data-filter-chip="audio"]').click();
    await expect(page.locator('[data-filter-chip="audio"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('[data-tool-card]:visible')).toHaveCount(2);
    await expect(page.locator('[data-tool-card]:visible h3')).toHaveText(['MP4 to MP3 Converter', 'WAV to MP3 Converter']);

    await search.fill('wav');
    await expect(page.locator('[data-tool-card]:visible')).toHaveCount(1);
    await search.press('Escape');
    await expect(search).toHaveValue('');
    await expect(page.locator('[data-tool-card]:visible')).toHaveCount(2);

    await page.locator('[data-filter-chip="documents"]').click();
    await expect(page.locator('[data-tool-card]:visible')).toHaveCount(2);
    await page.locator('[data-filter-chip="images"]').click();
    await expect(page.locator('[data-tool-card]:visible h3')).toHaveText('Image to WebP Converter');
    await page.locator('[data-filter-chip="all"]').click();
    await expect(page.locator('[data-tool-card]:visible')).toHaveCount(5);

    await page.locator('[data-search-suggestion="webp"]').click();
    await expect(search).toHaveValue('webp');
    await expect(page.locator('[data-tool-card]:visible')).toHaveCount(1);
  });

  test('desktop navigation dropdowns work and links stay under the repository path', async ({ page }) => {
    await page.goto('./');
    const audioToggle = page.locator('.nav-dropdown-toggle', { hasText: 'Audio' });
    await expect(audioToggle).toHaveAttribute('aria-expanded', 'false');
    await audioToggle.click();
    await expect(audioToggle).toHaveAttribute('aria-expanded', 'true');
    const audioMenu = page.locator('#nav-menu-audio');
    await expect(audioMenu).toBeVisible();
    await expect(audioMenu.locator('a')).toHaveCount(2);
    await expect(audioMenu.locator('a', { hasText: 'MP4 to MP3' })).toHaveAttribute('href', '/fileflow-tools/mp4-to-mp3/');

    await page.keyboard.press('Escape');
    await expect(audioToggle).toHaveAttribute('aria-expanded', 'false');
    await expect(audioMenu).toBeHidden();

    await page.locator('.nav-dropdown-toggle', { hasText: 'Documents' }).click();
    const pdfLink = page.locator('#nav-menu-documents a', { hasText: 'PDF to Text' });
    await expect(pdfLink).toHaveAttribute('href', '/fileflow-tools/pdf-to-text/');
    await pdfLink.click();
    await expect(page).toHaveURL(/\/fileflow-tools\/pdf-to-text\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('PDF to Text Converter');

    // Related-tool link keeps working under the repository subdirectory.
    await page.locator('.related-section a.tool-card-link', { hasText: 'TXT to PDF Converter' }).click();
    await expect(page).toHaveURL(/\/fileflow-tools\/txt-to-pdf\/$/);

    await page.locator('.site-header .brand').click();
    await expect(page).toHaveURL(/\/fileflow-tools\/$/);

    await page.locator('.site-nav a', { hasText: 'Guides' }).click();
    await expect(page).toHaveURL(/\/fileflow-tools\/guides\/$/);
  });

  test('FAQ items expand and the footer links to all informational pages', async ({ page }) => {
    await page.goto('./');
    const first = page.locator('.faq-item').first();
    await expect(first).toHaveAttribute('open', '');
    await first.locator('summary').click();
    await expect(first).not.toHaveAttribute('open', '');
    const second = page.locator('.faq-item').nth(1);
    await second.locator('summary').click();
    await expect(second).toHaveAttribute('open', '');

    for (const [text, href] of [
      ['About', '/fileflow-tools/about/'],
      ['Contact', '/fileflow-tools/contact/'],
      ['Privacy Policy', '/fileflow-tools/privacy-policy/'],
      ['Terms of Use', '/fileflow-tools/terms/'],
      ['Licenses', '/fileflow-tools/licenses/'],
    ]) {
      await expect(page.locator('.site-footer a', { hasText: text })).toHaveAttribute('href', href);
    }
  });
});

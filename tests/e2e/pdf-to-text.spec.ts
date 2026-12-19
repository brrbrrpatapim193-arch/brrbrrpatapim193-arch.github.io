import { expect, test } from '@playwright/test';
import { fixture, triggerAndSaveDownload } from './helpers';

test.describe('PDF to Text converter', () => {
  test('extracts all pages or a selected range, supports editing, copy, download, and clear', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => undefined);
    await page.goto('pdf-to-text/');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('PDF to Text Converter');
    await expect(page.locator('[data-convert]')).toBeDisabled();
    await expect(page.locator('[data-total-pages]')).toHaveText('—');
    await expect(page.locator('[data-page-range]')).toBeDisabled();
    await expect(page.locator('[data-separators]')).toBeChecked();

    // Wrong file type.
    await page.locator('#pdf-file').setInputFiles({
      name: 'notes.txt',
      mimeType: 'text/plain',
      buffer: Buffer.from('not a pdf'),
    });
    await expect(page.locator('[data-error]')).toContainText('File not supported');
    await expect(page.locator('[data-convert]')).toBeDisabled();

    // Corrupt PDF.
    await page.locator('#pdf-file').setInputFiles(fixture('corrupt.pdf'));
    await expect(page.locator('[data-error-title]')).toHaveText("This PDF couldn't be opened");
    await expect(page.locator('[data-error-message]')).toContainText(/valid PDF|damaged/i);
    await expect(page.locator('[data-convert]')).toBeDisabled();

    // Password-protected PDF.
    await page.locator('#pdf-file').setInputFiles(fixture('sample-encrypted.pdf'));
    await expect(page.locator('[data-error-title]')).toHaveText('This PDF is password-protected');
    await expect(page.locator('[data-error-message]')).toContainText(/password/i);
    await expect(page.locator('[data-convert]')).toBeDisabled();
    await expect(page.locator('[data-file-card]')).toBeHidden();

    // Valid 3-page PDF.
    await page.locator('#pdf-file').setInputFiles(fixture('sample.pdf'));
    await expect(page.locator('[data-error]')).toBeHidden();
    await expect(page.locator('[data-total-pages]')).toHaveText('3');
    await expect(page.locator('[data-file-name]')).toHaveText('sample.pdf');
    await expect(page.locator('[data-file-meta]')).toContainText('3 pages');
    await expect(page.locator('[data-convert]')).toBeEnabled();

    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-progress]')).toBeVisible();
    await expect(page.locator('[data-result]')).toBeVisible();
    await expect(page.locator('[data-result-heading]')).toBeFocused();

    const output = page.locator('[data-output]');
    const fullText = await output.inputValue();
    expect(fullText).toContain('--- Page 1 ---');
    expect(fullText).toContain('--- Page 2 ---');
    expect(fullText).toContain('--- Page 3 ---');
    expect(fullText).toContain('PAGE_ONE_ALPHA');
    expect(fullText).toContain('PAGE_TWO_BETA');
    expect(fullText).toContain('PAGE_THREE_GAMMA');
    expect(fullText).toContain('The quick brown fox jumps over the lazy dog.');
    await expect(page.locator('[data-char-count]')).toContainText('characters');
    await expect(page.locator('[data-word-count]')).toContainText('words');
    await expect(page.locator('[data-copy]')).toBeEnabled();
    await expect(page.locator('[data-download]')).toBeEnabled();
    await expect(page.locator('[data-clear]')).toBeEnabled();

    // Editing updates counts and the downloaded TXT.
    const edited = 'Edited extraction text.\nSecond line for the TXT download.';
    await output.fill(edited);
    await expect(page.locator('[data-word-count]')).toContainText('9 words');
    await expect(page.locator('[data-char-count]')).toContainText('57 characters');

    // Copy button.
    await page.locator('[data-copy]').click();
    await expect(page.locator('[data-copy-feedback]')).toContainText(/copied|selected/i);
    const clipboard = await page.evaluate(() => navigator.clipboard.readText()).catch(() => null);
    // Windows clipboard normalizes line endings to CRLF; compare normalized text.
    if (clipboard !== null) expect(clipboard.replace(/\r\n/g, '\n')).toBe(edited);

    // Download TXT.
    const txt = await triggerAndSaveDownload(page, page.locator('[data-download]'), 'edited.txt');
    expect(txt.suggested).toBe('sample.txt');
    expect(txt.buffer.toString('utf8')).toBe(edited);
    await expect(page.locator('[data-copy-feedback]')).toContainText('Download started: sample.txt');

    // Selected page range, separators off.
    await page.locator('input[name="pdf-pages-mode"][value="selected"]').check();
    await expect(page.locator('[data-page-range]')).toBeEnabled();
    await expect(page.locator('[data-page-range]')).toBeFocused();
    await page.locator('[data-page-range]').fill('3-1');
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-error-title]')).toHaveText('Check the page range');
    await expect(page.locator('[data-error-message]')).toContainText('backwards');
    await expect(page.locator('[data-error-message]')).toContainText('Write it as 1-3');

    await page.locator('[data-page-range]').fill('6');
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-error-message]')).toContainText('Page 6 is out of range');
    await expect(page.locator('[data-error-message]')).toContainText('1 to 3');

    await page.locator('[data-page-range]').fill('2-3');
    await page.locator('[data-separators]').uncheck();
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-error]')).toBeHidden();
    await expect(page.locator('[data-result]')).toBeVisible();
    const rangeText = await output.inputValue();
    expect(rangeText).toContain('PAGE_TWO_BETA');
    expect(rangeText).toContain('PAGE_THREE_GAMMA');
    expect(rangeText).not.toContain('PAGE_ONE_ALPHA');
    expect(rangeText).not.toContain('--- Page');

    // Clear text keeps the PDF loaded and disables copy/download.
    await page.locator('[data-clear]').click();
    await expect(output).toHaveValue('');
    await expect(page.locator('[data-char-count]')).toContainText('0 characters');
    await expect(page.locator('[data-word-count]')).toContainText('0 words');
    await expect(page.locator('[data-copy]')).toBeDisabled();
    await expect(page.locator('[data-download]')).toBeDisabled();
    await expect(page.locator('[data-clear]')).toBeDisabled();

    // Re-extract without choosing the file again.
    await page.locator('input[name="pdf-pages-mode"][value="all"]').check();
    await expect(page.locator('[data-page-range]')).toBeDisabled();
    await page.locator('[data-separators]').check();
    await page.locator('[data-convert]').click();
    await expect(output).toHaveValue(/PAGE_ONE_ALPHA[\s\S]*PAGE_THREE_GAMMA/);
  });

  test('explains scanned or image-only PDFs when no selectable text is found', async ({ page }) => {
    await page.goto('pdf-to-text/');
    await page.locator('#pdf-file').setInputFiles(fixture('image-only.pdf'));
    await expect(page.locator('[data-total-pages]')).toHaveText('1');
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-result]')).toBeVisible();
    await expect(page.locator('[data-output]')).toHaveValue('');
    await expect(page.locator('[data-empty-text]')).toBeVisible();
    await expect(page.locator('[data-empty-text]')).toContainText('No selectable text was found');
    await expect(page.locator('[data-empty-text]')).toContainText('scanned image');
    await expect(page.locator('[data-copy]')).toBeDisabled();
    await expect(page.locator('[data-download]')).toBeDisabled();

    // Selecting a text PDF afterwards clears the notice and extracts normally.
    await page.locator('#pdf-file').setInputFiles(fixture('sample.pdf'));
    await expect(page.locator('[data-total-pages]')).toHaveText('3');
    await expect(page.locator('[data-result]')).toBeHidden();
    await page.locator('[data-convert]').click();
    await expect(page.locator('[data-output]')).toHaveValue(/PAGE_ONE_ALPHA/);
    await expect(page.locator('[data-empty-text]')).toBeHidden();

    // Removing the file resets the workspace.
    await page.locator('[data-clear-file]').click();
    await expect(page.locator('[data-file-card]')).toBeHidden();
    await expect(page.locator('[data-total-pages]')).toHaveText('—');
    await expect(page.locator('[data-result]')).toBeHidden();
    await expect(page.locator('[data-convert]')).toBeDisabled();
  });
});
